import { useState, useMemo } from 'react'
import { OrbWrapper } from './components/OrbWrapper'
import { MainApp } from './components/MainApp'
import { themes } from './lib/themes'
import type { ThemeColor } from './types'

// Seeded random number generator for deterministic particle generation
const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

// Generate deterministic particles based on seed
const generateDeterministicParticles = (seed: number, count: number) => {
  return Array.from({ length: count }, (_, i) => {
    const baseSeed = seed * 1000 + i;
    return {
      id: i,
      width: seededRandom(baseSeed * 1) * 4 + 1,
      height: seededRandom(baseSeed * 2) * 4 + 1,
      left: seededRandom(baseSeed * 3) * 100,
      top: seededRandom(baseSeed * 4) * 100,
      duration: seededRandom(baseSeed * 5) * 10 + 10,
      delay: seededRandom(baseSeed * 6) * 5,
    };
  });
};

function App() {
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])

  // Generate particles deterministically based on theme index
  const particles = useMemo(() => {
    const themeIndex = themes.findIndex(t => t.name === currentTheme.name);
    const seed = themeIndex >= 0 ? themeIndex : 0;
    return generateDeterministicParticles(seed, 10);
  }, [currentTheme])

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
        <div className="absolute inset-0 overflow-hidden opacity-30" style={{ willChange: 'transform' }}>
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="absolute rounded-full bg-white"
              style={{
                width: `${particle.width}px`,
                height: `${particle.height}px`,
                left: `${particle.left}%`,
                top: `${particle.top}%`,
                animation: `float ${particle.duration}s ease-in-out infinite`,
                animationDelay: `${particle.delay}s`,
                willChange: 'transform',
              }}
            />
          ))}
        </div>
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
