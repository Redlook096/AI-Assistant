import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useOrb } from '../contexts/OrbContext'
import { useOrbHost } from './OrbHost'

type CinematicIntroProps = {
  onComplete: () => void
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { themeSettings } = useOrb()
  const { completeIntro } = useOrbHost()
  
  useEffect(() => {
    const introTimer = setTimeout(() => {
      completeIntro()
    }, 300)

    const completeTimer = setTimeout(() => {
      onComplete()
    }, 800)
    
    return () => {
      clearTimeout(introTimer)
      clearTimeout(completeTimer)
    }
  }, [completeIntro, onComplete])
  
  return (
    <motion.div 
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        themeSettings.darkMode 
          ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
          : 'bg-gradient-to-br from-white via-indigo-50/30 to-purple-50/20'
      }`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.02 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <motion.div
          className={`text-5xl font-bold mb-2 ${
            themeSettings.darkMode ? 'text-white' : 'text-gray-900'
          }`}
          style={{
            backgroundImage: themeSettings.darkMode
              ? 'linear-gradient(135deg, #ffffff 0%, #a78bfa 100%)'
              : 'linear-gradient(135deg, #111827 0%, #6366f1 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          AI Assistant
        </motion.div>
        <motion.p
          className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          Next Generation Intelligence
        </motion.p>
      </motion.div>
    </motion.div>
  )
}
