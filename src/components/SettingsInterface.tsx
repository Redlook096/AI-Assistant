import { motion } from 'framer-motion'
import { Sparkles, Moon, Sun } from 'lucide-react'
import { orbPresets } from '../lib/orb-presets'
import { useOrb, useAnimationDuration } from '../contexts/OrbContext'
import { Orb } from 'react-ai-orb'

export function SettingsInterface() {
  const { orbSettings, setOrbSettings, themeSettings, setThemeSettings, getGlassStyle } = useOrb()
  const getDuration = useAnimationDuration()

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
          className="flex items-center gap-4"
        >
          <div className={`rounded-3xl p-4 ${themeSettings.darkMode ? 'bg-indigo-500/20' : 'bg-gradient-to-br from-indigo-400/10 to-purple-400/10'} backdrop-blur-sm`}>
            <Sparkles className={`h-8 w-8 ${themeSettings.darkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
          </div>
          <div>
            <h2 className={`text-3xl font-semibold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>Settings</h2>
            <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Customize your AI experience</p>
          </div>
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

        {/* Orb Type Selection - iOS Style Cards */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 / themeSettings.animationSpeed }}
        >
          <h3 className={`mb-4 text-sm font-semibold uppercase tracking-wider ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Orb Type
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { id: 'custom', name: 'Custom', desc: 'Hand-crafted CSS orb' },
              { id: 'react-ai', name: 'React AI', desc: 'Dynamic AI orb' }
            ].map((type) => (
              <motion.button
                key={type.id}
                onClick={() => setOrbSettings({ orbType: type.id as 'custom' | 'react-ai' })}
                style={getGlassStyle(0.8)}
                className={`relative overflow-hidden rounded-3xl p-6 text-left transition-all ${
                  orbSettings.orbType === type.id
                    ? 'ring-2 ring-indigo-500 shadow-lg shadow-indigo-500/20'
                    : 'hover:shadow-lg'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: getDuration(0.15) }}
              >
                <div className="flex flex-col">
                  <h4 className={`text-lg font-semibold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {type.name}
                  </h4>
                  <p className={`mt-1 text-xs ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {type.desc}
                  </p>
                </div>
                {orbSettings.orbType === type.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute right-4 top-4 rounded-full bg-indigo-500 p-1.5"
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
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Orb Styles - iOS Style Grid */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 / themeSettings.animationSpeed }}
        >
          <h3 className={`mb-4 text-sm font-semibold uppercase tracking-wider ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Orb Style
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(orbPresets).map(([key, preset], index) => {
              const isActive = orbSettings.preset === key

              return (
                <motion.button
                  key={key}
                  onClick={() => setOrbSettings({ preset: key as any })}
                  className={`group relative overflow-hidden rounded-2xl transition-all ${
                    isActive
                      ? 'ring-2 ring-indigo-500 shadow-lg shadow-indigo-500/20'
                      : 'hover:shadow-md'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    delay: (0.35 + index * 0.05) / themeSettings.animationSpeed,
                    duration: getDuration(0.2)
                  }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <div className={`relative h-32 overflow-hidden flex items-center justify-center ${
                    themeSettings.darkMode 
                      ? 'bg-gradient-to-br from-gray-800 to-gray-900'
                      : 'bg-gradient-to-br from-gray-50 to-gray-100'
                  }`}>
                    <div className="absolute inset-0 flex items-center justify-center scale-150" style={{ opacity: 0.85 }}>
                      <Orb 
                        palette={preset.palette} 
                        animationSpeedHue={0.5}
                      />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 flex justify-center pb-2 pointer-events-none z-10">
                      <div className={`backdrop-blur-xl px-3 py-1 rounded-xl shadow-md ${themeSettings.darkMode ? 'bg-black/60' : 'bg-white/70'}`}>
                        <p className={`text-xs font-semibold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>{preset.name}</p>
                      </div>
                    </div>
                  </div>

                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute right-2 top-2 rounded-full bg-indigo-500 p-1 z-10 shadow-lg"
                    >
                      <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </motion.div>
                  )}
                </motion.button>
              )
            })}
          </div>
        </motion.div>

      </div>
    </motion.div>
  )
}
