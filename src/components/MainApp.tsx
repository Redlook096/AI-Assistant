import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { VerticalDock } from './VerticalDock'
import { ChatInterface } from './ChatInterface'
import { VoiceCallInterface } from './VoiceCallInterface'
import { VibeCoderInterface } from './VibeCoderInterface'
import { SettingsInterface } from './SettingsInterface'
import type { AppMode, ThemeColor } from '../types'

type MainAppProps = {
  theme: ThemeColor
  onThemeChange: (theme: ThemeColor) => void
}

export function MainApp({ theme, onThemeChange }: MainAppProps) {
  const [mode, setMode] = useState<AppMode>('chat')

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent pointer-events-none" />
      
      <VerticalDock currentMode={mode} onModeChange={setMode} />

      <main className="relative w-full h-full overflow-auto">
        <AnimatePresence mode="wait">
          {mode === 'chat' && <ChatInterface key="chat" theme={theme} />}
          {mode === 'voice' && <VoiceCallInterface key="voice" theme={theme} />}
          {mode === 'vibe-coder' && <VibeCoderInterface key="vibe-coder" theme={theme} />}
          {mode === 'settings' && (
            <SettingsInterface
              key="settings"
              currentTheme={theme}
              onThemeChange={onThemeChange}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
