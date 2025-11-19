import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Code, Eye, Loader2, FileCode, Folder, FolderOpen, ChevronRight } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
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
  const [activeTab, setActiveTab] = useState<string>('code')
  const [activeFileIndex, setActiveFileIndex] = useState(0)
  const [openFileTabs, setOpenFileTabs] = useState<number[]>([])
  const [showFileBrowser, setShowFileBrowser] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const previewFrameRef = useRef<HTMLIFrameElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])
  
  useEffect(() => {
    if (codeFiles.length > 0 && !openFileTabs.includes(codeFiles.length - 1)) {
      setOpenFileTabs(prev => [...prev, codeFiles.length - 1])
      setActiveFileIndex(codeFiles.length - 1)
      setActiveTab('code')
    }
  }, [codeFiles.length])
  
  useEffect(() => {
    if (activeTab === 'preview' && codeFiles.length > 0 && previewFrameRef.current) {
      renderPreview()
    }
  }, [activeTab, codeFiles, activeFileIndex])
  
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
            <div style="padding: 20px;">
              <h3>CSS Preview</h3>
              <p>CSS styles loaded. Add HTML to see the styling in action.</p>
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
  
  const handleFileTabClick = (index: number) => {
    setActiveFileIndex(index)
  }
  
  const handleCloseFileTab = (index: number) => {
    const newTabs = openFileTabs.filter(i => i !== index)
    setOpenFileTabs(newTabs)
    if (activeFileIndex === index && newTabs.length > 0) {
      setActiveFileIndex(newTabs[newTabs.length - 1])
    }
  }
  
  const handleFileSelect = (index: number) => {
    if (!openFileTabs.includes(index)) {
      setOpenFileTabs(prev => [...prev, index])
    }
    setActiveFileIndex(index)
    setActiveTab('code')
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3 / themeSettings.animationSpeed }}
        className="flex h-full flex-col gap-3 p-4 pb-32 lg:flex-row lg:p-4 lg:pb-32"
      >
        <div style={getGlassStyle(themeSettings.glassIntensity)} className="flex w-full flex-col rounded-2xl overflow-hidden shadow-xl hover-lift lg:w-1/2">
          <div className={`border-b px-4 py-3 ${themeSettings.darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
            <h2 className={`text-base font-light flex items-center gap-2 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
              <Code className="h-4 w-4" />
              Vibe Coder
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {messages.length === 0 && (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
                  <FileCode size={48} className={`mb-4 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-500'}`} />
                  <h3 className={`text-xl font-light ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    What would you like to build?
                  </h3>
                  <p className={`mt-2 text-xs max-w-md ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Describe your app, component, or feature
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

      <div style={getGlassStyle(themeSettings.glassIntensity)} className="flex w-full flex-col rounded-2xl overflow-hidden shadow-xl hover-lift lg:w-1/2">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex h-full flex-col">
          <div className="flex flex-col border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between px-4 py-2">
              <TabsList style={getGlassStyle(themeSettings.glassIntensity)} className="border border-gray-200 p-0.5">
                <TabsTrigger value="code" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-gray-700 data-[state=active]:bg-gray-100">
                  <Code className="h-3 w-3" />
                  Code
                </TabsTrigger>
                <TabsTrigger value="preview" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-gray-700 data-[state=active]:bg-gray-100">
                  <Eye className="h-3 w-3" />
                  Preview
                </TabsTrigger>
              </TabsList>
              
              {/* File browser toggle */}
              {codeFiles.length > 0 && activeTab === 'code' && (
                <motion.button
                  onClick={() => setShowFileBrowser(!showFileBrowser)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-700 hover:bg-gray-100 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {showFileBrowser ? <FolderOpen className="h-3 w-3" /> : <Folder className="h-3 w-3" />}
                  {showFileBrowser ? 'Hide' : 'Show'} Files
                </motion.button>
              )}
            </div>
            
            {/* IDE-like file tabs */}
            {codeFiles.length > 0 && activeTab === 'code' && (
              <div className="flex overflow-x-auto px-2 pb-1 gap-1 scrollbar-thin scrollbar-thumb-gray-300">
                {openFileTabs.map((fileIdx) => (
                  <motion.button
                    key={fileIdx}
                    onClick={() => handleFileTabClick(fileIdx)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs whitespace-nowrap transition-colors ${
                      activeFileIndex === fileIdx
                        ? 'bg-gray-800 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    whileHover={{ y: -2 }}
                  >
                    <FileCode className="h-3 w-3" />
                    <span className="font-mono">{codeFiles[fileIdx]?.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCloseFileTab(fileIdx)
                      }}
                      className="ml-1 hover:bg-white/20 rounded p-0.5"
                    >
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          <TabsContent value="preview" className="flex-1 overflow-hidden m-0 p-0">
            <AnimatePresence mode="wait">
              <motion.div
                key="preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="h-full w-full"
              >
                {codeFiles.length > 0 ? (
                  <iframe
                    ref={previewFrameRef}
                    className="w-full h-full border-0"
                    sandbox="allow-scripts allow-same-origin"
                    title="Live Preview"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                    <div className="text-center">
                      <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-sm text-gray-500">No preview yet. Start coding!</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="code" className="flex-1 flex overflow-hidden m-0 p-0">
            {codeFiles.length > 0 ? (
              <>
                {/* File Browser Sidebar */}
                <AnimatePresence>
                  {showFileBrowser && (
                    <motion.div
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 200, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      className="bg-gray-900 border-r border-gray-800 overflow-y-auto"
                    >
                      <div className="p-3">
                        <div className="flex items-center gap-2 mb-3 px-2">
                          <Folder className="h-4 w-4 text-gray-400" />
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Files</span>
                        </div>
                        <div className="space-y-1">
                          {codeFiles.map((file, index) => (
                            <motion.button
                              key={index}
                              onClick={() => handleFileSelect(index)}
                              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left transition-all ${
                                activeFileIndex === index
                                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                              }`}
                              whileHover={{ x: 4 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <FileCode className="h-3.5 w-3.5 flex-shrink-0" />
                              <span className="font-mono truncate">{file.name}</span>
                              <ChevronRight className={`h-3 w-3 ml-auto flex-shrink-0 ${activeFileIndex === index ? 'opacity-100' : 'opacity-0'}`} />
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {/* Code Editor */}
                <div className="flex-1 overflow-auto">
                  <SyntaxHighlighter
                    language={codeFiles[activeFileIndex]?.language || 'typescript'}
                    style={oneDark}
                    customStyle={{
                      margin: 0,
                      height: '100%',
                      fontSize: '12px',
                      borderRadius: 0,
                    }}
                    showLineNumbers
                  >
                    {codeFiles[activeFileIndex]?.content || ''}
                  </SyntaxHighlighter>
                </div>
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-500 bg-gray-900">
                <div className="text-center">
                  <FileCode className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-sm text-gray-400">No code yet. Describe what you want to build!</p>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      </motion.div>
    </>
  )
}
