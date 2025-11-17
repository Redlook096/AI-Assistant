import { motion } from 'framer-motion'
import { Palette, Zap } from 'lucide-react'
import { themes } from '../lib/themes'
import type { ThemeColor } from '../types'

type SettingsInterfaceProps = {
  currentTheme: ThemeColor
  onThemeChange: (theme: ThemeColor) => void
}

export function SettingsInterface({ currentTheme, onThemeChange }: SettingsInterfaceProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex h-full flex-col p-8"
    >
      <div className="mb-8">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-3"
        >
          <div className="rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 p-3 backdrop-blur-sm">
            <Palette className="h-6 w-6 text-purple-300" />
          </div>
          <div>
            <h2 className="text-2xl font-light text-white">Appearance</h2>
            <p className="text-sm text-gray-400">Customize your experience</p>
          </div>
        </motion.div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="mb-4 flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-gray-400">
            <Zap className="h-4 w-4" />
            Theme Colors
          </h3>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {themes.map((theme, index) => {
              const isActive = theme.name === currentTheme.name

              return (
                <motion.button
                  key={theme.name}
                  onClick={() => onThemeChange(theme)}
                  className={`group relative overflow-hidden rounded-2xl border-2 transition-all ${
                    isActive
                      ? 'border-white/40 shadow-xl shadow-purple-500/20'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={`h-32 bg-gradient-to-br ${theme.bgGradient} p-4`}>
                    <div className="flex h-full flex-col items-center justify-center">
                      <div className={`h-12 w-12 rounded-full bg-gradient-to-br ${theme.orbGradient} shadow-lg`} />
                      <p className="mt-3 text-xs font-medium text-white">{theme.name}</p>
                    </div>
                  </div>

                  {isActive && (
                    <motion.div
                      layoutId="activeTheme"
                      className="absolute inset-0 border-2 border-white/60 rounded-2xl"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}

                  {isActive && (
                    <div className="absolute right-2 top-2 rounded-full bg-white p-1">
                      <svg className="h-3 w-3 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
        >
          <h4 className="mb-2 text-sm font-medium text-white">Current Theme</h4>
          <p className="text-xs text-gray-400">
            {currentTheme.name} - This theme affects the AI orb appearance and background gradients throughout the application.
          </p>
        </motion.div>
      </div>
    </motion.div>
  )
}
