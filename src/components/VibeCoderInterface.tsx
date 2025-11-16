import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Code, Eye, Loader2 } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { Message, CodeFile } from '../types'

export function VibeCoderInterface() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [codeFiles, setCodeFiles] = useState<CodeFile[]>([])
  const [activeTab, setActiveTab] = useState<string>('preview')
  const [activeFileIndex, setActiveFileIndex] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/vibe-coder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          }))
        }),
      })

      if (!response.ok) throw new Error('Failed to get response')

      const data = await response.json()
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])

      if (data.code) {
        const newFile: CodeFile = {
          name: data.fileName || `file-${codeFiles.length + 1}.tsx`,
          content: data.code,
          language: data.language || 'tsx',
        }
        setCodeFiles((prev) => [...prev, newFile])
        setActiveFileIndex(codeFiles.length)
        setActiveTab('code')
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please make sure the OpenAI API key is configured.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex h-full"
    >
      <div className="flex w-1/2 flex-col border-r border-white/10">
        <div className="border-b border-white/10 p-4">
          <h2 className="text-xl font-light text-white">Vibe Coder Chat</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="flex h-full items-center justify-center text-center">
                <div>
                  <Code size={48} className="mx-auto text-gray-600" />
                  <p className="mt-4 text-gray-400">
                    Describe what you want to build, and I'll code it live!
                  </p>
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/10 text-gray-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-gray-400">
                <Loader2 className="animate-spin" size={16} />
                <span className="text-sm">Coding...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Describe what to build..."
              className="flex-1 rounded-lg bg-white/10 px-4 py-2 text-sm text-white placeholder-gray-500 focus:bg-white/20 focus:outline-none"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white transition-all hover:bg-blue-700 disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex w-1/2 flex-col">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <TabsList className="bg-white/10">
              <TabsTrigger value="preview" className="flex items-center gap-2">
                <Eye size={16} />
                Preview
              </TabsTrigger>
              <TabsTrigger value="code" className="flex items-center gap-2">
                <Code size={16} />
                Code
              </TabsTrigger>
            </TabsList>

            {codeFiles.length > 0 && activeTab === 'code' && (
              <select
                value={activeFileIndex}
                onChange={(e) => setActiveFileIndex(Number(e.target.value))}
                className="rounded bg-white/10 px-3 py-1 text-sm text-white"
              >
                {codeFiles.map((file, idx) => (
                  <option key={idx} value={idx}>
                    {file.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <TabsContent value="preview" className="flex-1 overflow-hidden">
            <div className="h-full bg-white p-8">
              {codeFiles.length > 0 ? (
                <div className="text-gray-800">
                  <h3 className="text-2xl font-bold">Live Preview</h3>
                  <p className="mt-2 text-gray-600">
                    Preview functionality coming soon. Code is being generated on the left!
                  </p>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400">
                  <p>No preview yet. Start coding!</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="code" className="flex-1 overflow-auto">
            {codeFiles.length > 0 ? (
              <SyntaxHighlighter
                language={codeFiles[activeFileIndex].language}
                style={oneDark}
                customStyle={{
                  margin: 0,
                  height: '100%',
                  fontSize: '14px',
                }}
              >
                {codeFiles[activeFileIndex].content}
              </SyntaxHighlighter>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">
                <p>No code yet. Describe what you want to build!</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  )
}
