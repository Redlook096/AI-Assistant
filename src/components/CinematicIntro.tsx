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
  const [phase, setPhase] = useState<'blank' | 'particles' | 'glow' | 'complete'>('blank')
  
  useEffect(() => {
    // Phase 1: Blank screen (400ms)
    const blankTimer = setTimeout(() => {
      setPhase('particles')
    }, 400)

    // Phase 2: Particle animation (1500ms)
    const particlesTimer = setTimeout(() => {
      setPhase('glow')
    }, 1900)

    // Phase 3: Glow and complete (1000ms)
    const glowTimer = setTimeout(() => {
      completeIntro()
      setPhase('complete')
    }, 2900)

    // Phase 4: Complete transition
    const completeTimer = setTimeout(() => {
      onComplete()
    }, 3400)
    
    return () => {
      clearTimeout(blankTimer)
      clearTimeout(particlesTimer)
      clearTimeout(glowTimer)
      clearTimeout(completeTimer)
    }
  }, [completeIntro, onComplete])
  
  return (
    <motion.div 
      className={`fixed inset-0 z-20 flex items-center justify-center overflow-hidden ${
        themeSettings.darkMode 
          ? 'bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-950' 
          : 'bg-gradient-to-br from-white via-indigo-50 to-purple-50'
      }`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 / themeSettings.animationSpeed }}
    >
      {/* Radial gradient glow */}
      {(phase === 'glow' || phase === 'complete') && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 0.3, scale: 1.5 }}
          transition={{ duration: 1.2 / themeSettings.animationSpeed, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className={`absolute inset-0 bg-gradient-radial ${
            themeSettings.darkMode 
              ? 'from-indigo-500/30 via-purple-500/10 to-transparent'
              : 'from-indigo-400/20 via-purple-400/10 to-transparent'
          }`} />
        </motion.div>
      )}

      {/* Animated particles */}
      {(phase === 'particles' || phase === 'glow' || phase === 'complete') && (
        <div className="absolute inset-0">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className={`absolute w-1.5 h-1.5 rounded-full ${
                themeSettings.darkMode ? 'bg-indigo-400/60' : 'bg-indigo-500/40'
              }`}
              style={{
                left: `${20 + (i * 60) % 80}%`,
                top: `${30 + (i * 40) % 60}%`,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
                y: [0, -100 - i * 20],
              }}
              transition={{
                duration: 2 / themeSettings.animationSpeed,
                delay: (i * 0.1) / themeSettings.animationSpeed,
                ease: 'easeOut',
              }}
            />
          ))}
        </div>
      )}

      {/* Center glow orb */}
      {(phase === 'particles' || phase === 'glow' || phase === 'complete') && (
        <motion.div
          className="relative"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ 
            duration: 1.2 / themeSettings.animationSpeed,
            ease: [0.16, 1, 0.3, 1]
          }}
        >
          {/* Outer glow ring */}
          <motion.div
            className={`absolute inset-0 rounded-full blur-3xl ${
              themeSettings.darkMode 
                ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'
                : 'bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400'
            }`}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.4, 0.7, 0.4],
            }}
            transition={{
              duration: 2.5 / themeSettings.animationSpeed,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ width: 200, height: 200 }}
          />
          
          {/* Core */}
          <motion.div
            className={`relative rounded-full backdrop-blur-sm ${
              themeSettings.darkMode 
                ? 'bg-gradient-to-br from-indigo-500/30 via-purple-500/30 to-pink-500/30'
                : 'bg-gradient-to-br from-indigo-400/20 via-purple-400/20 to-pink-400/20'
            } shadow-2xl`}
            style={{ width: 140, height: 140 }}
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 20 / themeSettings.animationSpeed,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <div className={`absolute inset-4 rounded-full bg-gradient-to-br ${
              themeSettings.darkMode 
                ? 'from-indigo-400 via-purple-400 to-pink-400'
                : 'from-indigo-500 via-purple-500 to-pink-500'
            } opacity-80`} />
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  )
}
