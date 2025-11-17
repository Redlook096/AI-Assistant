import { useState, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { MainApp } from './components/MainApp'
import { OrbCanvas } from './components/OrbCanvas'
import { CinematicIntro } from './components/CinematicIntro'
import { OrbProvider, useOrb } from './contexts/OrbContext'
import { themes } from './lib/themes'
import { orbPresets } from './lib/orb-presets'
import type { ThemeColor } from './types'

function AppContent() {
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])
  const [showIntro, setShowIntro] = useState(false) // Temporarily bypass intro to verify main app renders
  const { orbSettings } = useOrb()

  const orbPalette = useMemo(() => {
    if (orbSettings.preset === 'theme') {
      return currentTheme.orbPalette
    }
    return orbPresets[orbSettings.preset].palette
  }, [orbSettings.preset, currentTheme.orbPalette])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-gray-50">
      <AnimatePresence mode="wait">
        {showIntro ? (
          <CinematicIntro
            key="intro"
            onComplete={() => setShowIntro(false)}
            theme={currentTheme}
            orbPalette={orbPalette}
          />
        ) : (
          <>
            <OrbCanvas palette={orbPalette} orbSettings={orbSettings} />
            
            <div className="absolute inset-0 z-10">
              <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function App() {
  return (
    <OrbProvider>
      <AppContent />
    </OrbProvider>
  )
}

export default App
