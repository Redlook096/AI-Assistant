import { motion } from 'framer-motion'
import { Moon, Sun, Zap, Type, Copy, Trash2, Download, Sparkles, Cpu, Activity, Sliders } from 'lucide-react'
import { useOrb } from '../contexts/OrbContext'
import { useState } from 'react'

export function SettingsInterface() {
  const { themeSettings, setThemeSettings } = useOrb()
  const [copied, setCopied] = useState(false)
  const [apiStatus, setApiStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [apiMessage, setApiMessage] = useState('')

  const handleExportSettings = () => {
    const settings = {
      theme: {
        darkMode: themeSettings.darkMode,
        fontFamily: themeSettings.fontFamily,
        fontSize: themeSettings.fontSize,
        animationSpeed: themeSettings.animationSpeed,
      },
      timestamp: new Date().toISOString(),
    }
    
    const dataStr = JSON.stringify(settings, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ai-assistant-settings-${Date.now()}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleCopySettings = () => {
    const settings = {
      theme: themeSettings.darkMode ? 'dark' : 'light',
      font: themeSettings.fontFamily,
      size: themeSettings.fontSize,
      speed: themeSettings.animationSpeed,
    }
    
    navigator.clipboard.writeText(JSON.stringify(settings, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const testApiConnection = async () => {
    setApiStatus('loading')
    try {
      const response = await fetch('/api/test-openai')
      const data = await response.json()
      
      if (response.ok && data.status === 'ok') {
        setApiStatus('success')
        setApiMessage('Connected to OpenAI API successfully')
      } else {
        throw new Error(data.message || 'API test failed')
      }
    } catch (error: any) {
      setApiStatus('error')
      setApiMessage(error.message || 'Connection failed')
    }
    
    setTimeout(() => {
      if (apiStatus !== 'error') {
        setApiStatus('idle')
        setApiMessage('')
      }
    }, 3000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 / themeSettings.animationSpeed }}
      className={`flex h-full flex-col p-0 overflow-y-auto ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}
    >
      <div className="flex-1 max-w-3xl mx-auto w-full py-12 px-6">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 / themeSettings.animationSpeed }}
          className="mb-10 text-center"
        >
          <div className={`w-16 h-16 mx-auto mb-6 rounded-3xl flex items-center justify-center shadow-2xl ${
             themeSettings.darkMode 
               ? 'bg-gradient-to-br from-[#2c2c2e] to-[#1c1c1e] border border-white/10' 
               : 'bg-gradient-to-br from-white to-gray-50 border border-white/50'
          }`}>
             <Sliders className="h-8 w-8 text-indigo-500" strokeWidth={1.5} />
          </div>
          <h2 className={`text-3xl font-semibold mb-2 tracking-tight ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
            Settings
          </h2>
          <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Configure your AI Assistant preferences
          </p>
        </motion.div>

        <div className="space-y-6">
          
          {/* AI Configuration Section */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 / themeSettings.animationSpeed }}
          >
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-3 ml-4 flex items-center gap-2 opacity-50 ${themeSettings.darkMode ? 'text-white' : 'text-black'}`}>
              <Sparkles className="w-3 h-3" />
              Intelligence
            </h3>
            
            <div className={`rounded-3xl overflow-hidden border backdrop-blur-xl shadow-sm ${
               themeSettings.darkMode 
                 ? 'bg-[#1c1c1e]/60 border-white/10' 
                 : 'bg-white/60 border-black/5'
            }`}>
               {/* Model Info */}
               <div className={`p-4 flex items-center justify-between border-b ${themeSettings.darkMode ? 'border-white/5' : 'border-black/5'}`}>
                  <div className="flex items-center gap-4">
                     <div className={`p-2.5 rounded-xl ${themeSettings.darkMode ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-600'}`}>
                        <Cpu className="h-5 w-5" />
                     </div>
                     <div>
                        <h4 className="text-sm font-medium">Active Model</h4>
                        <p className="text-xs opacity-60 mt-0.5">GPT-5 (Aug 2025)</p>
                     </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase border ${
                     themeSettings.darkMode 
                       ? 'bg-purple-500/10 text-purple-300 border-purple-500/20' 
                       : 'bg-purple-50 text-purple-700 border-purple-200'
                  }`}>
                     Locked
                  </div>
               </div>

               {/* Connection Test */}
               <div className="p-4 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-default">
                  <div className="flex items-center gap-4">
                     <div className={`p-2.5 rounded-xl ${themeSettings.darkMode ? 'bg-green-500/20 text-green-300' : 'bg-green-100 text-green-600'}`}>
                        <Activity className="h-5 w-5" />
                     </div>
                     <div>
                        <h4 className="text-sm font-medium">API Status</h4>
                        <p className={`text-xs mt-0.5 ${
                           apiStatus === 'error' ? 'text-red-500' : apiStatus === 'success' ? 'text-green-500' : 'opacity-60'
                        }`}>
                           {apiMessage || 'Ready to connect'}
                        </p>
                     </div>
                  </div>
                  <button
                     onClick={testApiConnection}
                     disabled={apiStatus === 'loading'}
                     className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                        themeSettings.darkMode 
                           ? 'bg-white/10 hover:bg-white/20 text-white' 
                           : 'bg-black/5 hover:bg-black/10 text-black'
                     }`}
                  >
                     {apiStatus === 'loading' ? 'Checking...' : 'Test Connection'}
                  </button>
               </div>
            </div>
          </motion.div>

          {/* Interface Section */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 / themeSettings.animationSpeed }}
          >
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-3 ml-4 flex items-center gap-2 opacity-50 ${themeSettings.darkMode ? 'text-white' : 'text-black'}`}>
              <Type className="w-3 h-3" />
              Appearance
            </h3>
            
            <div className={`rounded-3xl overflow-hidden border backdrop-blur-xl shadow-sm ${
               themeSettings.darkMode 
                 ? 'bg-[#1c1c1e]/60 border-white/10' 
                 : 'bg-white/60 border-black/5'
            }`}>
               {/* Theme Toggle */}
               <div className={`p-4 flex items-center justify-between border-b ${themeSettings.darkMode ? 'border-white/5' : 'border-black/5'}`}>
                  <div className="flex items-center gap-4">
                     <div className={`p-2.5 rounded-xl ${themeSettings.darkMode ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-600'}`}>
                        {themeSettings.darkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                     </div>
                     <span className="text-sm font-medium">Dark Mode</span>
                  </div>
                  <button
                    onClick={() => setThemeSettings({ darkMode: !themeSettings.darkMode })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      themeSettings.darkMode ? 'bg-indigo-500' : 'bg-gray-300'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                       themeSettings.darkMode ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
               </div>

               {/* Font Family */}
               <div className={`p-4 flex items-center justify-between border-b ${themeSettings.darkMode ? 'border-white/5' : 'border-black/5'}`}>
                  <div className="flex items-center gap-4">
                     <div className={`p-2.5 rounded-xl ${themeSettings.darkMode ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-600'}`}>
                        <Type className="h-5 w-5" />
                     </div>
                     <span className="text-sm font-medium">Font Family</span>
                  </div>
                  <div className="flex bg-black/5 dark:bg-white/5 p-1 rounded-xl">
                     {['system', 'inter'].map((font) => (
                        <button
                           key={font}
                           onClick={() => setThemeSettings({ fontFamily: font as 'system' | 'inter' })}
                           className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              themeSettings.fontFamily === font
                                 ? 'bg-white dark:bg-[#2c2c2e] shadow-sm text-black dark:text-white'
                                 : 'opacity-50 hover:opacity-100'
                           }`}
                        >
                           {font === 'inter' ? 'Inter' : 'System'}
                        </button>
                     ))}
                  </div>
               </div>

               {/* Animation Speed */}
               <div className="p-4">
                  <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-xl ${themeSettings.darkMode ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-600'}`}>
                           <Zap className="h-5 w-5" />
                        </div>
                        <span className="text-sm font-medium">Animation Speed</span>
                     </div>
                     <span className="text-xs font-mono opacity-60 bg-black/5 dark:bg-white/5 px-2 py-1 rounded-md">
                        {(themeSettings.animationSpeed * 100).toFixed(0)}%
                     </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.25"
                    value={themeSettings.animationSpeed}
                    onChange={(e) => setThemeSettings({ animationSpeed: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
               </div>
            </div>
          </motion.div>

          {/* Data Management */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 / themeSettings.animationSpeed }}
          >
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-3 ml-4 flex items-center gap-2 opacity-50 ${themeSettings.darkMode ? 'text-white' : 'text-black'}`}>
              <Download className="w-3 h-3" />
              Data Control
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={handleExportSettings}
                className={`p-5 rounded-3xl border text-left transition-all group ${
                   themeSettings.darkMode 
                      ? 'bg-[#1c1c1e]/60 border-white/10 hover:bg-white/5' 
                      : 'bg-white/60 border-black/5 hover:bg-white'
                }`}
              >
                <Download className={`h-6 w-6 mb-4 ${themeSettings.darkMode ? 'text-gray-400 group-hover:text-white' : 'text-gray-400 group-hover:text-gray-900'} transition-colors`} />
                <h4 className="font-semibold text-sm mb-1">Export</h4>
                <p className="text-[11px] opacity-60">Save JSON config</p>
              </button>

              <button
                onClick={handleCopySettings}
                className={`p-5 rounded-3xl border text-left transition-all group ${
                   themeSettings.darkMode 
                      ? 'bg-[#1c1c1e]/60 border-white/10 hover:bg-white/5' 
                      : 'bg-white/60 border-black/5 hover:bg-white'
                }`}
              >
                <Copy className={`h-6 w-6 mb-4 ${themeSettings.darkMode ? 'text-gray-400 group-hover:text-white' : 'text-gray-400 group-hover:text-gray-900'} transition-colors`} />
                <h4 className="font-semibold text-sm mb-1">{copied ? 'Copied!' : 'Copy'}</h4>
                <p className="text-[11px] opacity-60">To clipboard</p>
              </button>

              <button
                onClick={() => {
                  if (window.confirm('Clear all chat history? This cannot be undone.')) {
                    window.dispatchEvent(new CustomEvent('clearChatHistory'))
                  }
                }}
                className={`p-5 rounded-3xl border text-left transition-all group ${
                   themeSettings.darkMode 
                      ? 'bg-[#1c1c1e]/60 border-white/10 hover:bg-red-500/10 hover:border-red-500/20' 
                      : 'bg-white/60 border-black/5 hover:bg-red-50 hover:border-red-200'
                }`}
              >
                <Trash2 className="h-6 w-6 mb-4 text-red-500 opacity-70 group-hover:opacity-100 transition-opacity" />
                <h4 className="font-semibold text-sm mb-1 text-red-500">Reset</h4>
                <p className="text-[11px] opacity-60">Clear all data</p>
              </button>
            </div>
          </motion.div>

          {/* Footer Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center pt-8 pb-4"
          >
            <p className="text-[10px] opacity-30 uppercase tracking-widest font-semibold">
              AI Assistant System v1.0
            </p>
          </motion.div>

        </div>
      </div>
    </motion.div>
  )
}
