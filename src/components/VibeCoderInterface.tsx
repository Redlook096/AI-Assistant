import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Code, Eye, Loader2, FileCode } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { AIInput } from './ui/ai-input'
import type { Message, CodeFile } from '../types'

export function VibeCoderInterface() {
  const [messages, setMessages] = useState<Message[]>([])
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

  const handleSend = async (input: string) => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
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

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex h-full flex-col gap-4 p-4 lg:flex-row lg:p-6"
    >
      <div className="flex w-full flex-col rounded-3xl border border-white/20 bg-white/5 backdrop-blur-xl overflow-hidden shadow-2xl lg:w-1/2">
        <div className="border-b border-white/10 bg-white/5 px-6 py-4">
          <h2 className="text-xl font-light text-white flex items-center gap-2">
            <Code size={24} />
            Vibe Coder Chat
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
                <FileCode size={64} className="text-purple-400 mb-6" />
                <h3 className="text-2xl font-light text-white">
                  What would you like to build?
                </h3>
                <p className="mt-3 text-gray-400 max-w-md">
                  Describe your app, component, or feature, and I'll code it live with professional UI and animations!
                </p>
              </div>
            )}

            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-5 py-3 ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-purple-600 to-blue-600 text-white'
                      : 'bg-white/10 text-gray-100 border border-white/20'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                </div>
              </motion.div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-purple-400">
                <Loader2 className="animate-spin" size={18} />
                <span className="text-sm">Generating code...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="border-t border-white/10 bg-white/5">
          <AIInput
            placeholder="Describe what to build..."
            onSubmit={handleSend}
            disabled={isLoading}
            minHeight={48}
          />
        </div>
      </div>

      <div className="flex w-full flex-col rounded-3xl border border-white/20 bg-white/5 backdrop-blur-xl overflow-hidden shadow-2xl lg:w-1/2">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 py-4">
            <TabsList className="bg-black/20 border border-white/10">
              <TabsTrigger value="preview" className="flex items-center gap-2 rounded-xl data-[state=active]:bg-white/20">
                <Eye size={16} />
                Preview
              </TabsTrigger>
              <TabsTrigger value="code" className="flex items-center gap-2 rounded-xl data-[state=active]:bg-white/20">
                <Code size={16} />
                Code
              </TabsTrigger>
            </TabsList>

            {codeFiles.length > 0 && activeTab === 'code' && (
              <select
                value={activeFileIndex}
                onChange={(e) => setActiveFileIndex(Number(e.target.value))}
                className="rounded-2xl bg-black/20 border border-white/10 px-4 py-2 text-sm text-white backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {codeFiles.map((file, idx) => (
                  <option key={idx} value={idx} className="bg-gray-900">
                    {file.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <TabsContent value="preview" className="flex-1 overflow-auto m-0 p-0">
            <div className="h-full bg-gradient-to-br from-gray-900 to-gray-950 p-12">
              {codeFiles.length > 0 ? (
                <div className="rounded-3xl bg-white/10 p-8 text-white backdrop-blur-sm border border-white/20">
                  <h3 className="text-3xl font-light mb-4">Live Preview</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Preview functionality coming soon! Your code is being generated beautifully in the Code tab. 
                    Soon you'll be able to see live previews of your components right here.
                  </p>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <p className="text-gray-500">No preview yet. Start coding!</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="code" className="flex-1 overflow-auto m-0 p-0">
            {codeFiles.length > 0 ? (
              <SyntaxHighlighter
                language={codeFiles[activeFileIndex].language}
                style={oneDark}
                customStyle={{
                  margin: 0,
                  height: '100%',
                  fontSize: '13px',
                  borderRadius: 0,
                }}
                showLineNumbers
              >
                {codeFiles[activeFileIndex].content}
              </SyntaxHighlighter>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">
                <p>No code yet. Describe what you want to build!</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  )
}
