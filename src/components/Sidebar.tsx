import { MessageSquare, Phone, Code, Settings } from 'lucide-react'
import { motion } from 'framer-motion'
import { Orb } from 'react-ai-orb'
import type { AppMode, ThemeColor } from '../types'

type SidebarProps = {
  currentMode: AppMode
  onModeChange: (mode: AppMode) => void
  theme: ThemeColor
}

export function Sidebar({ currentMode, onModeChange, theme }: SidebarProps) {
  const navItems = [
    { id: 'chat' as AppMode, icon: MessageSquare, label: 'Chat' },
    { id: 'voice' as AppMode, icon: Phone, label: 'Voice' },
    { id: 'vibe-coder' as AppMode, icon: Code, label: 'Coder' },
    { id: 'settings' as AppMode, icon: Settings, label: 'Settings' },
  ]

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="flex h-full w-20 flex-col items-center gap-2 border-r border-white/10 bg-black/40 py-6 backdrop-blur-xl"
    >
      <motion.div
        className="mb-4 flex h-16 w-16 items-center justify-center"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6, ease: [0.6, 0.01, 0.05, 0.95] }}
      >
        <Orb size={1} animationSpeedBase={0.3} palette={theme.orbPalette} />
      </motion.div>

      <div className="flex flex-1 flex-col gap-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentMode === item.id

          return (
            <motion.button
              key={item.id}
              onClick={() => onModeChange(item.id)}
              className={`group relative flex h-14 w-14 flex-col items-center justify-center rounded-2xl transition-all ${
                isActive
                  ? 'bg-gradient-to-br from-purple-600 to-blue-600 shadow-lg shadow-purple-500/30'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Icon
                className={`h-5 w-5 ${
                  isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'
                }`}
              />
              <span className={`mt-1 text-[9px] font-medium ${
                isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-400'
              }`}>
                {item.label}
              </span>

              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -right-[1px] h-8 w-1 rounded-l-full bg-gradient-to-b from-purple-500 to-blue-500"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </motion.button>
          )
        })}
      </div>

      <div className="h-2 w-2 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-lg shadow-green-500/50" />
    </motion.div>
  )
}
