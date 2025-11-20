import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Code, Eye, Loader2, FileCode, Folder, ChevronRight, Monitor } from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useOrb, useAnimationDuration } from '../contexts/OrbContext'
import type { Message, CodeFile, ThemeColor } from '../types'

type VibeCoderInterfaceProps = {
  theme: ThemeColor
  messages: Message[]
  isLoading: boolean
  codeFiles: CodeFile[]
}

export function VibeCoderInterface({ theme, messages, isLoading, codeFiles }: VibeCoderInterfaceProps) {
  const { themeSettings, getGlassStyle } = useOrb()
  const getDuration = useAnimationDuration()
  const [activeFileIndex, setActiveFileIndex] = useState(0)
  const [showFileBrowser, setShowFileBrowser] = useState(true)
  const [showPreview, setShowPreview] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const previewFrameRef = useRef<HTMLIFrameElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])
  
  useEffect(() => {
    if (codeFiles.length > 0) {
      setActiveFileIndex(codeFiles.length - 1)
      setShowPreview(true)
    } else {
      setShowPreview(false)
    }
  }, [codeFiles.length])
  
  useEffect(() => {
    if (codeFiles.length > 0 && showPreview && previewFrameRef.current) {
      renderPreview()
    }
  }, [codeFiles, activeFileIndex, showPreview])
  
  const renderPreview = () => {
    if (!previewFrameRef.current) return
    
    const activeFile = codeFiles[activeFileIndex]
    if (!activeFile) return
    
    const iframe = previewFrameRef.current
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
    
    if (!iframeDoc) return
    
    let previewHTML = ''
    
    if (activeFile.language === 'html' || activeFile.name.endsWith('.html')) {
      previewHTML = activeFile.content
    } else if (activeFile.language === 'jsx' || activeFile.language === 'tsx') {
      previewHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { font-family: system-ui, -apple-system, sans-serif; padding: 20px; background: #f5f5f5; }
              * { box-sizing: border-box; }
            </style>
          </head>
          <body>
            <div id="root"></div>
            <div style="padding: 20px; background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
              <h3 style="margin-top: 0; color: #6366f1;">React Component Preview</h3>
              <p style="color: #666; font-size: 14px;">To see React components live, you'll need to run this in a development environment.</p>
              <pre style="background: #1e1e1e; color: #d4d4d4; padding: 16px; border-radius: 8px; overflow-x: auto; font-size: 12px; line-height: 1.5;">${activeFile.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
            </div>
          </body>
        </html>
      `
    } else if (activeFile.language === 'css') {
      previewHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>${activeFile.content}</style>
          </head>
          <body>
            <div style="padding: 20px; font-family: system-ui;">
              <h3>CSS Preview</h3>
              <p>CSS styles loaded. Add HTML elements to see the styling in action.</p>
              <div class="demo-box" style="padding: 20px; margin: 10px 0; border: 2px solid #ccc;">Sample styled element</div>
            </div>
          </body>
        </html>
      `
    } else {
      previewHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: system-ui; padding: 20px; background: #f5f5f5; }
            </style>
          </head>
          <body>
            <div style="background: white; padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
              <h3 style="color: #6366f1; margin-top: 0;">Preview Unavailable</h3>
              <p style="color: #666;">Live preview is only available for HTML, CSS, and web-based files.</p>
              <p style="color: #666; font-size: 14px;">File type: <code>${activeFile.language}</code></p>
            </div>
          </body>
        </html>
      `
    }
    
    iframeDoc.open()
    iframeDoc.write(previewHTML)
    iframeDoc.close()
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 / themeSettings.animationSpeed }}
      className="flex h-full w-full gap-3 p-4 pb-32"
    >
      <div className="flex flex-col lg:flex-row w-full gap-3 h-full min-h-0">
        <div 
          style={getGlassStyle(themeSettings.glassIntensity)} 
          className={`flex flex-col rounded-2xl overflow-hidden shadow-xl hover-lift transition-all duration-300 ${
            codeFiles.length > 0 && showPreview ? 'w-full lg:w-1/2' : 'w-full'
          }`}
        >
          <div className={`border-b px-4 py-3 flex items-center justify-between ${themeSettings.darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
            <h2 className={`text-base font-light flex items-center gap-2 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
              <Code className="h-4 w-4" />
              Vibe Coder
            </h2>
            {codeFiles.length > 0 && (
              <motion.button
                onClick={() => setShowPreview(!showPreview)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  themeSettings.darkMode 
                    ? 'text-gray-300 hover:bg-gray-700' 
                    : 'text-gray-700 hover:bg-gray-200'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Monitor className="h-3 w-3" />
                {showPreview ? 'Hide' : 'Show'} Preview
              </motion.button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 min-h-0">
            <div className="space-y-3">
              {messages.length === 0 && (
                <div className="flex h-full min-h-[400px] flex-col items-center justify-center text-center">
                  <FileCode size={48} className={`mb-4 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-500'}`} />
                  <h3 className={`text-xl font-light ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    What would you like to build?
                  </h3>
                  <p className={`mt-2 text-xs max-w-md ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Describe your app, component, or feature and I'll generate production-ready code
                  </p>
                </div>
              )}

              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    duration: 0.3 / themeSettings.animationSpeed,
                    delay: (index * 0.05) / themeSettings.animationSpeed 
                  }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: getDuration(0.2) }}
                    style={message.role !== 'user' ? getGlassStyle(themeSettings.glassIntensity) : undefined}
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-xs hover-lift ${
                      message.role === 'user'
                        ? `bg-gradient-to-br ${theme.orbGradient} text-white`
                        : themeSettings.darkMode ? 'text-white' : 'text-gray-800'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                  </motion.div>
                </motion.div>
              ))}

              {isLoading && (
                <div className={`flex items-center gap-2 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-xs">Generating code...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        <AnimatePresence>
          {codeFiles.length > 0 && showPreview && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={getGlassStyle(themeSettings.glassIntensity)}
              className="flex flex-col rounded-2xl overflow-hidden shadow-xl hover-lift min-h-0 w-full lg:w-1/2"
            >
              <div className={`border-b px-4 py-3 flex items-center justify-between ${themeSettings.darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-purple-500" />
                  <span className={`text-sm font-medium ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Live Preview
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {codeFiles.length > 0 && (
                    <motion.button
                      onClick={() => setShowFileBrowser(!showFileBrowser)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                        themeSettings.darkMode 
                          ? 'text-gray-300 hover:bg-gray-700' 
                          : 'text-gray-700 hover:bg-gray-200'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Folder className="h-3 w-3" />
                      {showFileBrowser ? 'Hide' : 'Show'} Files
                    </motion.button>
                  )}
                </div>
              </div>

              <div className="flex flex-1 overflow-hidden min-h-0">
                <AnimatePresence>
                  {showFileBrowser && (
                    <motion.div
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 180, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      className={`border-r overflow-y-auto ${
                        themeSettings.darkMode ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="p-3 space-y-1">
                        {codeFiles.map((file, index) => (
                          <motion.button
                            key={index}
                            onClick={() => setActiveFileIndex(index)}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left transition-all ${
                              activeFileIndex === index
                                ? themeSettings.darkMode 
                                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                  : 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                                : themeSettings.darkMode
                                  ? 'text-gray-300 hover:bg-gray-800 hover:text-white'
                                  : 'text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                            }`}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <FileCode className="h-3.5 w-3.5 flex-shrink-0" />
                            <span className="font-mono truncate flex-1">{file.name}</span>
                            <ChevronRight className={`h-3 w-3 flex-shrink-0 transition-opacity ${activeFileIndex === index ? 'opacity-100' : 'opacity-0'}`} />
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex-1 flex flex-col overflow-hidden min-h-0">
                  <div className={`px-4 py-2 border-b ${themeSettings.darkMode ? 'bg-gray-900 border-gray-800' : 'bg-gray-100 border-gray-200'}`}>
                    <div className="flex items-center gap-2">
                      <FileCode className={`h-3 w-3 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-500'}`} />
                      <span className={`font-mono text-xs ${themeSettings.darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {codeFiles[activeFileIndex]?.name || 'No file'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex-1 overflow-auto min-h-0">
                    {codeFiles[activeFileIndex] ? (
                      <SyntaxHighlighter
                        language={codeFiles[activeFileIndex].language || 'typescript'}
                        style={oneDark}
                        customStyle={{
                          margin: 0,
                          height: '100%',
                          fontSize: '11px',
                          borderRadius: 0,
                        }}
                        showLineNumbers
                      >
                        {codeFiles[activeFileIndex].content}
                      </SyntaxHighlighter>
                    ) : (
                      <div className={`flex h-full items-center justify-center ${themeSettings.darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
                        <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                          No code to display
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className={`border-t ${themeSettings.darkMode ? 'border-gray-800' : 'border-gray-200'}`}>
                <iframe
                  ref={previewFrameRef}
                  className="w-full h-64 border-0"
                  sandbox="allow-scripts allow-same-origin"
                  title="Live Preview"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
