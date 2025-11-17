import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CustomOrb } from './components/CustomOrb'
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
      <div className={`absolute inset-0 bg-gradient-to-br ${currentTheme.bgGradient}`} style={{ overflow: 'hidden' }} />
      
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{
            scale: showIntro ? 2.5 : 0.54,
          }}
          transition={{
            duration: showIntro ? 1.5 : 1.4,
            delay: showIntro ? 0.3 : 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <CustomOrb size={1} palette={currentTheme.orbPalette} />
        </motion.div>
      </div>
      
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="intro"
            className="absolute inset-0 z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ 
              opacity: { duration: 1.5 },
            }}
          >
            <CinematicIntro onComplete={handleIntroComplete} theme={currentTheme} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="absolute inset-0 z-30"
        initial={{ opacity: 0 }}
        animate={{ opacity: showIntro ? 0 : 1 }}
        transition={{ duration: 1.5, delay: showIntro ? 0 : 0.5 }}
        style={{ pointerEvents: showIntro ? 'none' : 'auto' }}
      >
        <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
      </motion.div>
    </div>
  )
}

export default App
