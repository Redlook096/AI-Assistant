import { useState } from 'react'
import { OrbWrapper } from './components/OrbWrapper'
import { MainApp } from './components/MainApp'
import { themes } from './lib/themes'
import type { ThemeColor } from './types'

function App() {
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      {/* Clean Gradient Background */}
      <div className="absolute inset-0">
        <div className={`absolute inset-0 bg-gradient-to-br ${currentTheme.bgGradient}`} />
      </div>
      
      {/* Single Orb from react-ai-orb */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <OrbWrapper 
          palette={currentTheme.orbPalette}
          size={200}
          scale={0.6}
          animationSpeedBase={0.8}
          animationSpeedHue={0.5}
        />
      </div>

      <div className="absolute inset-0 z-30">
        <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
      </div>
    </div>
  )
}

export default App
