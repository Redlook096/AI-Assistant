import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Loader2, Camera, Figma, Upload, Layout } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useOrb, useAnimationDuration } from '../contexts/OrbContext'
import type { Message, ThemeColor } from '../types'

type ChatInterfaceProps = {
  theme: ThemeColor
  messages: Message[]
  isLoading: boolean
}

export function ChatInterface({ theme, messages, isLoading }: ChatInterfaceProps) {
  const { themeSettings } = useOrb()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 / themeSettings.animationSpeed }}
      className="flex h-full flex-col"
    >
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-32">
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.length === 0 && (
            <motion.div
              className="flex h-full flex-col items-center justify-center text-center px-6 py-24"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Main content - Centered vertically with slight downward offset */}
              <div className="relative z-10 max-w-4xl mx-auto w-full" style={{ marginTop: '15vh' }}>
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="text-center mb-12"
                >
                  <h2 
                    className={`text-3xl md:text-4xl font-semibold tracking-tight mb-4 ${
                      themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                    }`}
                    style={{
                      backgroundImage: themeSettings.darkMode
                        ? 'linear-gradient(135deg, #ffffff 0%, #c7d2fe 100%)'
                        : 'linear-gradient(135deg, #111827 0%, #4f46e5 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    How can I help you today?
                  </h2>
                  <motion.p 
                    className={`text-sm md:text-base max-w-xl mx-auto leading-relaxed ${
                      themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                  >
                    Start a conversation, explore ideas, or get assistance with anything you need.
                  </motion.p>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* Action Cards - Positioned below the type bar with iOS-style glassmorphism */}
          {messages.length === 0 && (
            <motion.div
              className="fixed bottom-6 left-0 right-0 z-30 px-6 flex justify-center pointer-events-none"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl pointer-events-auto">
                {[
                  { 
                    icon: Camera, 
                    label: 'Clone a Screenshot',
                  },
                  { 
                    icon: Figma, 
                    label: 'Import from Figma',
                  },
                  { 
                    icon: Upload, 
                    label: 'Upload a Project',
                  },
                  { 
                    icon: Layout, 
                    label: 'Landing Page',
                  }
                ].map((button, i) => (
                  <motion.button
                    key={button.label}
                    type="button"
                    className={`flex items-center gap-2 px-5 py-3 rounded-2xl border backdrop-blur-xl text-xs font-medium transition-all ${
                      themeSettings.darkMode
                        ? 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white shadow-lg'
                        : 'bg-white/80 hover:bg-white border-gray-200/50 text-gray-700 hover:text-gray-900 shadow-lg'
                    }`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ 
                      delay: 0.6 + (i * 0.08),
                      duration: 0.4,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    whileHover={{ 
                      scale: 1.03,
                      y: -2,
                      transition: { duration: 0.15 }
                    }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <button.icon className="w-4 h-4" strokeWidth={2} />
                    <span>{button.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {messages.map((message, index) => (
            <MessageBubble key={message.id} message={message} index={index} theme={theme} />
          ))}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-center gap-2 ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Thinking...</span>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>
    </motion.div>
  )
}

function MessageBubble({ message, index, theme }: { message: Message; index: number; theme: ThemeColor }) {
  const { themeSettings, getGlassStyle } = useOrb()
  const getDuration = useAnimationDuration()
  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.3 / themeSettings.animationSpeed,
        delay: (index * 0.05) / themeSettings.animationSpeed 
      }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: getDuration(0.2) }}
        style={!isUser ? getGlassStyle(themeSettings.glassIntensity) : undefined}
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-lg hover-lift ${
          isUser
            ? `bg-gradient-to-br ${theme.orbGradient} text-white`
            : themeSettings.darkMode ? 'text-white' : 'text-gray-800'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        ) : (
          <ReactMarkdown
            className="prose prose-sm prose-gray max-w-none"
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '')
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={oneDark}
                    language={match[1]}
                    PreTag="div"
                    className="rounded-xl my-2 text-xs"
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-800" {...props}>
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
