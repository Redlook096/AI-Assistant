import { motion, AnimatePresence } from 'framer-motion'
import { Moon, Sun, ChevronLeft, ChevronRight } from 'lucide-react'
import { orbPresets } from '../lib/orb-presets'
import { useOrb, useAnimationDuration } from '../contexts/OrbContext'
import { Orb } from 'react-ai-orb'
import { CustomOrb } from './CustomOrb'
import { useState, useRef, useEffect } from 'react'

export function SettingsInterface() {
  const { orbSettings, setOrbSettings, themeSettings, setThemeSettings, getGlassStyle } = useOrb()
  const getDuration = useAnimationDuration()
  const [carouselIndex, setCarouselIndex] = useState(0)
  const presetKeys = Object.keys(orbPresets)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    const currentIndex = presetKeys.indexOf(orbSettings.preset)
    if (currentIndex !== -1) {
      setCarouselIndex(currentIndex)
    }
  }, [orbSettings.preset])
  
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

        {/* Orb Styles - iOS Style Carousel */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 / themeSettings.animationSpeed }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className={`text-sm font-semibold uppercase tracking-wider ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Orb Style
            </h3>
            <div className="flex items-center gap-2">
              <motion.button
                onClick={handlePrev}
                className={`p-2 rounded-full ${themeSettings.darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronLeft className={`h-4 w-4 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`} />
              </motion.button>
              <span className={`text-xs ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {carouselIndex + 1} / {presetKeys.length}
              </span>
              <motion.button
                onClick={handleNext}
                className={`p-2 rounded-full ${themeSettings.darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronRight className={`h-4 w-4 ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`} />
              </motion.button>
            </div>
          </div>
          
          {/* Main Carousel */}
          <div className="relative overflow-hidden rounded-3xl" style={getGlassStyle(0.8)}>
            <div className="relative h-80">
              <AnimatePresence mode="wait">
                {presetKeys.map((key, index) => {
                  if (index !== carouselIndex) return null
                  const preset = orbPresets[key]
                  
                  return (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, x: 100 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ 
                        type: 'spring',
                        stiffness: 260,
                        damping: 20
                      }}
                      className="absolute inset-0"
                    >
                      <div className={`relative h-full flex flex-col items-center justify-center ${
                        themeSettings.darkMode 
                          ? 'bg-gradient-to-br from-gray-800 to-gray-900'
                          : 'bg-gradient-to-br from-gray-50 to-gray-100'
                      }`}>
                        {/* Large Orb Preview */}
                        <div className="relative w-64 h-64 flex items-center justify-center">
                          <Orb 
                            palette={preset.palette} 
                            animationSpeedHue={0}
                          />
                        </div>
                        
                        {/* Orb Name */}
                        <motion.div 
                          className={`mt-6 px-6 py-3 rounded-2xl backdrop-blur-xl shadow-lg ${themeSettings.darkMode ? 'bg-black/60' : 'bg-white/80'}`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          <h4 className={`text-2xl font-semibold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                            {preset.name}
                          </h4>
                        </motion.div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
            
            {/* Carousel Indicators */}
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
              {presetKeys.map((key, index) => (
                <motion.button
                  key={key}
                  onClick={() => {
                    setCarouselIndex(index)
                    setOrbSettings({ preset: key as any })
                  }}
                  className={`h-2 rounded-full transition-all ${
                    index === carouselIndex 
                      ? 'w-8 bg-indigo-500' 
                      : 'w-2 bg-gray-400/50 hover:bg-gray-400'
                  }`}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                />
              ))}
            </div>
          </div>
          
          {/* Thumbnail Strip */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300" ref={scrollContainerRef}>
            {presetKeys.map((key, index) => {
              const preset = orbPresets[key]
              const isActive = index === carouselIndex
              
              return (
                <motion.button
                  key={key}
                  onClick={() => {
                    setCarouselIndex(index)
                    setOrbSettings({ preset: key as any })
                  }}
                  className={`relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden transition-all ${
                    isActive
                      ? 'ring-2 ring-indigo-500 shadow-lg scale-110'
                      : 'opacity-60 hover:opacity-100 hover:scale-105'
                  }`}
                  style={getGlassStyle(0.6)}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className={`relative h-full flex items-center justify-center ${
                    themeSettings.darkMode 
                      ? 'bg-gradient-to-br from-gray-800 to-gray-900'
                      : 'bg-gradient-to-br from-gray-50 to-gray-100'
                  }`}>
                    <div className="scale-125">
                      <Orb 
                        palette={preset.palette} 
                        animationSpeedHue={0}
                      />
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </motion.div>

      </div>
    </motion.div>
  )
}
