import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CinematicIntro } from './components/CinematicIntro'
import { MainApp } from './components/MainApp'
import { themes } from './lib/themes'
import type { ThemeColor } from './types'

function App() {
  const [showIntro, setShowIntro] = useState(true)
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      <div className={`absolute inset-0 bg-gradient-to-br ${currentTheme.bgGradient}`} />
      
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="intro"
            className="absolute inset-0 z-20"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <CinematicIntro onComplete={() => setShowIntro(false)} theme={currentTheme} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="absolute inset-0 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: showIntro ? 0 : 1 }}
        transition={{ duration: 0.8, delay: showIntro ? 0 : 0.4 }}
      >
        <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
      </motion.div>
    </div>
  )
}

export default App
