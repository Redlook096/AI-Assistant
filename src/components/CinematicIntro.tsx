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
  const [phase, setPhase] = useState<'initial' | 'particles' | 'orbGrow' | 'orbPosition' | 'complete'>('initial')
  
  useEffect(() => {
    // Phase 1: Initial fade in (300ms)
    const initialTimer = setTimeout(() => {
      setPhase('particles')
    }, 300)

    // Phase 2: Particle convergence (1000ms)
    const particlesTimer = setTimeout(() => {
      setPhase('orbGrow')
    }, 1300)

    // Phase 3: Orb grows from small (800ms)
    const orbGrowTimer = setTimeout(() => {
      setPhase('orbPosition')
      completeIntro()
    }, 2100)

    // Phase 4: Orb moves to final position (1200ms)
    const positionTimer = setTimeout(() => {
      setPhase('complete')
    }, 3300)

    // Phase 5: Complete transition (400ms)
    const completeTimer = setTimeout(() => {
      onComplete()
    }, 3700)
    
    return () => {
      clearTimeout(initialTimer)
      clearTimeout(particlesTimer)
      clearTimeout(orbGrowTimer)
      clearTimeout(positionTimer)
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
      {(phase === 'orbGrow' || phase === 'orbPosition' || phase === 'complete') && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 0.4, scale: 2 }}
          transition={{ duration: 1.5 / themeSettings.animationSpeed, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className={`absolute inset-0 bg-gradient-radial ${
            themeSettings.darkMode 
              ? 'from-indigo-500/40 via-purple-500/15 to-transparent'
              : 'from-indigo-400/30 via-purple-400/15 to-transparent'
          }`} />
        </motion.div>
      )}

      {/* Animated particles converging to center */}
      {(phase === 'particles' || phase === 'orbGrow') && (
        <div className="absolute inset-0">
          {[...Array(24)].map((_, i) => {
            const angle = (i / 24) * Math.PI * 2
            const radius = 300
            const startX = 50 + Math.cos(angle) * (radius / window.innerWidth * 100)
            const startY = 50 + Math.sin(angle) * (radius / window.innerHeight * 100)
            
            return (
              <motion.div
                key={i}
                className={`absolute w-2 h-2 rounded-full ${
                  themeSettings.darkMode ? 'bg-indigo-400/80' : 'bg-indigo-500/60'
                }`}
                style={{
                  left: `${startX}%`,
                  top: `${startY}%`,
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [0, 1, 0.5],
                  opacity: [0, 1, 0],
                  x: [(0), (50 - startX) + '%'],
                  y: [(0), (50 - startY) + '%'],
                }}
                transition={{
                  duration: 1.2 / themeSettings.animationSpeed,
                  delay: (i * 0.03) / themeSettings.animationSpeed,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            )
          })}
        </div>
      )}

      {/* Center orb that grows from tiny */}
      {(phase === 'orbGrow' || phase === 'orbPosition' || phase === 'complete') && (
        <motion.div
          className="relative"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ 
            scale: phase === 'orbGrow' ? [0, 0.3, 1] : 1,
            opacity: 1
          }}
          transition={{ 
            duration: 0.8 / themeSettings.animationSpeed,
            ease: [0.34, 1.56, 0.64, 1]
          }}
        >
          {/* Outer glow ring */}
          <motion.div
            className={`absolute -inset-12 rounded-full blur-3xl ${
              themeSettings.darkMode 
                ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'
                : 'bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400'
            }`}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
              rotate: 360,
            }}
            transition={{
              duration: 3 / themeSettings.animationSpeed,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
          
          {/* Core orb */}
          <motion.div
            className={`relative rounded-full backdrop-blur-sm ${
              themeSettings.darkMode 
                ? 'bg-gradient-to-br from-indigo-500/40 via-purple-500/40 to-pink-500/40'
                : 'bg-gradient-to-br from-indigo-400/30 via-purple-400/30 to-pink-400/30'
            } shadow-2xl`}
            style={{ width: 200, height: 200 }}
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 15 / themeSettings.animationSpeed,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <div className={`absolute inset-6 rounded-full bg-gradient-to-br ${
              themeSettings.darkMode 
                ? 'from-indigo-400 via-purple-400 to-pink-400'
                : 'from-indigo-500 via-purple-500 to-pink-500'
            } opacity-90`} />
            
            {/* Shimmer */}
            <motion.div
              className="absolute inset-8 rounded-full bg-gradient-to-br from-white/40 to-transparent"
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [0.95, 1.05, 0.95],
              }}
              transition={{
                duration: 2 / themeSettings.animationSpeed,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  )
}
