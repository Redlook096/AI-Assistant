import { motion } from 'framer-motion'
import { Moon, Sun, ChevronLeft, ChevronRight } from 'lucide-react'
import { orbPresets } from '../lib/orb-presets'
import { useOrb } from '../contexts/OrbContext'
import { Orb } from 'react-ai-orb'
import { CustomOrb } from './CustomOrb'
import { useState, useRef, useEffect } from 'react'

export function SettingsInterface() {
  const { orbSettings, setOrbSettings, themeSettings, setThemeSettings, getGlassStyle } = useOrb()
  const [carouselIndex, setCarouselIndex] = useState(0)
  const presetKeys = Object.keys(orbPresets)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    const currentIndex = presetKeys.indexOf(orbSettings.preset)
    if (currentIndex !== -1) {
      setCarouselIndex(currentIndex)
    }
  }, [orbSettings.preset, presetKeys])
  
  const handleNext = () => {
    const nextIndex = (carouselIndex + 1) % presetKeys.length
    setCarouselIndex(nextIndex)
    setOrbSettings({ preset: presetKeys[nextIndex] as any })
  }
  
  const handlePrev = () => {
    const prevIndex = (carouselIndex - 1 + presetKeys.length) % presetKeys.length
    setCarouselIndex(prevIndex)
    setOrbSettings({ preset: presetKeys[prevIndex] as any })
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 / themeSettings.animationSpeed }}
      className={`flex h-full flex-col p-10 pb-32 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}
    >
      {/* Header */}
      <div className="mb-10">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 / themeSettings.animationSpeed }}
        >
          <h2 className={`text-3xl font-semibold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>Settings</h2>
          <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Customize your AI experience</p>
        </motion.div>
      </div>

      {/* Settings Content */}
      <div className="flex-1 overflow-y-auto space-y-6">
        
        {/* Dark Mode Toggle - iOS Style */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 / themeSettings.animationSpeed }}
          style={getGlassStyle(0.8)}
          className="rounded-3xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`rounded-2xl p-3 ${themeSettings.darkMode ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
                {themeSettings.darkMode ? (
                  <Moon className="h-6 w-6 text-indigo-400" />
                ) : (
                  <Sun className="h-6 w-6 text-indigo-600" />
                )}
              </div>
              <div>
                <h3 className={`text-lg font-semibold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>Appearance</h3>
                <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {themeSettings.darkMode ? 'Dark Mode' : 'Light Mode'}
                </p>
              </div>
            </div>
            <motion.button
              onClick={() => setThemeSettings({ darkMode: !themeSettings.darkMode })}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                themeSettings.darkMode ? 'bg-indigo-500' : 'bg-gray-300'
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <motion.span
                className="inline-block h-6 w-6 transform rounded-full bg-white shadow-lg"
                animate={{
                  x: themeSettings.darkMode ? 30 : 4
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </motion.button>
          </div>
        </motion.div>

        {/* Orb Type Selection - iOS Style Cards with Live Preview */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 / themeSettings.animationSpeed }}
        >
          <h3 className={`mb-4 text-sm font-semibold uppercase tracking-wider ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Orb Type
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: 'custom', name: 'Custom CSS', desc: 'Hand-crafted glassmorphic orb' },
              { id: 'react-ai', name: 'React AI', desc: 'Dynamic animated orb' }
            ].map((type) => {
              const currentPreset = orbPresets[orbSettings.preset] || orbPresets.theme
              const isActive = orbSettings.orbType === type.id
              
              return (
                <motion.button
                  key={type.id}
                  onClick={() => setOrbSettings({ orbType: type.id as 'custom' | 'react-ai' })}
                  style={getGlassStyle(0.8)}
                  className={`group relative overflow-hidden rounded-3xl p-6 transition-all ${
                    isActive
                      ? 'ring-2 ring-indigo-500 shadow-2xl shadow-indigo-500/20'
                      : 'hover:shadow-xl hover:ring-1 hover:ring-white/20'
                  }`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + (type.id === 'custom' ? 0 : 0.1) }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Live Orb Preview */}
                  <div className="relative w-full h-40 mb-4 rounded-2xl overflow-hidden flex items-center justify-center bg-gradient-to-br from-gray-900/50 to-gray-800/50">
                    <div className="scale-[0.35] pointer-events-none">
                      {type.id === 'custom' ? (
                        <CustomOrb 
                          size={200} 
                          palette={{
                            primary: currentPreset.palette.shapeAStart,
                            secondary: currentPreset.palette.shapeBStart,
                            accent: currentPreset.palette.shapeCStart
                          }}
                          enableParallax={false}
                        />
                      ) : (
                        <div style={{ width: '200px', height: '200px' }}>
                          <Orb 
                            palette={currentPreset.palette} 
                            animationSpeedHue={orbSettings.speed}
                          />
                        </div>
                      )}
                    </div>
                    
                    {/* Overlay gradient on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  
                  <div className="flex flex-col">
                    <div className="flex items-start justify-between">
                      <h4 className={`text-xl font-semibold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {type.name}
                      </h4>
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          className="rounded-full bg-indigo-500 p-1.5 shadow-lg"
                          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        >
                          <svg className="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </motion.div>
                      )}
                    </div>
                    <p className={`mt-2 text-sm ${themeSettings.darkMode ? 'text-gray-400 group-hover:text-gray-300' : 'text-gray-600 group-hover:text-gray-700'} transition-colors`}>
                      {type.desc}
                    </p>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        {/* Orb Styles - Modern Horizontal Strip */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 / themeSettings.animationSpeed }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-sm font-semibold uppercase tracking-wider ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Orb Styles
            </h3>
            <div className="flex items-center gap-2">
              <motion.button
                onClick={handlePrev}
                className={`p-1.5 rounded-lg ${themeSettings.darkMode ? 'bg-gray-700/50 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChevronLeft className={`h-3.5 w-3.5 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`} />
              </motion.button>
              <motion.button
                onClick={handleNext}
                className={`p-1.5 rounded-lg ${themeSettings.darkMode ? 'bg-gray-700/50 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChevronRight className={`h-3.5 w-3.5 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`} />
              </motion.button>
            </div>
          </div>
          
          {/* Horizontal Scrollable Orb Strip */}
          <div className="relative overflow-hidden rounded-2xl p-3" style={getGlassStyle(0.6)}>
            <div 
              ref={scrollContainerRef}
              className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300"
            >
              {presetKeys.map((key, index) => {
                const preset = orbPresets[key]
                const isActive = orbSettings.preset === key
                
                return (
                  <motion.button
                    key={key}
                    onClick={() => {
                      setCarouselIndex(index)
                      setOrbSettings({ preset: key as any })
                    }}
                    className={`relative flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${
                      isActive
                        ? themeSettings.darkMode 
                          ? 'bg-white/10 ring-2 ring-indigo-500 shadow-lg' 
                          : 'bg-white ring-2 ring-indigo-500 shadow-lg'
                        : themeSettings.darkMode
                          ? 'bg-white/5 hover:bg-white/8'
                          : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-16 h-16 flex items-center justify-center">
                      <div className="scale-150">
                        <Orb 
                          palette={preset.palette} 
                          animationSpeedHue={0}
                        />
                      </div>
                    </div>
                    <span className={`text-xs font-medium ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {preset.name}
                    </span>
                  </motion.button>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Orb Size Slider */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 / themeSettings.animationSpeed }}
          style={getGlassStyle(0.8)}
          className="rounded-3xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className={`text-lg font-semibold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>Orb Size</h3>
              <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Adjust the size of the background orbs
              </p>
            </div>
            <span className={`text-sm font-mono ${themeSettings.darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
              {Math.round((orbSettings.orbSize || 1.0) * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max="1.5"
            step="0.1"
            value={orbSettings.orbSize || 1.0}
            onChange={(e) => setOrbSettings({ orbSize: parseFloat(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-indigo-500"
          />
          <div className="flex justify-between mt-2">
            <span className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Small</span>
            <span className={`text-xs ${themeSettings.darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Large</span>
          </div>
        </motion.div>

      </div>
    </motion.div>
  )
}
