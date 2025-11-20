import { useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Figma, Upload, Layout, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useOrb } from '../contexts/OrbContext'
import { TextShimmer } from './ui/text-shimmer'
import type { Message, ThemeColor } from '../types'

type ChatInterfaceProps = {
  theme: ThemeColor
  messages: Message[]
  isLoading: boolean
  onSend?: (message: string) => void
}

export function ChatInterface({ theme, messages, isLoading, onSend }: ChatInterfaceProps) {
  const { themeSettings } = useOrb()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    requestAnimationFrame(() => {
      scrollToBottom()
    })
  }, [messages, isLoading])

  const actionCards = [
    { 
      icon: Camera, 
      label: 'Analyze Image',
      prompt: 'Help me analyze and understand an image or screenshot'
    },
    { 
      icon: Figma, 
      label: 'Write Code',
      prompt: 'Help me write clean, professional code for my project'
    },
    { 
      icon: Upload, 
      label: 'Draft Content',
      prompt: 'Help me draft professional content, emails, or documents'
    },
    { 
      icon: Layout, 
      label: 'Plan Project',
      prompt: 'Help me plan and organize a project or workflow'
    }
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-full flex-col"
    >
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 pb-32">
        <div className="mx-auto max-w-4xl">
          {messages.length === 0 && (
            <motion.div
              className="flex min-h-[75vh] flex-col items-center justify-center text-center px-4 pt-[20vh]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="mb-8"
              >
                <motion.h2 
                  className={`text-4xl md:text-5xl font-semibold tracking-tight mb-4 ${
                    themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                >
                  How can I help you today?
                </motion.h2>
                
                <motion.p 
                  className={`text-sm md:text-base max-w-xl mx-auto leading-relaxed mb-16 ${
                    themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'
                  }`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                >
                  Start a conversation, explore ideas, or get assistance with anything you need.
                </motion.p>

                <motion.div
                  className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.8 }}
                >
                  {actionCards.map((card, i) => (
                    <motion.button
                      key={card.label}
                      type="button"
                      onClick={() => onSend?.(card.prompt)}
                      className={`group relative overflow-hidden rounded-xl p-5 border transition-all ${
                        themeSettings.darkMode
                          ? 'bg-white/3 hover:bg-white/5 border-white/10 hover:border-white/20'
                          : 'bg-white hover:bg-gray-50 border-gray-200 hover:border-gray-300'
                      }`}
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ 
                        delay: 0.5 + (i * 0.05),
                        duration: 0.4,
                        ease: [0.16, 1, 0.3, 1]
                      }}
                      whileHover={{ 
                        scale: 1.02,
                        y: -2,
                        transition: { duration: 0.15, ease: "easeOut" }
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <motion.div 
                        className={`w-10 h-10 mx-auto mb-3 rounded-lg flex items-center justify-center ${
                          themeSettings.darkMode ? 'bg-white/5' : 'bg-gray-100'
                        }`}
                      >
                        <card.icon className={`w-5 h-5 ${
                          themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'
                        }`} strokeWidth={1.5} />
                      </motion.div>
                      
                      <span className={`text-xs font-medium ${
                        themeSettings.darkMode ? 'text-gray-400 group-hover:text-gray-300' : 'text-gray-600 group-hover:text-gray-900'
                      } transition-colors`}>
                        {card.label}
                      </span>
                    </motion.button>
                  ))}
                </motion.div>
              </motion.div>
            </motion.div>
          )}

          <div className="space-y-6">
            {messages.map((message, index) => (
              <MessageBubble key={message.id} message={message} index={index} theme={theme} />
            ))}

            <AnimatePresence>
              {isLoading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-2xl backdrop-blur-xl ${
                    themeSettings.darkMode 
                      ? 'bg-white/5 border border-white/10' 
                      : 'bg-gray-50/80 border border-gray-200/50'
                  }`}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="flex-shrink-0"
                  >
                    <Sparkles className={`w-5 h-5 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
                  </motion.div>
                  <TextShimmer 
                    className={`text-sm font-medium ${
                      themeSettings.darkMode 
                        ? '[--base-color:theme(colors.purple.400)] [--base-gradient-color:theme(colors.purple.200)]' 
                        : '[--base-color:theme(colors.purple.600)] [--base-gradient-color:theme(colors.purple.800)]'
                    }`}
                    duration={1.5}
                  >
                    Thinking deeply about your request...
                  </TextShimmer>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div ref={messagesEndRef} />
        </div>
      </div>
    </motion.div>
  )
}

function MessageBubble({ message, index, theme }: { message: Message; index: number; theme: ThemeColor }) {
  const { themeSettings, getGlassStyle } = useOrb()
  const isUser = message.role === 'user'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ 
        duration: 0.4,
        delay: index * 0.05,
        ease: [0.16, 1, 0.3, 1]
      }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full`}
    >
      <motion.div
        whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
        style={!isUser ? getGlassStyle(themeSettings.glassIntensity) : undefined}
        className={`max-w-[80%] md:max-w-[75%] rounded-3xl px-6 py-4 shadow-xl ${
          isUser
            ? `bg-gradient-to-br ${theme.orbGradient} text-white`
            : themeSettings.darkMode 
              ? 'text-white border border-white/10' 
              : 'text-gray-800 border border-gray-200/50 bg-white/80'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">{message.content}</p>
        ) : (
          <ReactMarkdown
            className={`prose prose-sm md:prose-base max-w-none ${
              themeSettings.darkMode ? 'prose-invert' : 'prose-gray'
            }`}
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '')
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={oneDark}
                    language={match[1]}
                    PreTag="div"
                    className="rounded-2xl my-3 text-xs md:text-sm shadow-lg"
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className={`rounded-lg px-2 py-1 text-xs ${
                    themeSettings.darkMode 
                      ? 'bg-gray-800 text-purple-300' 
                      : 'bg-gray-100 text-purple-700'
                  }`} {...props}>
                    {children}
                  </code>
                )
              },
            }}
          >
            {message.content}
          </ReactMarkdown>
        )}
      </motion.div>
    </motion.div>
  )
}
