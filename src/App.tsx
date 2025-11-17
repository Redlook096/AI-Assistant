import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Orb } from 'react-ai-orb'
import { CinematicIntro } from './components/CinematicIntro'
import { MainApp } from './components/MainApp'
import { themes } from './lib/themes'
import type { ThemeColor } from './types'

function App() {
  const [showIntro, setShowIntro] = useState(true)
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false)
  }, [])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      <div className={`absolute inset-0 bg-gradient-to-br ${currentTheme.bgGradient}`} />
      
      <motion.div
        className="pointer-events-none absolute z-[15]"
        initial={{ left: '50%', top: '50%', x: '-50%', y: '-50%', scale: 1 }}
        animate={{
          left: showIntro ? '50%' : '140px',
          top: showIntro ? '50%' : '50%',
          x: showIntro ? '-50%' : '-50%',
          y: '-50%',
          scale: showIntro ? 1 : 0.54,
        }}
        transition={{
          duration: 1.4,
          delay: showIntro ? 0 : 0.8,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <Orb size={2.8} animationSpeedBase={0.4} palette={currentTheme.orbPalette} />
      </motion.div>
      
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="intro"
            className="absolute inset-0 z-20"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
          >
            <CinematicIntro onComplete={handleIntroComplete} theme={currentTheme} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="absolute inset-0 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: showIntro ? 0 : 1 }}
        transition={{ duration: 1.5, delay: showIntro ? 0 : 0.5 }}
      >
        <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
      </motion.div>
    </div>
  )
}

export default App
