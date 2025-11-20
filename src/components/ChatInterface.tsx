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
              className="flex h-full flex-col items-center justify-center text-center px-6 pt-48 pb-24"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Main content - Positioned with responsive spacing below orb */}
              <div className="relative z-10 max-w-4xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="text-center mb-10"
                >
                  <h2 
                    className={`text-3xl md:text-4xl font-semibold tracking-tight mb-3 ${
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
                    className={`text-sm md:text-base max-w-xl mx-auto ${
                      themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                  >
                    Start a conversation, explore ideas, or get assistance with anything you need.
                  </motion.p>
                </motion.div>

                {/* Redesigned Dark Theme Cards - Matching provided image */}
                <motion.div
                  className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  {[
                    { 
                      icon: Camera, 
                      title: 'Clone a Screenshot',
                    },
                    { 
                      icon: Figma, 
                      title: 'Import from Figma',
                    },
                    { 
                      icon: Upload, 
                      title: 'Upload a Project',
                    },
                    { 
                      icon: Layout, 
                      title: 'Landing Page',
                    }
                  ].map((card, i) => (
                    <motion.button
                      key={card.title}
                      className={`group relative overflow-hidden rounded-xl px-3 py-4 text-left transition-all duration-300 ${
                        themeSettings.darkMode
                          ? 'bg-gray-800/80 hover:bg-gray-700/90 border border-gray-700/50 hover:border-gray-600'
                          : 'bg-gray-900/90 hover:bg-gray-800/95 border border-gray-800/50 hover:border-gray-700'
                      } backdrop-blur-md shadow-lg hover:shadow-xl`}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ 
                        delay: 0.6 + (i * 0.08),
                        duration: 0.5,
                        ease: [0.16, 1, 0.3, 1]
                      }}
                      whileHover={{ 
                        scale: 1.05,
                        y: -4,
                        transition: { duration: 0.2, ease: 'easeOut' }
                      }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {/* Subtle gradient overlay on hover */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      />
                      
                      <div className="relative z-10 flex flex-col gap-3">
                        <div className={`flex items-center justify-center w-9 h-9 rounded-lg ${
                          themeSettings.darkMode 
                            ? 'bg-white/10 group-hover:bg-white/15' 
                            : 'bg-white/10 group-hover:bg-white/20'
                        } transition-colors duration-300`}>
                          <card.icon className="w-5 h-5 text-gray-100" strokeWidth={1.5} />
                        </div>
                        
                        <h3 className={`text-xs font-medium leading-tight ${
                          themeSettings.darkMode ? 'text-gray-100' : 'text-gray-50'
                        }`}>
                          {card.title}
                        </h3>
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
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
