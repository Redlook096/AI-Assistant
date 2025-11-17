import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { VerticalDock } from './VerticalDock'
import { ChatInterface } from './ChatInterface'
import { VoiceCallInterface } from './VoiceCallInterface'
import { VibeCoderInterface } from './VibeCoderInterface'
import { SettingsInterface } from './SettingsInterface'
import { useOrb } from '../contexts/OrbContext'
import type { AppMode, ThemeColor } from '../types'

type MainAppProps = {
  theme: ThemeColor
  onThemeChange: (theme: ThemeColor) => void
}

export function MainApp({ theme, onThemeChange }: MainAppProps) {
  const { themeSettings } = useOrb()
  const [mode, setMode] = useState<AppMode>('chat')

  useEffect(() => {
    const root = document.documentElement
    root.style.fontFamily = themeSettings.fontFamily === 'inter' 
      ? "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      : "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    
    root.style.fontSize = themeSettings.fontSize === 'comfortable' ? '16px' : '14px'
  }, [themeSettings.fontFamily, themeSettings.fontSize])

  return (
    <div 
      className={`relative flex h-full w-full overflow-hidden bg-gradient-to-br ${theme.bgGradient} smooth-transition`}
    >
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
