import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useOrb } from '../contexts/OrbContext'
import { useOrbHost } from './OrbHost'

type CinematicIntroProps = {
  onComplete: () => void
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { themeSettings } = useOrb()
  const { completeIntro } = useOrbHost()
  const [stage, setStage] = useState(0)
  
  useEffect(() => {
    const speed = themeSettings.animationSpeed
    const timers = [
      setTimeout(() => setStage(1), 1200 / speed),
      setTimeout(() => setStage(2), 3000 / speed),
      setTimeout(() => {
        completeIntro()
        onComplete()
      }, 4000 / speed)
    ]
    return () => timers.forEach(t => clearTimeout(t))
  }, [onComplete, themeSettings.animationSpeed, completeIntro])
  
  return (
    <motion.div 
      className="fixed inset-0 z-40 flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 / themeSettings.animationSpeed }}
    >
      {stage >= 1 && stage < 2 && (
        <motion.div
          className="absolute left-1/2 top-[60%] -translate-x-1/2 text-center z-10"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.6 / themeSettings.animationSpeed }}
        >
          <h1 className="text-7xl font-light tracking-tight text-gray-900">
            AI Assistant
          </h1>
          <motion.div
            className="mt-4 h-1 w-32 mx-auto rounded-full bg-gradient-to-r from-indigo-600 to-purple-600"
            initial={{ width: 0 }}
            animate={{ width: 128 }}
            transition={{ delay: 0.2 / themeSettings.animationSpeed, duration: 0.8 / themeSettings.animationSpeed }}
          />
        </motion.div>
      )}
    </motion.div>
  )
}
