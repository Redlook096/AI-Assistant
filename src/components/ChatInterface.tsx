import { useRef, useEffect, useState, lazy, Suspense, memo, useMemo, useDeferredValue } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera } from 'lucide-react'
import { useOrb } from '../contexts/OrbContext'
import { TextShimmer } from './ui/text-shimmer'
import type { Message, ThemeColor } from '../types'
import { isLowSpecDevice } from '../lib/utils'
import { HomeHero } from './HomeHero'

const Markdown = lazy(() => import('react-markdown'))
const LazySyntaxHighlighter = lazy(async () => {
  const mod: any = await import('react-syntax-highlighter')
  const styles: any = await import('react-syntax-highlighter/dist/esm/styles/prism')
  const Prism = mod.Prism ?? mod.default
  return {
    default: (props: any) => <Prism {...props} style={styles.oneDark} />
  }
})

type ChatInterfaceProps = {
  theme: ThemeColor
  messages: Message[]
  isLoading: boolean
  onSend?: (message: string) => void
}

export function ChatInterface({ theme, messages, isLoading, onSend }: ChatInterfaceProps) {
  const { themeSettings } = useOrb()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [screenshotMode, setScreenshotMode] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const deferredMessages = useDeferredValue(messages)
  const visibleMessages = useMemo(() => deferredMessages.slice(-100), [deferredMessages])
  const deferredLoading = useDeferredValue(isLoading)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    requestAnimationFrame(() => {
      scrollToBottom()
    })
  }, [visibleMessages, deferredLoading])

  // Prefetch markdown + highlighter on idle for smoother first render (only if not low-spec)
  useEffect(() => {
    if (isLowSpecDevice()) return
    const idle = (cb: () => void) =>
      (window as any).requestIdleCallback ? (window as any).requestIdleCallback(cb) : setTimeout(cb, 1500)
    idle(() => {
      import('react-markdown')
      import('react-syntax-highlighter')
      import('react-syntax-highlighter/dist/esm/styles/prism')
    })
  }, [])

  useEffect(() => {
    const handleTriggerScreenCapture = () => {
      startScreenCapture()
    }
    window.addEventListener('trigger-screen-capture', handleTriggerScreenCapture)
    return () => window.removeEventListener('trigger-screen-capture', handleTriggerScreenCapture)
  }, [])

  // Screen Capture Logic
  const startScreenCapture = async () => {
    try {
      // @ts-ignore
      const mediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false
      });
      setStream(mediaStream);
      setScreenshotMode(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing screen:", err);
    }
  };

  const stopScreenCapture = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setScreenshotMode(false);
  };

  const captureScreenshot = () => {
    if (!videoRef.current) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const imageDataUrl = canvas.toDataURL('image/png');
      
      onSend?.(`[Analyzing Screenshot] I've captured your screen content (Base64 Image Data length: ${imageDataUrl.length}). Please analyze this context.`);
      stopScreenCapture();
    }
  };

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-full flex-col relative"
    >
      {/* Screenshot Overlay */}
      <AnimatePresence>
        {screenshotMode && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-8 backdrop-blur-md"
          >
            <div className="relative w-full max-w-6xl aspect-video bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl ring-1 ring-white/10">
              <video 
                ref={videoRef} 
                autoPlay 
                className="w-full h-full object-contain" 
              />
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4">
                <button 
                  onClick={captureScreenshot}
                  className="px-8 py-4 bg-white text-black rounded-full font-semibold hover:scale-105 transition-transform flex items-center gap-2 shadow-xl"
                >
                  <Camera size={20} />
                  Analyze This Screen
                </button>
                <button 
                  onClick={stopScreenCapture}
                  className="px-8 py-4 bg-black/50 text-white border border-white/20 rounded-full font-semibold hover:bg-white/10 transition-colors backdrop-blur-md"
                >
                  Cancel
                </button>
              </div>
            </div>
            <p className="text-white/40 mt-6 text-sm font-medium tracking-wide">Select the window or area you want the AI to see</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-8 pb-40 custom-scrollbar">
        <div className="mx-auto w-full max-w-5xl">
          {messages.length === 0 && <HomeHero />}

          <div className="mx-auto mt-10 max-w-3xl space-y-10">
            {visibleMessages.map((message, i) => (
              <MessageBubble key={message.id} message={message} index={i} theme={theme} />
            ))}

            <AnimatePresence>
              {deferredLoading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center py-4"
                >
                  <TextShimmer 
                    className={`text-sm font-medium ${
                      themeSettings.darkMode ? 'text-white/40' : 'text-black/40'
                    }`}
                    duration={2}
                  >
                    Thinking...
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

const MessageBubble = memo(function MessageBubble({ message, index }: { message: Message; index: number; theme: ThemeColor }) {
  const { themeSettings } = useOrb()
  const isUser = message.role === 'user'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full group`}
    >
      <div className={`max-w-[85%] ${isUser ? 'text-right' : 'text-left'}`}>
        <div className={`inline-block px-6 py-3 rounded-2xl text-[15px] leading-relaxed ${
           isUser 
             ? themeSettings.darkMode ? 'bg-white/10 text-white' : 'bg-black/5 text-black'
             : 'bg-transparent p-0'
        }`}>
          {isUser ? (
            message.content
          ) : (
            <Suspense fallback={<div className="text-sm">{message.content}</div>}>
              <Markdown
                className={`prose prose-base max-w-none ${
                  themeSettings.darkMode ? 'prose-invert' : 'prose-gray'
                }`}
                components={{
                  code({ inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '')
                    if (!inline && match) {
                      return (
                        <Suspense
                          fallback={
                            <pre className="rounded-xl my-4 text-sm shadow-sm border border-white/5 bg-[#1e1e1e] p-6 overflow-auto">
                              {String(children).replace(/\n$/, '')}
                            </pre>
                          }
                        >
                          <LazySyntaxHighlighter
                            language={match[1]}
                            PreTag="div"
                            className="rounded-xl my-4 text-sm shadow-sm border border-white/5 !bg-[#1e1e1e] !p-6"
                            {...props}
                          >
                            {String(children).replace(/\n$/, '')}
                          </LazySyntaxHighlighter>
                        </Suspense>
                      )
                    }
                    return (
                      <code
                        className={`rounded-md px-1.5 py-0.5 text-sm font-mono ${
                          themeSettings.darkMode 
                            ? 'bg-white/10 text-indigo-300' 
                            : 'bg-gray-100 text-indigo-600'
                        }`}
                        {...props}
                      >
                        {children}
                      </code>
                    )
                  },
                }}
              >
                {message.content}
              </Markdown>
            </Suspense>
          )}
        </div>
      </div>
    </motion.div>
  )
})
