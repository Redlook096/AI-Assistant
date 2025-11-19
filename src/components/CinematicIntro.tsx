import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useOrb } from '../contexts/OrbContext'
import { useOrbHost } from './OrbHost'

type CinematicIntroProps = {
  onComplete: () => void
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { themeSettings } = useOrb()
  const { completeIntro } = useOrbHost()
  const [phase, setPhase] = useState<'blank' | 'orb' | 'complete'>('blank')
  
  useEffect(() => {
    // Phase 1: Blank screen (500ms)
    const blankTimer = setTimeout(() => {
      setPhase('orb')
    }, 500)

    // Phase 2: Orb animation (2500ms)
    const orbTimer = setTimeout(() => {
      completeIntro()
      setPhase('complete')
    }, 3000)

    // Phase 3: Complete transition (300ms later)
    const completeTimer = setTimeout(() => {
      onComplete()
    }, 3300)
    
    return () => {
      clearTimeout(blankTimer)
      clearTimeout(orbTimer)
      clearTimeout(completeTimer)
    }
  }, [completeIntro, onComplete])
  
  return (
    <motion.div 
      className={`fixed inset-0 z-20 flex items-center justify-center ${
        themeSettings.darkMode 
          ? 'bg-gray-900' 
          : 'bg-white'
      }`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 / themeSettings.animationSpeed }}
    >
      {phase === 'orb' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ 
            duration: 0.8 / themeSettings.animationSpeed,
            ease: [0.4, 0, 0.2, 1]
          }}
        >
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.8, 1, 0.9]
            }}
            transition={{
              duration: 2 / themeSettings.animationSpeed,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            className={`text-6xl font-bold bg-gradient-to-r ${
              themeSettings.darkMode 
                ? 'from-indigo-400 via-purple-400 to-pink-400'
                : 'from-indigo-600 via-purple-600 to-pink-600'
            } text-transparent bg-clip-text`}
          >
            AI
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  )
}
