import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { NavigationDock } from './NavigationDock'
import { ChatInterface } from './ChatInterface'
import { VoiceCallInterface } from './VoiceCallInterface'
import { VibeCoderInterface } from './VibeCoderInterface'
import type { AppMode } from '../types'

export function MainApp() {
  const [mode, setMode] = useState<AppMode>('chat')

  return (
    <motion.div
      className="relative flex h-full w-full flex-col bg-gradient-to-br from-gray-950 via-purple-950 to-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />

      <div className="relative z-10 flex h-full flex-col pb-24">
        <motion.header
          className="flex items-center justify-center border-b border-white/10 bg-black/20 px-6 py-6 backdrop-blur-xl"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 p-2 shadow-xl">
              <svg
                className="h-full w-full text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-light tracking-wide text-white">
              AI Assistant
            </h1>
          </div>
        </motion.header>

        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {mode === 'chat' && <ChatInterface key="chat" />}
            {mode === 'voice' && <VoiceCallInterface key="voice" />}
            {mode === 'vibe-coder' && <VibeCoderInterface key="vibe-coder" />}
          </AnimatePresence>
        </main>
      </div>

      <NavigationDock currentMode={mode} onModeChange={setMode} />
    </motion.div>
  )
}
