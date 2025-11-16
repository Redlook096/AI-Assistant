import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar } from './Sidebar'
import { ChatInterface } from './ChatInterface'
import { VoiceCallInterface } from './VoiceCallInterface'
import { VibeCoderInterface } from './VibeCoderInterface'
import type { AppMode } from '../types'

export function MainApp() {
  const [mode, setMode] = useState<AppMode>('chat')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <motion.div
      className="flex h-full w-full bg-gradient-to-br from-gray-950 via-gray-900 to-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        currentMode={mode}
        onModeChange={setMode}
      />

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-0' : 'ml-0'}`}>
        <AnimatePresence mode="wait">
          {mode === 'chat' && <ChatInterface key="chat" />}
          {mode === 'voice' && <VoiceCallInterface key="voice" />}
          {mode === 'vibe-coder' && <VibeCoderInterface key="vibe-coder" />}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
