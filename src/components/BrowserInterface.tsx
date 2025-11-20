import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, Search, Plus, X, Loader2, Sparkles, ChevronLeft, ChevronRight, RefreshCw, History, Settings } from 'lucide-react'
import { useOrb } from '../contexts/OrbContext'
import type { Message, ThemeColor } from '../types'

type BrowserTab = {
  id: string
  url: string
  title: string
  isLoading: boolean
}

type HistoryEntry = {
  id: string
  url: string
  title: string
  timestamp: Date
}

type BrowserSettings = {
  defaultSearchEngine: 'google' | 'bing' | 'duckduckgo'
  homepage: string
  showHistory: boolean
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
  const [showHistoryPanel, setShowHistoryPanel] = useState(false)
  const [showSettingsPanel, setShowSettingsPanel] = useState(false)
  const [browserHistory, setBrowserHistory] = useState<HistoryEntry[]>([])
  const [browserSettings, setBrowserSettings] = useState<BrowserSettings>({
    defaultSearchEngine: 'google',
    homepage: 'https://perplexity.ai',
    showHistory: true
  })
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
        const searchEngineUrls = {
          google: `https://www.google.com/search?q=${encodeURIComponent(url)}`,
          bing: `https://www.bing.com/search?q=${encodeURIComponent(url)}`,
          duckduckgo: `https://duckduckgo.com/?q=${encodeURIComponent(url)}`
        }
        finalUrl = searchEngineUrls[browserSettings.defaultSearchEngine]
      }
    }

    const pageTitle = url.includes('.') ? new URL(finalUrl).hostname : url

    setTabs(prev => prev.map(t => 
      t.id === activeTabId 
        ? { ...t, url: finalUrl, title: pageTitle, isLoading: true }
        : t
    ))
    setUrlInput(finalUrl)
    
    if (browserSettings.showHistory) {
      const historyEntry: HistoryEntry = {
        id: Date.now().toString(),
        url: finalUrl,
        title: pageTitle,
        timestamp: new Date()
      }
      setBrowserHistory(prev => [historyEntry, ...prev].slice(0, 50))
    }
    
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-full flex-col gap-4 p-6 pb-32"
    >
      <div 
        style={getGlassStyle(themeSettings.glassIntensity)} 
        className={`flex w-full flex-col rounded-3xl overflow-hidden shadow-2xl border ${
          themeSettings.darkMode ? 'border-gray-700/50' : 'border-gray-200/50'
        }`}
      >
        {/* iOS-style Tabs Bar */}
        <div className={`px-3 py-2.5 ${themeSettings.darkMode ? 'bg-gray-900/60 backdrop-blur-2xl' : 'bg-white/60 backdrop-blur-2xl'}`}>
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300">
            {tabs.map((tab, index) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`group relative flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-medium whitespace-nowrap transition-all min-w-[150px] max-w-[220px] ${
                  activeTabId === tab.id
                    ? themeSettings.darkMode 
                      ? 'bg-gray-800/90 text-white shadow-lg border border-indigo-500/50' 
                      : 'bg-white/90 text-gray-900 shadow-lg border border-indigo-400/50'
                    : themeSettings.darkMode 
                      ? 'bg-gray-800/40 text-gray-400 hover:bg-gray-800/70 hover:text-gray-200' 
                      : 'bg-gray-100/40 text-gray-600 hover:bg-white/70 hover:text-gray-900'
                }`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.04, type: 'spring', stiffness: 400, damping: 28 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {tab.isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin flex-shrink-0" />
                ) : (
                  <Globe className="h-3.5 w-3.5 flex-shrink-0" />
                )}
                <span className="flex-1 truncate">{tab.title}</span>
                {tabs.length > 1 && (
                  <motion.div
                    onClick={(e) => {
                      e.stopPropagation()
                      closeTab(tab.id)
                    }}
                    className={`ml-1 rounded-full p-1 transition-all cursor-pointer ${
                      themeSettings.darkMode 
                        ? 'hover:bg-red-500/30 hover:text-red-400' 
                        : 'hover:bg-red-50 hover:text-red-600'
                    } opacity-0 group-hover:opacity-100`}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.85 }}
                  >
                    <X className="h-3 w-3" />
                  </motion.div>
                )}
              </motion.button>
            ))}
            <motion.button
              onClick={createNewTab}
              className={`flex items-center justify-center p-2.5 rounded-2xl transition-all ${
                themeSettings.darkMode 
                  ? 'bg-gray-800/60 hover:bg-gray-700/80 text-gray-400 hover:text-white shadow-lg' 
                  : 'bg-white/60 hover:bg-white/90 text-gray-500 hover:text-gray-900 shadow-lg'
              }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="New Tab"
            >
              <Plus className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        {/* iOS-style Navigation Bar */}
        <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${
          themeSettings.darkMode 
            ? 'border-gray-700/50 bg-gray-900/40 backdrop-blur-xl' 
            : 'border-gray-200/50 bg-white/40 backdrop-blur-xl'
        }`}>
          {/* Left: Navigation Controls */}
          <div className="flex gap-1.5">
            <motion.button
              className={`p-2.5 rounded-xl transition-all ${
                themeSettings.darkMode 
                  ? 'hover:bg-gray-700/80 text-gray-400 hover:text-white' 
                  : 'hover:bg-gray-100/80 text-gray-500 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              title="Back"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
            </motion.button>
            <motion.button
              className={`p-2.5 rounded-xl transition-all ${
                themeSettings.darkMode 
                  ? 'hover:bg-gray-700/80 text-gray-400 hover:text-white' 
                  : 'hover:bg-gray-100/80 text-gray-500 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              title="Forward"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
            </motion.button>
            <motion.button
              onClick={() => activeTab && navigateToUrl(activeTab.url)}
              className={`p-2.5 rounded-xl transition-all ${
                themeSettings.darkMode 
                  ? 'hover:bg-gray-700/80 text-gray-400 hover:text-white' 
                  : 'hover:bg-gray-100/80 text-gray-500 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.08, rotate: 90 }}
              whileTap={{ scale: 0.92 }}
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={2.5} />
            </motion.button>
          </div>

          {/* Center: iOS-style Search Bar */}
          <div className="flex-1 flex items-center gap-2">
            <div className={`flex-1 flex items-center gap-3 px-4 py-2.5 rounded-2xl transition-all ${
              themeSettings.darkMode 
                ? 'bg-gray-800/60 hover:bg-gray-800/80 border border-gray-700/50' 
                : 'bg-gray-100/60 hover:bg-gray-100/90 border border-gray-200/50'
            }`}>
              <Search className={`h-4 w-4 ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-400'}`} strokeWidth={2.5} />
              <input
                type="text"
                value={urlInput || activeTab?.url || ''}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && navigateToUrl(urlInput)}
                placeholder="Search or enter website name..."
                className={`flex-1 bg-transparent text-sm outline-none ${
                  themeSettings.darkMode 
                    ? 'text-white placeholder-gray-500' 
                    : 'text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>

          {/* Right: Utility Controls */}
          <div className="flex gap-1.5">
            <motion.button
              onClick={() => {
                setShowHistoryPanel(!showHistoryPanel)
                if (!showHistoryPanel) {
                  setShowAiPanel(false)
                  setShowSettingsPanel(false)
                }
              }}
              className={`p-2.5 rounded-xl transition-all ${
                showHistoryPanel 
                  ? `bg-gradient-to-br ${theme.orbGradient} text-white shadow-lg` 
                  : themeSettings.darkMode 
                    ? 'hover:bg-gray-700/80 text-gray-400 hover:text-white' 
                    : 'hover:bg-gray-100/80 text-gray-500 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              title="History"
            >
              <History className="h-4 w-4" strokeWidth={2.5} />
            </motion.button>
            <motion.button
              onClick={() => {
                setShowSettingsPanel(!showSettingsPanel)
                if (!showSettingsPanel) {
                  setShowAiPanel(false)
                  setShowHistoryPanel(false)
                }
              }}
              className={`p-2.5 rounded-xl transition-all ${
                showSettingsPanel 
                  ? `bg-gradient-to-br ${theme.orbGradient} text-white shadow-lg` 
                  : themeSettings.darkMode 
                    ? 'hover:bg-gray-700/80 text-gray-400 hover:text-white' 
                    : 'hover:bg-gray-100/80 text-gray-500 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              title="Settings"
            >
              <Settings className="h-4 w-4" strokeWidth={2.5} />
            </motion.button>
            <motion.button
              onClick={() => {
                setShowAiPanel(!showAiPanel)
                if (!showAiPanel) {
                  setShowHistoryPanel(false)
                  setShowSettingsPanel(false)
                }
              }}
              className={`p-2.5 rounded-xl transition-all ${
                showAiPanel 
                  ? `bg-gradient-to-br ${theme.orbGradient} text-white shadow-lg` 
                  : themeSettings.darkMode 
                    ? 'hover:bg-gray-700/80 text-gray-400 hover:text-white' 
                    : 'hover:bg-gray-100/80 text-gray-500 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              title="AI Assistant"
            >
              <Sparkles className="h-4 w-4" strokeWidth={2.5} />
            </motion.button>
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
            {showHistoryPanel && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 300, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={`border-l flex flex-col ${
                  themeSettings.darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className={`p-4 border-b ${themeSettings.darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <h3 className={`text-sm font-semibold flex items-center gap-2 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    <History className="h-4 w-4" />
                    Browsing History
                  </h3>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {browserHistory.length === 0 ? (
                    <div className="text-center py-8">
                      <History className={`h-12 w-12 mx-auto mb-3 ${themeSettings.darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
                      <p className={`text-xs ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        No browsing history yet
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {browserHistory.map((entry) => (
                        <motion.button
                          key={entry.id}
                          onClick={() => navigateToUrl(entry.url)}
                          className={`w-full text-left p-3 rounded-lg transition-all ${
                            themeSettings.darkMode 
                              ? 'bg-gray-700/50 hover:bg-gray-700 border border-gray-600/50' 
                              : 'bg-white hover:bg-gray-50 border border-gray-200'
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-start gap-2">
                            <Globe className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                              themeSettings.darkMode ? 'text-indigo-400' : 'text-indigo-600'
                            }`} />
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-medium truncate ${
                                themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                              }`}>
                                {entry.title}
                              </p>
                              <p className={`text-xs truncate mt-1 ${
                                themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                {entry.url}
                              </p>
                              <p className={`text-xs mt-1 ${
                                themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'
                              }`}>
                                {new Date(entry.timestamp).toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {showSettingsPanel && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 350, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={`border-l flex flex-col ${
                  themeSettings.darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className={`p-4 border-b ${themeSettings.darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <h3 className={`text-sm font-semibold flex items-center gap-2 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    <Settings className="h-4 w-4" />
                    Browser Settings
                  </h3>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      Default Search Engine
                    </label>
                    <select
                      value={browserSettings.defaultSearchEngine}
                      onChange={(e) => setBrowserSettings({
                        ...browserSettings,
                        defaultSearchEngine: e.target.value as 'google' | 'bing' | 'duckduckgo'
                      })}
                      className={`w-full px-3 py-2 rounded-lg text-sm ${
                        themeSettings.darkMode 
                          ? 'bg-gray-700 text-white border-gray-600' 
                          : 'bg-white text-gray-900 border-gray-300'
                      } border outline-none focus:ring-2 focus:ring-indigo-500`}
                    >
                      <option value="google">Google</option>
                      <option value="bing">Bing</option>
                      <option value="duckduckgo">DuckDuckGo</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      Homepage
                    </label>
                    <input
                      type="text"
                      value={browserSettings.homepage}
                      onChange={(e) => setBrowserSettings({
                        ...browserSettings,
                        homepage: e.target.value
                      })}
                      placeholder="https://example.com"
                      className={`w-full px-3 py-2 rounded-lg text-sm ${
                        themeSettings.darkMode 
                          ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600' 
                          : 'bg-white text-gray-900 placeholder-gray-500 border-gray-300'
                      } border outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className={`text-sm font-medium ${
                      themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      Save Browsing History
                    </label>
                    <button
                      onClick={() => setBrowserSettings({
                        ...browserSettings,
                        showHistory: !browserSettings.showHistory
                      })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        browserSettings.showHistory
                          ? 'bg-indigo-600'
                          : themeSettings.darkMode ? 'bg-gray-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          browserSettings.showHistory ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className={`p-3 rounded-lg ${
                    themeSettings.darkMode ? 'bg-gray-700/50' : 'bg-gray-100'
                  }`}>
                    <p className={`text-xs ${themeSettings.darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      <strong>Tip:</strong> Use the dinosaur game icon to play offline when you're not connected!
                    </p>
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
