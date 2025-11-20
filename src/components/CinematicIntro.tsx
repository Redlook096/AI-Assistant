import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useOrb } from '../contexts/OrbContext'
import { useOrbHost } from './OrbHost'

type CinematicIntroProps = {
  onComplete: () => void
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { themeSettings } = useOrb()
  const { completeIntro } = useOrbHost()
  const [phase, setPhase] = useState<'initial' | 'particles' | 'orbGrow' | 'orbFloat' | 'complete'>('initial')
  
  const hue = useMotionValue(0)
  const rotate = useTransform(hue, [0, 360], ['0deg', '360deg'])
  
  useEffect(() => {
    // Animate hue rotation for color shift
    const controls = animate(hue, 360, {
      duration: 6,
      repeat: Infinity,
      ease: 'linear'
    })
    
    return controls.stop
  }, [hue])
  
  useEffect(() => {
    // Phase 1: Initial fade in (100ms)
    const initialTimer = setTimeout(() => {
      setPhase('particles')
    }, 100)

    // Phase 2: Particles appear (400ms)
    const particlesTimer = setTimeout(() => {
      setPhase('orbGrow')
    }, 500)

    // Phase 3: Orb grows with AI effect (800ms)
    const orbGrowTimer = setTimeout(() => {
      setPhase('orbFloat')
      completeIntro()
    }, 1300)

    // Phase 4: Orb floats briefly (400ms)
    const floatTimer = setTimeout(() => {
      setPhase('complete')
    }, 1700)

    // Phase 5: Complete transition (300ms fade out)
    const completeTimer = setTimeout(() => {
      onComplete()
    }, 2000)
    
    return () => {
      clearTimeout(initialTimer)
      clearTimeout(particlesTimer)
      clearTimeout(orbGrowTimer)
      clearTimeout(floatTimer)
      clearTimeout(completeTimer)
    }
  }, [completeIntro, onComplete])
  
  return (
    <motion.div 
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        themeSettings.darkMode 
          ? 'bg-black/95' 
          : 'bg-white/95'
      }`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* AI Particle Field - Appears first */}
      {(phase === 'particles' || phase === 'orbGrow' || phase === 'orbFloat' || phase === 'complete') && (
        <motion.div className="absolute inset-0 flex items-center justify-center">
          {[...Array(24)].map((_, i) => {
            const angle = (i / 24) * Math.PI * 2
            const radius = 200 + Math.random() * 150
            const x = Math.cos(angle) * radius
            const y = Math.sin(angle) * radius
            const delay = i * 0.02
            
            return (
              <motion.div
                key={i}
                className={`absolute w-1 h-1 rounded-full ${
                  themeSettings.darkMode ? 'bg-indigo-400' : 'bg-indigo-500'
                }`}
                style={{
                  left: '50%',
                  top: '50%',
                  boxShadow: themeSettings.darkMode 
                    ? '0 0 8px rgba(129, 140, 248, 0.8)' 
                    : '0 0 8px rgba(99, 102, 241, 0.8)'
                }}
                initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
                animate={{
                  scale: phase === 'particles' ? [0, 1.5, 1] : phase === 'orbGrow' ? [1, 0] : 0,
                  opacity: phase === 'particles' ? [0, 1, 0.8] : phase === 'orbGrow' ? [0.8, 0] : 0,
                  x: phase === 'particles' ? [0, x * 0.3, x * 0.5] : phase === 'orbGrow' ? [x * 0.5, 0] : 0,
                  y: phase === 'particles' ? [0, y * 0.3, y * 0.5] : phase === 'orbGrow' ? [y * 0.5, 0] : 0,
                }}
                transition={{
                  duration: phase === 'particles' ? 0.8 : 0.5,
                  delay: delay,
                  ease: [0.34, 1.56, 0.64, 1]
                }}
              />
            )
          })}
        </motion.div>
      )}

      {/* Premium ambient glow - subtle and iOS-like */}
      {(phase === 'orbGrow' || phase === 'orbFloat' || phase === 'complete') && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <motion.div 
            className={`absolute w-[500px] h-[500px] rounded-full blur-[140px] ${
              themeSettings.darkMode 
                ? 'bg-gradient-to-br from-purple-600/40 via-indigo-600/30 to-violet-600/40'
                : 'bg-gradient-to-br from-purple-400/30 via-indigo-400/20 to-violet-400/30'
            }`}
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.7, 0.9, 0.7],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.div>
      )}

      {/* Single premium purple CSS orb with AI energy effect */}
      {(phase === 'orbGrow' || phase === 'orbFloat' || phase === 'complete') && (
        <motion.div
          className="relative z-10"
          initial={{ scale: 0, opacity: 0, y: 0 }}
          animate={{ 
            scale: phase === 'orbGrow' ? [0, 1.2, 1] : 1,
            opacity: phase === 'orbGrow' || phase === 'orbFloat' || phase === 'complete' ? 1 : 0,
            y: phase === 'orbFloat' || phase === 'complete' ? [0, -8, 0] : 0
          }}
          transition={{ 
            scale: {
              duration: 0.7,
              ease: [0.34, 1.56, 0.64, 1],
              times: [0, 0.7, 1]
            },
            opacity: {
              duration: 0.3,
              ease: 'easeOut'
            },
            y: {
              duration: 2,
              ease: 'easeInOut',
              repeat: phase === 'orbFloat' || phase === 'complete' ? Infinity : 0,
              repeatType: 'reverse'
            }
          }}
        >
          {/* Outer glow rings - iOS style */}
          <motion.div
            className="absolute -inset-16 rounded-full"
            style={{
              background: themeSettings.darkMode 
                ? 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, rgba(99, 102, 241, 0.2) 40%, transparent 70%)'
                : 'radial-gradient(circle, rgba(139, 92, 246, 0.3) 0%, rgba(99, 102, 241, 0.15) 40%, transparent 70%)',
              filter: 'blur(30px)',
              rotate
            }}
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.6, 0.8, 0.6],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          
          {/* Main orb container */}
          <motion.div
            className="relative rounded-full backdrop-blur-sm shadow-2xl"
            style={{ width: 180, height: 180 }}
          >
            {/* Gradient orb core - Purple theme */}
            <motion.div
              className={`absolute inset-0 rounded-full ${
                themeSettings.darkMode 
                  ? 'bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-600'
                  : 'bg-gradient-to-br from-purple-400 via-violet-400 to-indigo-500'
              }`}
              style={{ rotate }}
              animate={{
                scale: [1, 1.02, 1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            
            {/* Inner gradient layer */}
            <motion.div
              className="absolute inset-3 rounded-full bg-gradient-to-br from-purple-300/40 via-transparent to-transparent"
              animate={{
                opacity: [0.4, 0.7, 0.4],
                rotate: 360,
              }}
              transition={{
                opacity: {
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
                rotate: {
                  duration: 10,
                  repeat: Infinity,
                  ease: 'linear',
                }
              }}
            />
            
            {/* Shimmer highlight - iOS glassmorphism */}
            <motion.div
              className="absolute inset-6 rounded-full bg-gradient-to-br from-white/60 via-white/30 to-transparent"
              animate={{
                opacity: [0.5, 0.8, 0.5],
                scale: [0.95, 1.05, 0.95],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Subtle edge glow */}
            <div className={`absolute inset-0 rounded-full ${
              themeSettings.darkMode 
                ? 'shadow-[0_0_60px_rgba(139,92,246,0.5),inset_0_0_30px_rgba(255,255,255,0.1)]'
                : 'shadow-[0_0_60px_rgba(139,92,246,0.4),inset_0_0_30px_rgba(255,255,255,0.3)]'
            }`} />
          </motion.div>

          {/* Energy ring pulses */}
          {[0, 1, 2].map((ringIndex) => (
            <motion.div
              key={`ring-${ringIndex}`}
              className={`absolute rounded-full border ${
                themeSettings.darkMode 
                  ? 'border-indigo-400/40' 
                  : 'border-indigo-500/40'
              }`}
              style={{
                width: 180,
                height: 180,
                left: '50%',
                top: '50%',
                marginLeft: -90,
                marginTop: -90,
              }}
              initial={{ scale: 1, opacity: 0 }}
              animate={{
                scale: [1, 2.5, 3],
                opacity: [0, 0.6, 0],
              }}
              transition={{
                duration: 2,
                delay: ringIndex * 0.4,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            />
          ))}

          {/* Orbital sparkle particles */}
          {[...Array(16)].map((_, i) => {
            const angle = (i / 16) * Math.PI * 2
            const radius = 130
            
            return (
              <motion.div
                key={i}
                className={`absolute w-1.5 h-1.5 rounded-full ${
                  themeSettings.darkMode ? 'bg-indigo-300' : 'bg-indigo-400'
                }`}
                style={{
                  left: '50%',
                  top: '50%',
                  boxShadow: themeSettings.darkMode 
                    ? '0 0 6px rgba(165, 180, 252, 0.9)' 
                    : '0 0 6px rgba(129, 140, 248, 0.9)'
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  x: [0, Math.cos(angle + hue.get() / 100) * radius],
                  y: [0, Math.sin(angle + hue.get() / 100) * radius],
                  scale: [0, 1.2, 0.8],
                  opacity: [0, 1, 0.6],
                }}
                transition={{
                  duration: 1.2,
                  delay: 0.5 + (i * 0.04),
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut',
                }}
              />
            )
          })}
        </motion.div>
      )}
    </motion.div>
  )
}
