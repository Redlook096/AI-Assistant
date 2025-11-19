import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, Search, Plus, X, Loader2, Sparkles, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { useOrb } from '../contexts/OrbContext'
import type { Message, ThemeColor } from '../types'

type BrowserTab = {
  id: string
  url: string
  title: string
  isLoading: boolean
}

type BrowserInterfaceProps = {
  theme: ThemeColor
}

export function BrowserInterface({ theme }: BrowserInterfaceProps) {
  const { themeSettings, getGlassStyle } = useOrb()
  const [tabs, setTabs] = useState<BrowserTab[]>([
    { id: '1', url: 'https://perplexity.ai', title: 'AI-Powered Search', isLoading: false }
  ])
  const [activeTabId, setActiveTabId] = useState('1')
  const [urlInput, setUrlInput] = useState('')
  const [aiMessages, setAiMessages] = useState<Message[]>([])
  const [aiInput, setAiInput] = useState('')
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [showAiPanel, setShowAiPanel] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const activeTab = tabs.find(t => t.id === activeTabId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [aiMessages])

  useEffect(() => {
    if (activeTab) {
      setUrlInput(activeTab.url)
    }
  }, [activeTabId, activeTab])

  const createNewTab = () => {
    const newTab: BrowserTab = {
      id: Date.now().toString(),
      url: '',
      title: 'New Tab',
      isLoading: false
    }
    setTabs(prev => [...prev, newTab])
    setActiveTabId(newTab.id)
    setUrlInput('')
  }

  const closeTab = (tabId: string) => {
    setTabs(prev => {
      if (prev.length === 1) return prev
      const newTabs = prev.filter(t => t.id !== tabId)
      if (activeTabId === tabId && newTabs.length > 0) {
        setActiveTabId(newTabs[0].id)
      }
      return newTabs
    })
  }

  const navigateToUrl = (url: string) => {
    if (!url) return
    
    let finalUrl = url
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      if (url.includes('.')) {
        finalUrl = `https://${url}`
      } else {
        finalUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}`
      }
    }

    setTabs(prev => prev.map(t => 
      t.id === activeTabId 
        ? { ...t, url: finalUrl, title: new URL(finalUrl).hostname, isLoading: true }
        : t
    ))
    setUrlInput(finalUrl)
    
    setTimeout(() => {
      setTabs(prev => prev.map(t => 
        t.id === activeTabId ? { ...t, isLoading: false } : t
      ))
    }, 1000)
  }

  const handleAiSubmit = async () => {
    if (!aiInput.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: aiInput,
      timestamp: new Date()
    }

    setAiMessages([...aiMessages, userMessage])
    setAiInput('')
    setIsAiLoading(true)

    try {
      const response = await fetch('http://localhost:3001/api/browser-search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: aiInput,
          url: activeTab?.url || undefined
        }),
      })

      const data = await response.json()
      
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.answer || data.summary || 'Sorry, I couldn\'t process that request.',
        timestamp: new Date()
      }
      
      setAiMessages(prev => [...prev, aiResponse])
    } catch (error) {
      console.error('Browser search error:', error)
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        timestamp: new Date()
      }
      setAiMessages(prev => [...prev, errorResponse])
    } finally {
      setIsAiLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 / themeSettings.animationSpeed }}
      className="flex h-full flex-col gap-3 p-4 pb-32"
    >
      <div style={getGlassStyle(themeSettings.glassIntensity)} className="flex w-full flex-col rounded-2xl overflow-hidden shadow-xl hover-lift">
        <div className={`border-b px-4 py-3 ${themeSettings.darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-base font-light flex items-center gap-2 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
              <Globe className="h-4 w-4" />
              AI-Powered Browser
            </h2>
            <motion.button
              onClick={() => setShowAiPanel(!showAiPanel)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
                showAiPanel 
                  ? `bg-gradient-to-br ${theme.orbGradient} text-white` 
                  : themeSettings.darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Sparkles className="h-3 w-3" />
              AI Assistant
            </motion.button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300">
            {tabs.map((tab, index) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs whitespace-nowrap transition-all ${
                  activeTabId === tab.id
                    ? themeSettings.darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'
                    : themeSettings.darkMode ? 'bg-gray-700 text-gray-400 hover:bg-gray-600' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -2 }}
              >
                {tab.isLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Globe className="h-3 w-3" />
                )}
                <span className="max-w-[120px] truncate font-mono">{tab.title}</span>
                {tabs.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      closeTab(tab.id)
                    }}
                    className="ml-1 hover:bg-white/20 rounded p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </motion.button>
            ))}
            <motion.button
              onClick={createNewTab}
              className={`flex items-center justify-center p-2 rounded-lg ${
                themeSettings.darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
              }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Plus className="h-3 w-3" />
            </motion.button>
          </div>
        </div>

        <div className={`flex items-center gap-2 px-4 py-3 border-b ${themeSettings.darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex gap-1">
            <motion.button
              className={`p-2 rounded-lg ${themeSettings.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft className="h-4 w-4" />
            </motion.button>
            <motion.button
              className={`p-2 rounded-lg ${themeSettings.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronRight className="h-4 w-4" />
            </motion.button>
            <motion.button
              onClick={() => activeTab && navigateToUrl(activeTab.url)}
              className={`p-2 rounded-lg ${themeSettings.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
            >
              <RefreshCw className="h-4 w-4" />
            </motion.button>
          </div>

          <div className="flex-1 flex items-center gap-2">
            <div className={`flex-1 flex items-center gap-2 px-4 py-2 rounded-xl ${
              themeSettings.darkMode ? 'bg-gray-700' : 'bg-gray-100'
            }`}>
              <Search className="h-4 w-4 text-gray-500" />
              <input
                type="text"
                value={urlInput || activeTab?.url || ''}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && navigateToUrl(urlInput)}
                placeholder="Search or enter URL..."
                className={`flex-1 bg-transparent text-xs outline-none ${
                  themeSettings.darkMode ? 'text-white placeholder-gray-400' : 'text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col">
            {activeTab?.url ? (
              <div className="w-full h-full relative">
                {activeTab.isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                    <div className="text-center">
                      <Loader2 className={`h-12 w-12 mx-auto mb-4 animate-spin ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-500'}`} />
                      <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Loading {activeTab.title}...
                      </p>
                    </div>
                  </div>
                ) : (
                  <iframe
                    src={activeTab.url}
                    className="w-full h-full border-0"
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                    title={activeTab.title}
                  />
                )}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8">
                <div className="text-center max-w-md">
                  <div style={getGlassStyle(themeSettings.glassIntensity)} className="rounded-2xl p-8 hover-lift">
                    <Search className={`h-16 w-16 mx-auto mb-4 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-500'}`} />
                    <h3 className={`text-xl font-light mb-3 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                      Start browsing with AI
                    </h3>
                    <p className={`text-sm mb-4 ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Enter a URL or search query above to browse the web with AI assistance.
                    </p>
                    <div className={`text-xs text-left space-y-2 ${themeSettings.darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      <div className="flex items-start gap-2">
                        <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0 text-purple-500" />
                        <span>Browse any website with AI-powered assistance</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0 text-purple-500" />
                        <span>Ask questions about page content</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0 text-purple-500" />
                        <span>Get instant summaries and insights</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <AnimatePresence>
            {showAiPanel && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 350, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={`border-l flex flex-col ${
                  themeSettings.darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="p-4 border-b border-gray-700">
                  <h3 className={`text-sm font-semibold flex items-center gap-2 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    <Sparkles className="h-4 w-4" />
                    AI Assistant
                  </h3>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {aiMessages.length === 0 ? (
                    <div className="text-center py-8">
                      <Sparkles className={`h-12 w-12 mx-auto mb-3 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-500'}`} />
                      <p className={`text-xs ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Ask me anything about<br />the page you're viewing
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {aiMessages.map((msg) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            style={msg.role !== 'user' ? getGlassStyle(themeSettings.glassIntensity) : undefined}
                            className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                              msg.role === 'user'
                                ? `bg-gradient-to-br ${theme.orbGradient} text-white`
                                : themeSettings.darkMode ? 'text-white' : 'text-gray-800'
                            }`}
                          >
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          </div>
                        </motion.div>
                      ))}
                      {isAiLoading && (
                        <div className={`flex items-center gap-2 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span className="text-xs">AI is thinking...</span>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>

                <div className={`p-3 border-t ${themeSettings.darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAiSubmit()}
                      placeholder="Ask AI..."
                      className={`flex-1 px-3 py-2 rounded-lg text-xs outline-none ${
                        themeSettings.darkMode 
                          ? 'bg-gray-700 text-white placeholder-gray-400' 
                          : 'bg-white text-gray-900 placeholder-gray-500 border border-gray-200'
                      }`}
                    />
                    <motion.button
                      onClick={handleAiSubmit}
                      disabled={!aiInput.trim()}
                      className={`p-2 rounded-lg ${
                        aiInput.trim()
                          ? `bg-gradient-to-br ${theme.orbGradient} text-white`
                          : themeSettings.darkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-200 text-gray-400'
                      }`}
                      whileHover={aiInput.trim() ? { scale: 1.1 } : {}}
                      whileTap={aiInput.trim() ? { scale: 0.9 } : {}}
                    >
                      <Sparkles className="h-4 w-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}
