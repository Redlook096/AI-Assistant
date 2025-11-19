import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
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
              className="flex h-full min-h-[600px] flex-col items-center justify-end pb-40 text-center px-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Decorative gradient orbs */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
                <motion.div
                  className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
                  style={{
                    background: themeSettings.darkMode 
                      ? 'radial-gradient(circle, rgba(99, 102, 241, 0.3) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, transparent 70%)'
                  }}
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
                <motion.div
                  className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full blur-3xl"
                  style={{
                    background: themeSettings.darkMode
                      ? 'radial-gradient(circle, rgba(168, 85, 247, 0.3) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(168, 85, 247, 0.2) 0%, transparent 70%)'
                  }}
                  animate={{
                    scale: [1.2, 1, 1.2],
                    opacity: [0.3, 0.5, 0.3],
                  }}
                  transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </div>

              {/* Main content */}
              <div className="relative z-10 max-w-4xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="text-center mb-12"
                >
                  <h2 
                    className={`text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight mb-4 ${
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
                    className={`text-lg md:text-xl max-w-2xl mx-auto ${
                      themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                  >
                    Start a conversation, explore ideas, or get assistance with anything you need.
                  </motion.p>
                </motion.div>

                {/* iOS-style Interactive Cards */}
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  {[
                    { 
                      icon: '✨', 
                      title: 'Creative Ideas', 
                      desc: 'Brainstorm and explore new concepts',
                      gradient: 'from-purple-500/10 to-pink-500/10',
                      borderGradient: 'from-purple-500/30 to-pink-500/30'
                    },
                    { 
                      icon: '💡', 
                      title: 'Problem Solving', 
                      desc: 'Get help with complex challenges',
                      gradient: 'from-blue-500/10 to-cyan-500/10',
                      borderGradient: 'from-blue-500/30 to-cyan-500/30'
                    },
                    { 
                      icon: '🎯', 
                      title: 'Quick Answers', 
                      desc: 'Fast responses to your questions',
                      gradient: 'from-orange-500/10 to-red-500/10',
                      borderGradient: 'from-orange-500/30 to-red-500/30'
                    },
                    { 
                      icon: '📚', 
                      title: 'Learn & Discover', 
                      desc: 'Expand your knowledge base',
                      gradient: 'from-green-500/10 to-emerald-500/10',
                      borderGradient: 'from-green-500/30 to-emerald-500/30'
                    }
                  ].map((card, i) => (
                    <motion.button
                      key={card.title}
                      className={`group relative overflow-hidden rounded-3xl p-6 text-left transition-all duration-300 ${
                        themeSettings.darkMode
                          ? 'bg-white/5 hover:bg-white/10 border border-white/10'
                          : 'bg-gray-50 hover:bg-gray-100 border border-gray-200/50'
                      } backdrop-blur-xl`}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ 
                        delay: 0.6 + (i * 0.1),
                        duration: 0.6,
                        ease: [0.16, 1, 0.3, 1]
                      }}
                      whileHover={{ 
                        scale: 1.03,
                        y: -4,
                        transition: { duration: 0.2, ease: 'easeOut' }
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {/* Gradient background on hover */}
                      <motion.div
                        className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                      />
                      
                      {/* Border gradient glow */}
                      <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${card.borderGradient} opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300`} />
                      
                      <div className="relative z-10">
                        <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 ${
                          themeSettings.darkMode 
                            ? 'bg-white/10 group-hover:bg-white/15' 
                            : 'bg-white group-hover:bg-gray-50'
                        } transition-colors duration-300 shadow-lg`}>
                          <span className="text-3xl">{card.icon}</span>
                        </div>
                        
                        <h3 className={`text-xl font-semibold mb-2 ${
                          themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                        }`}>
                          {card.title}
                        </h3>
                        
                        <p className={`text-sm ${
                          themeSettings.darkMode ? 'text-gray-400 group-hover:text-gray-300' : 'text-gray-600 group-hover:text-gray-700'
                        } transition-colors duration-300`}>
                          {card.desc}
                        </p>
                        
                        {/* Arrow indicator */}
                        <motion.div
                          className={`absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 ${
                            themeSettings.darkMode ? 'text-white/60' : 'text-gray-400'
                          }`}
                          initial={{ x: -10 }}
                          animate={{ x: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 10h10M12 7l3 3-3 3" />
                          </svg>
                        </motion.div>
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
