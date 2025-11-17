import { useState, useMemo } from 'react'
import { MainApp } from './components/MainApp'
import { OrbCanvas } from './components/OrbCanvas'
import { OrbProvider, useOrb } from './contexts/OrbContext'
import { themes } from './lib/themes'
import { orbPresets } from './lib/orb-presets'
import type { ThemeColor } from './types'

function AppContent() {
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])
  const { orbSettings } = useOrb()

  const orbPalette = useMemo(() => {
    if (orbSettings.preset === 'theme') {
      return currentTheme.orbPalette
    }
    return orbPresets[orbSettings.preset].palette
  }, [orbSettings.preset, currentTheme.orbPalette])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-gray-50">
      <OrbCanvas palette={orbPalette} orbSettings={orbSettings} />
      
      <div className="absolute inset-0 z-10">
        <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
      </div>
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
