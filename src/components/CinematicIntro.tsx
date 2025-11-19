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
  const [phase, setPhase] = useState<'initial' | 'orbAppear' | 'orbFloat' | 'complete'>('initial')
  
  const hue = useMotionValue(0)
  const rotate = useTransform(hue, [0, 360], ['0deg', '360deg'])
  
  useEffect(() => {
    // Animate hue rotation for color shift
    const controls = animate(hue, 360, {
      duration: 8,
      repeat: Infinity,
      ease: 'linear'
    })
    
    return controls.stop
  }, [hue])
  
  useEffect(() => {
    // Phase 1: Initial fade in (200ms)
    const initialTimer = setTimeout(() => {
      setPhase('orbAppear')
    }, 200)

    // Phase 2: Orb appears with scale + bounce (900ms)
    const orbAppearTimer = setTimeout(() => {
      setPhase('orbFloat')
      completeIntro()
    }, 1100)

    // Phase 3: Orb floats briefly (500ms)
    const floatTimer = setTimeout(() => {
      setPhase('complete')
    }, 1600)

    // Phase 4: Complete transition (300ms fade out)
    const completeTimer = setTimeout(() => {
      onComplete()
    }, 1900)
    
    return () => {
      clearTimeout(initialTimer)
      clearTimeout(orbAppearTimer)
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
      {/* Premium ambient glow - subtle and iOS-like */}
      {(phase === 'orbAppear' || phase === 'orbFloat' || phase === 'complete') && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <div className={`absolute w-[500px] h-[500px] rounded-full blur-[120px] ${
            themeSettings.darkMode 
              ? 'bg-gradient-to-br from-purple-600/30 via-indigo-600/20 to-violet-600/30'
              : 'bg-gradient-to-br from-purple-400/25 via-indigo-400/15 to-violet-400/25'
          }`} />
        </motion.div>
      )}

      {/* Single premium purple CSS orb */}
      {(phase === 'orbAppear' || phase === 'orbFloat' || phase === 'complete') && (
        <motion.div
          className="relative z-10"
          initial={{ scale: 0, opacity: 0, y: 20 }}
          animate={{ 
            scale: phase === 'orbAppear' ? [0, 1.15, 1] : 1,
            opacity: 1,
            y: phase === 'orbFloat' || phase === 'complete' ? [20, 0, -5, 0] : 20
          }}
          transition={{ 
            scale: {
              duration: 0.9,
              ease: [0.34, 1.56, 0.64, 1],
              times: [0, 0.6, 1]
            },
            opacity: {
              duration: 0.4,
              ease: 'easeOut'
            },
            y: {
              duration: 1.5,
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

          {/* Floating sparkle particles */}
          {[...Array(12)].map((_, i) => {
            const angle = (i / 12) * Math.PI * 2
            const radius = 140
            const x = Math.cos(angle) * radius
            const y = Math.sin(angle) * radius
            
            return (
              <motion.div
                key={i}
                className={`absolute w-1.5 h-1.5 rounded-full ${
                  themeSettings.darkMode ? 'bg-purple-300' : 'bg-purple-400'
                }`}
                style={{
                  left: '50%',
                  top: '50%',
                }}
                initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 0.8, 0],
                  x: [0, x],
                  y: [0, y],
                }}
                transition={{
                  duration: 1.5,
                  delay: 0.4 + (i * 0.05),
                  ease: 'easeOut',
                }}
              />
            )
          })}
        </motion.div>
      )}
    </motion.div>
  )
}
