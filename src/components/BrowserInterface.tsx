import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, Search, X, Loader2, Sparkles, ChevronLeft, ChevronRight, RefreshCw, History, Settings } from 'lucide-react'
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

export function BrowserInterface({ theme: _theme }: BrowserInterfaceProps) {
  const { themeSettings } = useOrb()
  const [tabs, setTabs] = useState<BrowserTab[]>([
    { id: '1', url: '', title: 'New Tab', isLoading: false }
  ])
  const [activeTabId, _setActiveTabId] = useState('1')
  const [urlInput, setUrlInput] = useState('')
  const [aiMessages, setAiMessages] = useState<Message[]>([])
  const [aiInput, setAiInput] = useState('')
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [showAiPanel, setShowAiPanel] = useState(false)
  const [showHistoryPanel, setShowHistoryPanel] = useState(false)
  const [showSettingsPanel, setShowSettingsPanel] = useState(false)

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

  const navigateToUrl = (url: string) => {
    if (!url) return
    
    let finalUrl = url
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      if (url.includes('.')) {
        finalUrl = `https://${url}`
      } else {
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}`
        finalUrl = searchUrl
      }
    }

    const pageTitle = url.includes('.') ? new URL(finalUrl).hostname : url

    setTabs(prev => prev.map(t => 
      t.id === activeTabId 
        ? { ...t, url: finalUrl, title: pageTitle, isLoading: true }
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
      const response = await fetch('/api/browser-search', {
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
      className="flex h-full flex-col p-0 overflow-hidden bg-transparent"
    >
      {/* Browser Chrome - Arc Style */}
      <div className={`flex items-center gap-3 px-4 py-2 border-b shrink-0 transition-colors ${
        themeSettings.darkMode 
          ? 'border-white/5 bg-[#1c1c1e]/80 backdrop-blur-xl' 
          : 'border-black/5 bg-white/80 backdrop-blur-xl'
      }`}>
        {/* Navigation */}
        <div className="flex gap-1">
          <button
            className={`p-1.5 rounded-md transition-all ${
              themeSettings.darkMode ? 'hover:bg-white/10 text-gray-400 hover:text-white' : 'hover:bg-black/5 text-gray-500 hover:text-black'
            }`}
            title="Back"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            className={`p-1.5 rounded-md transition-all ${
              themeSettings.darkMode ? 'hover:bg-white/10 text-gray-400 hover:text-white' : 'hover:bg-black/5 text-gray-500 hover:text-black'
            }`}
            title="Forward"
          >
            <ChevronRight size={14} />
          </button>
          <button
            onClick={() => activeTab && navigateToUrl(activeTab.url)}
            className={`p-1.5 rounded-md transition-all ${
              themeSettings.darkMode ? 'hover:bg-white/10 text-gray-400 hover:text-white' : 'hover:bg-black/5 text-gray-500 hover:text-black'
            }`}
            title="Reload"
          >
            <RefreshCw size={12} />
          </button>
        </div>

        {/* URL Bar */}
        <div className={`flex-1 flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all shadow-sm border ${
          themeSettings.darkMode 
            ? 'bg-[#2c2c2e] border-white/5 hover:border-white/10 focus-within:border-indigo-500/50' 
            : 'bg-white border-black/5 hover:border-black/10 focus-within:border-indigo-500/50'
        }`}>
          <div className="p-0.5 bg-indigo-500 rounded-md">
             <Globe size={10} className="text-white" />
          </div>
          <input
            type="text"
            value={urlInput || activeTab?.url || ''}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && navigateToUrl(urlInput)}
            placeholder="Search or enter website..."
            className={`flex-1 bg-transparent text-xs outline-none font-medium ${
              themeSettings.darkMode ? 'text-white placeholder-white/20' : 'text-black placeholder-black/20'
            }`}
          />
        </div>

        {/* Right Actions */}
        <div className="flex gap-1">
           <button
            onClick={() => setShowAiPanel(!showAiPanel)}
            className={`p-1.5 rounded-md transition-all ${
              showAiPanel
                ? 'bg-indigo-500 text-white shadow-sm'
                : themeSettings.darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-black/5 text-gray-500'
            }`}
          >
            <Sparkles size={14} />
          </button>
          <button
            onClick={() => setShowHistoryPanel(!showHistoryPanel)}
            className={`p-1.5 rounded-md transition-all ${
              themeSettings.darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-black/5 text-gray-500'
            }`}
          >
            <History size={14} />
          </button>
          <button
            onClick={() => setShowSettingsPanel(!showSettingsPanel)}
            className={`p-1.5 rounded-md transition-all ${
              themeSettings.darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-black/5 text-gray-500'
            }`}
          >
            <Settings size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 flex flex-col relative">
          {activeTab?.url ? (
            <div className="w-full h-full relative bg-white">
              {activeTab.isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 backdrop-blur-sm">
                  <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
                </div>
              )}
              <iframe
                src={activeTab.url}
                className="w-full h-full border-0"
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                title={activeTab.title}
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-transparent to-black/5 dark:to-white/5">
              <div className="text-center max-w-md">
                <div className={`w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center shadow-xl ${
                   themeSettings.darkMode ? 'bg-[#1c1c1e]' : 'bg-white'
                }`}>
                   <Search className="h-8 w-8 text-indigo-500" strokeWidth={2.5} />
                </div>
                <h3 className={`text-2xl font-medium mb-2 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Search the web
                </h3>
                <p className={`text-sm mb-8 ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Type a URL or query above to start browsing.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* AI Sidebar Overlay */}
        <AnimatePresence>
          {showAiPanel && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`absolute top-0 right-0 bottom-0 w-80 border-l shadow-2xl z-20 ${
                themeSettings.darkMode ? 'bg-[#1c1c1e] border-white/10' : 'bg-white border-black/5'
              }`}
            >
              <div className="flex flex-col h-full">
                 <div className="h-12 flex items-center px-4 border-b border-transparent">
                    <span className={`text-xs font-bold tracking-wide ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                       AI COMPANION
                    </span>
                    <button 
                      onClick={() => setShowAiPanel(false)}
                      className="ml-auto p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
                    >
                       <X size={14} className={themeSettings.darkMode ? 'text-white' : 'text-black'} />
                    </button>
                 </div>
                 <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {aiMessages.map((msg, i) => (
                       <div key={i} className={`text-xs p-3 rounded-xl ${
                          msg.role === 'user' 
                             ? 'bg-indigo-500 text-white ml-4' 
                             : themeSettings.darkMode ? 'bg-white/10 text-gray-300 mr-4' : 'bg-gray-100 text-gray-700 mr-4'
                       }`}>
                          {msg.content}
                       </div>
                    ))}
                    {isAiLoading && (
                       <div className="flex items-center gap-2 text-xs opacity-50 px-2">
                          <Loader2 size={10} className="animate-spin" />
                          <span>Thinking...</span>
                       </div>
                    )}
                 </div>
                 <div className="p-3 border-t border-transparent bg-black/5 dark:bg-white/5">
                    <input 
                       value={aiInput}
                       onChange={e => setAiInput(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && handleAiSubmit()}
                       placeholder="Ask about this page..."
                       className="w-full bg-transparent text-xs outline-none"
                    />
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
