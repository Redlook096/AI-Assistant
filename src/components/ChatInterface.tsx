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
              <div className="relative z-10">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h2 
                    className={`text-4xl md:text-5xl lg:text-6xl font-light tracking-tight mb-6 ${
                      themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                    }`}
                    style={{
                      backgroundImage: themeSettings.darkMode
                        ? 'linear-gradient(135deg, #ffffff 0%, #e0e7ff 100%)'
                        : 'linear-gradient(135deg, #1f2937 0%, #4f46e5 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    How can I help you today?
                  </h2>
                </motion.div>
                
                <motion.p 
                  className={`text-base md:text-lg max-w-md mx-auto ${
                    themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                >
                  Start a conversation, explore ideas, or get assistance with anything you need.
                </motion.p>

                {/* Suggestion chips */}
                <motion.div
                  className="mt-8 flex flex-wrap gap-3 justify-center max-w-2xl mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                >
                  {[
                    '✨ Creative ideas',
                    '💡 Problem solving',
                    '🎯 Quick answers',
                    '📚 Learn something new'
                  ].map((chip, i) => (
                    <motion.div
                      key={chip}
                      className={`px-4 py-2 rounded-full text-sm backdrop-blur-sm ${
                        themeSettings.darkMode
                          ? 'bg-white/10 text-gray-300 border border-white/20'
                          : 'bg-gray-100/80 text-gray-700 border border-gray-200'
                      }`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ 
                        delay: 0.8 + (i * 0.1),
                        duration: 0.5,
                        ease: [0.16, 1, 0.3, 1]
                      }}
                      whileHover={{ 
                        scale: 1.05,
                        backgroundColor: themeSettings.darkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(229, 231, 235, 1)'
                      }}
                    >
                      {chip}
                    </motion.div>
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
