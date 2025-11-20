import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useOrb } from '../contexts/OrbContext'
import { useOrbHost } from './OrbHost'

type CinematicIntroProps = {
  onComplete: () => void
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { themeSettings } = useOrb()
  const { completeIntro } = useOrbHost()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      completeIntro()
      setTimeout(() => onComplete(), 800)
    }, 3500)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [completeIntro, onComplete])
  
  const orbitingParticles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    angle: (i / 12) * 360,
    delay: i * 0.1
  }))

  return (
    <motion.div 
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        themeSettings.darkMode 
          ? 'bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950' 
          : 'bg-gradient-to-br from-white via-purple-50 to-indigo-50'
      }`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="relative flex items-center justify-center">
        <motion.div
          className="relative w-64 h-64"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {orbitingParticles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute top-1/2 left-1/2"
              style={{
                marginLeft: '-4px',
                marginTop: '-4px'
              }}
              animate={{
                rotate: [particle.angle, particle.angle + 360]
              }}
              transition={{
                duration: 8,
                delay: particle.delay,
                repeat: Infinity,
                ease: "linear"
              }}
            >
              <motion.div
                className={`w-2 h-2 rounded-full ${
                  themeSettings.darkMode ? 'bg-purple-400' : 'bg-purple-500'
                }`}
                style={{
                  transform: 'translateX(110px)'
                }}
                animate={{
                  scale: [0.8, 1.2, 0.8],
                  opacity: [0.4, 1, 0.4]
                }}
                transition={{
                  duration: 2,
                  delay: particle.delay,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </motion.div>
          ))}
          
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className={`w-48 h-48 rounded-full ${
                themeSettings.darkMode 
                  ? 'bg-gradient-to-br from-purple-600/40 to-indigo-600/40' 
                  : 'bg-gradient-to-br from-purple-400/30 to-indigo-400/30'
              } backdrop-blur-xl border ${
                themeSettings.darkMode ? 'border-purple-500/30' : 'border-purple-400/30'
              }`}
              animate={{
                scale: [1, 1.1, 1],
                boxShadow: [
                  '0 0 60px rgba(147, 51, 234, 0.3)',
                  '0 0 100px rgba(147, 51, 234, 0.5)',
                  '0 0 60px rgba(147, 51, 234, 0.3)'
                ]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <motion.div
                className="absolute inset-4 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600"
                animate={{
                  opacity: [0.6, 0.9, 0.6]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-24 left-0 right-0 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.h1
          className={`text-5xl md:text-6xl font-bold tracking-tight ${
            themeSettings.darkMode ? 'text-white' : 'text-gray-900'
          }`}
          animate={{
            opacity: [0.8, 1, 0.8]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          Genesis AI
        </motion.h1>
      </motion.div>
    </motion.div>
  )
}
