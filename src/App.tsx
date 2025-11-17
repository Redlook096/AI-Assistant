import { useState } from 'react'
import { MainApp } from './components/MainApp'
import { themes } from './lib/themes'
import type { ThemeColor } from './types'

function App() {
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-gray-50">
      {/* NO orb, NO animations, just clean static background */}
      
      <div className="absolute inset-0">
        <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
      </div>
    </div>
  )
}

export default App
