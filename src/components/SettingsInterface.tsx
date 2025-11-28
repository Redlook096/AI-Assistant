import { motion } from 'framer-motion'
import { Moon, Sun, Zap, Type, Copy, Trash2, Download } from 'lucide-react'
import { useOrb } from '../contexts/OrbContext'
import { useState } from 'react'

export function SettingsInterface() {
  const { themeSettings, setThemeSettings, getGlassStyle } = useOrb()
  const [copied, setCopied] = useState(false)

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

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 / themeSettings.animationSpeed }}
      className={`flex h-full flex-col p-8 pb-32 overflow-y-auto ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}
    >
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 / themeSettings.animationSpeed }}
        className="mb-8"
      >
        <h2 className={`text-4xl font-bold mb-2 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
          Settings
        </h2>
        <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Customize your AI assistant experience
        </p>
      </motion.div>

      <div className="space-y-6 flex-1">
        
        {/* Appearance Section */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 / themeSettings.animationSpeed }}
        >
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-3 ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Appearance
          </h3>
          
          {/* Dark Mode Toggle */}
          <motion.div
            style={getGlassStyle(0.8)}
            className="rounded-2xl p-5 shadow-lg mb-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`rounded-xl p-2.5 ${themeSettings.darkMode ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
                  {themeSettings.darkMode ? (
                    <Moon className="h-5 w-5 text-indigo-400" />
                  ) : (
                    <Sun className="h-5 w-5 text-indigo-600" />
                  )}
                </div>
                <div>
                  <h4 className={`font-semibold text-sm ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Theme
                  </h4>
                  <p className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    {themeSettings.darkMode ? 'Dark Mode' : 'Light Mode'}
                  </p>
                </div>
              </div>
              <motion.button
                onClick={() => setThemeSettings({ darkMode: !themeSettings.darkMode })}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                  themeSettings.darkMode ? 'bg-indigo-500' : 'bg-gray-300'
                }`}
                whileTap={{ scale: 0.95 }}
              >
                <motion.span
                  className="inline-block h-5 w-5 transform rounded-full bg-white shadow-lg"
                  animate={{
                    x: themeSettings.darkMode ? 26 : 2
                  }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </motion.button>
            </div>
          </motion.div>

          {/* Font Family */}
          <motion.div
            style={getGlassStyle(0.8)}
            className="rounded-2xl p-5 shadow-lg"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`rounded-xl p-2.5 ${themeSettings.darkMode ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                  <Type className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h4 className={`font-semibold text-sm ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Font Family
                  </h4>
                  <p className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    Choose your preferred typeface
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              {['system', 'inter'].map((font) => (
                <motion.button
                  key={font}
                  onClick={() => setThemeSettings({ fontFamily: font as 'system' | 'inter' })}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    themeSettings.fontFamily === font
                      ? 'bg-indigo-600 text-white shadow-lg'
                      : themeSettings.darkMode
                        ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {font === 'inter' ? 'Inter' : 'System'}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* UI Settings Section */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 / themeSettings.animationSpeed }}
        >
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-3 ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Interface
          </h3>

          {/* Font Size */}
          <motion.div
            style={getGlassStyle(0.8)}
            className="rounded-2xl p-5 shadow-lg mb-3"
          >
            <h4 className={`font-semibold text-sm mb-3 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
              Text Size
            </h4>
            <div className="flex gap-2">
              {['compact', 'comfortable'].map((size) => (
                <motion.button
                  key={size}
                  onClick={() => setThemeSettings({ fontSize: size as 'compact' | 'comfortable' })}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    themeSettings.fontSize === size
                      ? 'bg-indigo-600 text-white shadow-lg'
                      : themeSettings.darkMode
                        ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {size === 'compact' ? 'Compact' : 'Comfortable'}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Animation Speed */}
          <motion.div
            style={getGlassStyle(0.8)}
            className="rounded-2xl p-5 shadow-lg"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                <h4 className={`font-semibold text-sm ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Animation Speed
                </h4>
              </div>
              <span className={`text-xs font-mono ${themeSettings.darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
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
              className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between mt-2">
              <span className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Slow</span>
              <span className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Fast</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Preferences Section */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 / themeSettings.animationSpeed }}
        >
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-3 ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Preferences
          </h3>

          {/* Export Settings */}
          <motion.button
            onClick={handleExportSettings}
            style={getGlassStyle(0.8)}
            className="w-full rounded-2xl p-5 shadow-lg mb-3 text-left hover:shadow-xl transition-shadow"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`rounded-xl p-2.5 ${themeSettings.darkMode ? 'bg-green-500/20' : 'bg-green-100'}`}>
                  <Download className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <h4 className={`font-semibold text-sm ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Export Settings
                  </h4>
                  <p className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    Download your preferences as JSON
                  </p>
                </div>
              </div>
              <div className={`p-2 rounded-lg ${themeSettings.darkMode ? 'bg-gray-700/50' : 'bg-gray-200'}`}>
                <Download className="h-4 w-4" />
              </div>
            </div>
          </motion.button>

          {/* Copy Settings */}
          <motion.button
            onClick={handleCopySettings}
            style={getGlassStyle(0.8)}
            className="w-full rounded-2xl p-5 shadow-lg mb-3 text-left hover:shadow-xl transition-shadow"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`rounded-xl p-2.5 ${themeSettings.darkMode ? 'bg-purple-500/20' : 'bg-purple-100'}`}>
                  <Copy className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <h4 className={`font-semibold text-sm ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {copied ? 'Copied!' : 'Copy Settings'}
                  </h4>
                  <p className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    Copy preferences to clipboard
                  </p>
                </div>
              </div>
              <div className={`p-2 rounded-lg ${themeSettings.darkMode ? 'bg-gray-700/50' : 'bg-gray-200'}`}>
                <Copy className="h-4 w-4" />
              </div>
            </div>
          </motion.button>

          {/* Clear Chat History */}
          <motion.button
            onClick={() => {
              if (window.confirm('Are you sure you want to clear all chat history? This action cannot be undone.')) {
                window.dispatchEvent(new CustomEvent('clearChatHistory'))
              }
            }}
            style={getGlassStyle(0.8)}
            className="w-full rounded-2xl p-5 shadow-lg text-left hover:shadow-xl transition-shadow hover:bg-red-500/10"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`rounded-xl p-2.5 ${themeSettings.darkMode ? 'bg-red-500/20' : 'bg-red-100'}`}>
                  <Trash2 className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <h4 className={`font-semibold text-sm ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Clear Chat History
                  </h4>
                  <p className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    Permanently delete all conversations
                  </p>
                </div>
              </div>
              <div className={`p-2 rounded-lg ${themeSettings.darkMode ? 'bg-gray-700/50' : 'bg-gray-200'}`}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </div>
            </div>
          </motion.button>
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 / themeSettings.animationSpeed }}
          className="mt-auto pt-6"
        >
          <div className={`rounded-xl p-4 border ${
            themeSettings.darkMode 
              ? 'border-gray-700 bg-gray-800/50' 
              : 'border-gray-200 bg-gray-50'
          }`}>
            <p className={`text-xs leading-relaxed ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="font-semibold">About:</span> AI Assistant is powered by advanced language models to help you code, create, and explore ideas. Your settings are saved locally.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
