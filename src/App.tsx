import { useState } from 'react'
import { Orb } from 'react-ai-orb'
import { MainApp } from './components/MainApp'
import { themes } from './lib/themes'
import type { ThemeColor } from './types'

function App() {
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      {/* AI-like Animated Mesh Background */}
      <div className="absolute inset-0">
        <div className={`absolute inset-0 bg-gradient-to-br ${currentTheme.bgGradient}`} />
        
        {/* Animated mesh gradient overlay */}
        <div className="absolute inset-0 opacity-40">
          <div 
            className="absolute inset-0 animate-mesh-1"
            style={{
              background: 'radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(59, 130, 246, 0.3) 0%, transparent 50%)',
              animation: 'mesh-1 20s ease-in-out infinite',
            }}
          />
          <div 
            className="absolute inset-0 animate-mesh-2"
            style={{
              background: 'radial-gradient(circle at 60% 70%, rgba(168, 85, 247, 0.2) 0%, transparent 50%), radial-gradient(circle at 40% 30%, rgba(96, 165, 250, 0.2) 0%, transparent 50%)',
              animation: 'mesh-2 15s ease-in-out infinite',
            }}
          />
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden opacity-30">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                width: `${Math.random() * 4 + 1}px`,
                height: `${Math.random() * 4 + 1}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `float ${Math.random() * 10 + 10}s ease-in-out infinite`,
                animationDelay: `${Math.random() * 5}s`,
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Single Orb from react-ai-orb */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <div className="scale-[0.6]">
          <Orb 
            palette={currentTheme.orbPalette}
            size={200}
            animationSpeedBase={0.8}
            animationSpeedHue={0.5}
          />
        </div>
      </div>

      <div className="absolute inset-0 z-30">
        <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
      </div>
    </div>
  )
}

export default App
