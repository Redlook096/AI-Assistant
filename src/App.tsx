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
    <div className="h-screen w-screen overflow-hidden bg-black">
      <AnimatePresence>
        {showIntro ? (
          <motion.div
            key="intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <CinematicIntro onComplete={() => setShowIntro(false)} theme={currentTheme} />
          </motion.div>
        ) : (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
