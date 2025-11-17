import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Code, Eye, Loader2, FileCode } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { CompactInput } from './ui/compact-input'
import type { Message, CodeFile, ThemeColor } from '../types'

type VibeCoderInterfaceProps = {
  theme: ThemeColor
}

export function VibeCoderInterface({ theme }: VibeCoderInterfaceProps) {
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

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Server error: ${response.status}`)
      }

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
      console.error('Vibe Coder error:', error)
      let errorContent = '⚠️ Unable to connect to the code generation service. '
      
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          errorContent += 'Please check that the backend server is running.'
        } else if (error.message.includes('401') || error.message.includes('API key')) {
          errorContent += 'Please configure your OpenAI API key in the integration settings.'
        } else {
          errorContent += error.message
        }
      } else {
        errorContent += 'An unexpected error occurred. Please try again.'
      }
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorContent,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3 }}
        className="flex h-full flex-col gap-3 p-4 pb-32 lg:flex-row lg:p-4 lg:pb-32"
      >
        <div className="flex w-full flex-col rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden shadow-xl lg:w-1/2">
          <div className="border-b border-white/10 bg-white/5 px-4 py-3">
            <h2 className="text-base font-light text-white flex items-center gap-2">
              <Code className="h-4 w-4" />
              Vibe Coder
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {messages.length === 0 && (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
                  <FileCode size={48} className="text-purple-400 mb-4" />
                  <h3 className="text-xl font-light text-white">
                    What would you like to build?
                  </h3>
                  <p className="mt-2 text-xs text-gray-400 max-w-md">
                    Describe your app, component, or feature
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
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                      message.role === 'user'
                        ? `bg-gradient-to-br ${theme.orbGradient} text-white`
                        : 'bg-white/5 text-gray-100 border border-white/10'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-purple-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-xs">Generating code...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

      <div className="flex w-full flex-col rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden shadow-xl lg:w-1/2">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-3">
            <TabsList className="bg-black/20 border border-white/10 p-0.5">
              <TabsTrigger value="preview" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs data-[state=active]:bg-white/20">
                <Eye className="h-3 w-3" />
                Preview
              </TabsTrigger>
              <TabsTrigger value="code" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs data-[state=active]:bg-white/20">
                <Code className="h-3 w-3" />
                Code
              </TabsTrigger>
            </TabsList>

            {codeFiles.length > 0 && activeTab === 'code' && (
              <select
                value={activeFileIndex}
                onChange={(e) => setActiveFileIndex(Number(e.target.value))}
                className="rounded-xl bg-black/20 border border-white/10 px-3 py-1.5 text-xs text-white backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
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
            <div className="h-full bg-gradient-to-br from-gray-900 to-gray-950 p-8">
              {codeFiles.length > 0 ? (
                <div className="rounded-2xl bg-white/5 p-6 text-white backdrop-blur-sm border border-white/10">
                  <h3 className="text-2xl font-light mb-3">Live Preview</h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    Preview functionality coming soon! Your code is being generated in the Code tab.
                  </p>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <p className="text-sm text-gray-500">No preview yet. Start coding!</p>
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
                  fontSize: '12px',
                  borderRadius: 0,
                }}
                showLineNumbers
              >
                {codeFiles[activeFileIndex].content}
              </SyntaxHighlighter>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">
                <p className="text-sm">No code yet. Describe what you want to build!</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      </motion.div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-black/20 backdrop-blur-xl ml-20">
        <div className="mx-auto max-w-3xl">
          <CompactInput
            placeholder="Describe what to build..."
            onSubmit={handleSend}
            disabled={isLoading}
          />
        </div>
      </div>
    </>
  )
}
