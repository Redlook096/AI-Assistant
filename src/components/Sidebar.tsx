import { motion } from 'framer-motion'
import { MessageSquare, Phone, Code, Menu, X } from 'lucide-react'
import type { AppMode } from '../types'

type SidebarProps = {
  isOpen: boolean
  onToggle: () => void
  currentMode: AppMode
  onModeChange: (mode: AppMode) => void
}

export function Sidebar({ isOpen, onToggle, currentMode, onModeChange }: SidebarProps) {
  const menuItems = [
    { id: 'chat' as AppMode, label: 'Chat', icon: MessageSquare },
    { id: 'voice' as AppMode, label: 'Voice Call', icon: Phone },
    { id: 'vibe-coder' as AppMode, label: 'Vibe Coder', icon: Code },
  ]

  return (
    <>
      <button
        onClick={onToggle}
        className="fixed left-4 top-4 z-50 rounded-lg bg-white/10 p-2 text-white backdrop-blur-sm transition-all hover:bg-white/20"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <motion.div
        initial={false}
        animate={{
          x: isOpen ? 0 : -280,
        }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className="fixed left-0 top-0 z-40 h-full w-64 bg-black/50 backdrop-blur-xl border-r border-white/10"
      >
        <div className="flex h-full flex-col p-6 pt-20">
          <h2 className="mb-8 text-2xl font-light tracking-wide text-white">
            AI Assistant
          </h2>

          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = currentMode === item.id
              
              return (
                <button
                  key={item.id}
                  onClick={() => onModeChange(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition-all ${
                    isActive
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="border-t border-white/10 pt-4">
            <p className="text-xs text-gray-500">
              Powered by OpenAI
            </p>
          </div>
        </div>
      </motion.div>
    </>
  )
}
