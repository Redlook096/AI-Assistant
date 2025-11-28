import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Code, Eye, FileCode, ChevronRight, X, Sparkles, Send } from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useOrb } from '../contexts/OrbContext'
import { TextShimmer } from './ui/text-shimmer'
import type { Message, CodeFile, ThemeColor } from '../types'

type VibeCoderInterfaceProps = {
  theme: ThemeColor
  messages: Message[]
  isLoading: boolean
  codeFiles: CodeFile[]
  onSend?: (message: string) => void
}

type ViewMode = 'preview' | 'code'

export function VibeCoderInterface({ theme, messages, isLoading, codeFiles, onSend }: VibeCoderInterfaceProps) {
  const { themeSettings, getGlassStyle } = useOrb()
  const [activeFileIndex, setActiveFileIndex] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('preview')
  const [openTabs, setOpenTabs] = useState<number[]>([])
  const [activeTab, setActiveTab] = useState<number>(0)
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const previewFrameRef = useRef<HTMLIFrameElement>(null)
  const [typedCode, setTypedCode] = useState('')

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])
  
  useEffect(() => {
    if (codeFiles.length > 0) {
      const latestFileIndex = codeFiles.length - 1
      if (!openTabs.includes(latestFileIndex)) {
        setOpenTabs([...openTabs, latestFileIndex])
      }
      setActiveTab(latestFileIndex)
      setActiveFileIndex(latestFileIndex)
    }
  }, [codeFiles.length])
  
  useEffect(() => {
    const file = codeFiles[activeFileIndex]
    if (file && viewMode === 'code') {
      if (activeFileIndex === codeFiles.length - 1 && codeFiles.length > 0) {
        setTypedCode('')
        let currentIndex = 0
        const typingSpeed = 10
        
        const typeInterval = setInterval(() => {
          if (currentIndex < file.content.length) {
            setTypedCode(file.content.substring(0, currentIndex + 1))
            currentIndex += Math.floor(Math.random() * 3) + 1
          } else {
            setTypedCode(file.content)
            clearInterval(typeInterval)
          }
        }, typingSpeed)
        
        return () => clearInterval(typeInterval)
      } else {
        setTypedCode(file.content)
      }
    }
  }, [viewMode, activeFileIndex, codeFiles])
  
  useEffect(() => {
    if (codeFiles.length > 0 && viewMode === 'preview' && previewFrameRef.current) {
      renderPreview()
    }
  }, [codeFiles, activeFileIndex, viewMode])
  
  const handleTabClick = (index: number) => {
    setActiveTab(index)
    setActiveFileIndex(index)
  }
  
  const closeTab = (index: number, e: React.MouseEvent) => {
    e.stopPropagation()
    const newTabs = openTabs.filter(i => i !== index)
    setOpenTabs(newTabs)
    if (activeTab === index && newTabs.length > 0) {
      setActiveTab(newTabs[newTabs.length - 1])
      setActiveFileIndex(newTabs[newTabs.length - 1])
    }
  }
  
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

  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return
    onSend?.(inputValue)
    setInputValue('')
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-full w-full flex-col lg:flex-row gap-4 p-4 pb-32 overflow-hidden"
    >
      {/* Left: Chat Panel */}
      <motion.div 
        initial={{ width: '100%' }}
        animate={{ width: codeFiles.length > 0 ? '340px' : '100%' }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={getGlassStyle(themeSettings.glassIntensity)} 
        className={`flex flex-col rounded-2xl overflow-hidden shadow-2xl border h-full ${
          themeSettings.darkMode ? 'border-white/10' : 'border-gray-200/50'
        }`}
      >
        {/* Header */}
        <div className={`px-4 py-3 flex items-center justify-between border-b ${
          themeSettings.darkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-200 bg-gray-50/80'
        }`}>
          <h2 className={`text-sm font-semibold flex items-center gap-2 ${
            themeSettings.darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            <Code className="h-4 w-4 text-purple-500" />
            Build
          </h2>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 min-h-0">
          <div className="space-y-3">
            {messages.length === 0 && (
              <div className="flex h-full min-h-[400px] flex-col items-center justify-center text-center px-4">
                <motion.div
                  animate={{ 
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <FileCode size={48} className={`mb-3 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-500'}`} />
                </motion.div>
                <h3 className={`text-base font-semibold mb-1 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Build with AI
                </h3>
                <p className={`text-xs max-w-xs leading-relaxed ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Describe what you want to build and I'll generate production-ready code
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ 
                  duration: 0.3,
                  delay: index * 0.05
                }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                  className={`max-w-[90%] rounded-xl px-3 py-2 text-xs shadow-lg ${
                    message.role === 'user'
                      ? `bg-gradient-to-br ${theme.orbGradient} text-white`
                      : themeSettings.darkMode 
                        ? 'bg-white/5 text-white border border-white/10' 
                        : 'bg-gray-100 text-gray-800 border border-gray-200'
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                </motion.div>
              </motion.div>
            ))}

            {isLoading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl ${
                  themeSettings.darkMode 
                    ? 'bg-purple-500/10 border border-purple-500/20' 
                    : 'bg-purple-50 border border-purple-200'
                }`}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
                </motion.div>
                <TextShimmer 
                  className={`text-xs ${
                    themeSettings.darkMode 
                      ? '[--base-color:theme(colors.purple.400)] [--base-gradient-color:theme(colors.purple.200)]' 
                      : '[--base-color:theme(colors.purple.600)] [--base-gradient-color:theme(colors.purple.800)]'
                  }`}
                  duration={1.5}
                >
                  Generating code...
                </TextShimmer>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className={`border-t p-3 ${
          themeSettings.darkMode ? 'border-gray-700 bg-gray-900/30' : 'border-gray-200 bg-gray-50/50'
        }`}>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Describe what to build..."
              className={`flex-1 px-3 py-2 rounded-lg text-xs border transition-all ${
                themeSettings.darkMode
                  ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500'
                  : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500'
              } focus:outline-none focus:ring-1 focus:ring-purple-500/50`}
            />
            <motion.button
              onClick={handleSend}
              disabled={isLoading || !inputValue.trim()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-3 py-2 rounded-lg transition-all ${
                isLoading || !inputValue.trim()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              }`}
            >
              <Send className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Right: Code/Preview Panel */}
      <AnimatePresence>
        {codeFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20, width: 0 }}
            animate={{ opacity: 1, x: 0, width: 'auto' }}
            exit={{ opacity: 0, x: 20, width: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={getGlassStyle(themeSettings.glassIntensity)}
            className={`flex-1 flex flex-col rounded-2xl overflow-hidden shadow-2xl border h-full ${
              themeSettings.darkMode ? 'border-white/10' : 'border-gray-200/50'
            }`}
          >
            {/* Top Bar - Preview Toggle & File Tabs */}
            <div className={`px-4 py-3 flex items-center justify-between border-b flex-wrap gap-2 ${
              themeSettings.darkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-200 bg-gray-50/80'
            }`}>
              <div className="flex items-center gap-2">
                <motion.button
                  onClick={() => setViewMode('preview')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    viewMode === 'preview'
                      ? themeSettings.darkMode 
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' 
                        : 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : themeSettings.darkMode 
                        ? 'text-gray-400 hover:bg-gray-800 hover:text-white' 
                        : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </motion.button>
                <motion.button
                  onClick={() => setViewMode('code')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    viewMode === 'code'
                      ? themeSettings.darkMode 
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' 
                        : 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : themeSettings.darkMode 
                        ? 'text-gray-400 hover:bg-gray-800 hover:text-white' 
                        : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Code className="h-3 w-3" />
                  Code
                </motion.button>
              </div>
            </div>

            {/* Code View */}
            {viewMode === 'code' && (
              <div className={`flex flex-col flex-1 overflow-hidden ${
                themeSettings.darkMode ? 'bg-gray-950' : 'bg-gray-50'
              }`}>
                <div className={`flex items-center gap-1 px-2 py-2 border-b overflow-x-auto ${
                  themeSettings.darkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'
                }`}>
                  {openTabs.map((fileIndex) => (
                    <motion.button
                      key={fileIndex}
                      onClick={() => handleTabClick(fileIndex)}
                      className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                        activeTab === fileIndex
                          ? themeSettings.darkMode 
                            ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30' 
                            : 'bg-purple-50 text-purple-700 border border-purple-200'
                          : themeSettings.darkMode 
                            ? 'text-gray-400 hover:bg-gray-800 hover:text-white' 
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <FileCode className="h-3 w-3 flex-shrink-0" />
                      <span className="font-mono">{codeFiles[fileIndex]?.name}</span>
                      <motion.button
                        onClick={(e) => closeTab(fileIndex, e)}
                        className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                          themeSettings.darkMode ? 'hover:bg-red-500/20' : 'hover:bg-red-100'
                        } rounded p-0.5`}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <X className="h-2.5 w-2.5" />
                      </motion.button>
                    </motion.button>
                  ))}
                </div>

                <div className="flex flex-1 overflow-hidden min-h-0">
                  <motion.div
                    initial={{ width: 200 }}
                    className={`w-52 border-r overflow-y-auto ${
                      themeSettings.darkMode ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="p-3 space-y-1">
                      <div className={`text-xs font-semibold mb-2 px-2 ${
                        themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        FILES
                      </div>
                      {codeFiles.map((file, index) => (
                        <motion.button
                          key={index}
                          onClick={() => {
                            setActiveFileIndex(index)
                            setActiveTab(index)
                            if (!openTabs.includes(index)) {
                              setOpenTabs([...openTabs, index])
                            }
                          }}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left transition-all ${
                            activeFileIndex === index
                              ? themeSettings.darkMode 
                                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                                : 'bg-purple-500 text-white shadow-lg shadow-purple-500/20'
                              : themeSettings.darkMode
                                ? 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                : 'text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                          }`}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <FileCode className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="font-mono truncate flex-1">{file.name}</span>
                          <ChevronRight className={`h-3 w-3 flex-shrink-0 transition-opacity ${
                            activeFileIndex === index ? 'opacity-100' : 'opacity-0'
                          }`} />
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>

                  <div className="flex-1 overflow-auto min-h-0">
                    {codeFiles[activeFileIndex] && (
                      <SyntaxHighlighter
                        language={codeFiles[activeFileIndex].language || 'typescript'}
                        style={oneDark}
                        customStyle={{
                          margin: 0,
                          height: '100%',
                          fontSize: '13px',
                          borderRadius: 0,
                          background: themeSettings.darkMode ? '#0a0a0a' : '#ffffff',
                        }}
                        showLineNumbers
                      >
                        {typedCode || codeFiles[activeFileIndex].content}
                      </SyntaxHighlighter>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Preview View */}
            {viewMode === 'preview' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className={`flex-1 ${themeSettings.darkMode ? 'bg-gray-900' : 'bg-white'}`}>
                  <iframe
                    ref={previewFrameRef}
                    className="w-full h-full border-0"
                    sandbox="allow-scripts allow-same-origin"
                    title="Live Preview"
                  />
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
