import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import type { ThemeColor } from '../types'

type CinematicIntroProps = {
  onComplete: () => void
  theme: ThemeColor
}

export function CinematicIntro({ onComplete, theme }: CinematicIntroProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete()
    }, 6000)
    return () => clearTimeout(timer)
  }, [onComplete])

  const particles = useMemo(() => {
    return [...Array(150)].map(() => {
      // Random polar coordinates for entry
      const angle = Math.random() * Math.PI * 2
      const radius = 500 + Math.random() * 900
      const startX = Math.cos(angle) * radius
      const startY = Math.sin(angle) * radius
      
      // Staggered timing for emergence (0-1s)
      const emergenceDelay = Math.random() * 0.6
      
      // Burst direction and distance
      const burstAngle = Math.random() * Math.PI * 2
      const burstDistance = 100 + Math.random() * 200
      const burstX = Math.cos(burstAngle) * burstDistance
      const burstY = Math.sin(burstAngle) * burstDistance
      
      return {
        startX,
        startY,
        emergenceDelay,
        burstX,
        burstY,
        size: 12 + Math.random() * 24
      }
    })
  }, [])

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      {/* 4-Phase Particle System */}
      <div className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
        {particles.map((particle, i) => (
          <motion.div
            key={`particle-${i}`}
            className="absolute rounded-full"
            style={{
              width: particle.size,
              height: particle.size,
              filter: 'blur(4px)',
              boxShadow: '0 0 30px rgba(139, 92, 246, 1), 0 0 60px rgba(59, 130, 246, 0.8), 0 0 90px rgba(34, 211, 238, 0.5)',
            }}
            initial={{
              x: particle.startX,
              y: particle.startY,
              opacity: 0,
              scale: 0.1,
              background: 'radial-gradient(circle, rgba(34, 211, 238, 1) 0%, rgba(59, 130, 246, 1) 50%, rgba(139, 92, 246, 0.6) 100%)',
            }}
            animate={{
              x: [particle.startX, 0, particle.burstX, particle.burstX],
              y: [particle.startY, 0, particle.burstY, particle.burstY],
              opacity: [0, 1, 1, 0],
              scale: [0.1, 1.6, 2.2, 0.1],
              background: [
                'radial-gradient(circle, rgba(34, 211, 238, 1) 0%, rgba(59, 130, 246, 1) 50%, rgba(139, 92, 246, 0.6) 100%)',
                'radial-gradient(circle, rgba(139, 92, 246, 1) 0%, rgba(167, 139, 250, 1) 50%, rgba(196, 181, 253, 0.8) 100%)',
                'radial-gradient(circle, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.95) 40%, rgba(224, 213, 255, 0.7) 100%)',
                'radial-gradient(circle, rgba(196, 181, 253, 0.6) 0%, rgba(167, 139, 250, 0.3) 100%)',
              ],
            }}
            transition={{
              duration: 6,
              times: [0, 0.583, 0.75, 1],
              delay: particle.emergenceDelay,
              ease: [[0.16, 1, 0.3, 1], [0.6, 0.04, 0.98, 0.34], 'easeOut'],
            }}
          />
        ))}
      </div>

      {/* Phase 3: Explosion Flare */}
      <motion.div
        className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
        initial={{ opacity: 0, scale: 0 }}
        animate={{
          opacity: [0, 0, 1, 0.4, 0],
          scale: [0, 0, 3.5, 5.5, 7.0],
        }}
        transition={{
          duration: 6,
          times: [0, 0.55, 0.67, 0.83, 1],
          ease: ['easeIn', 'easeOut', 'easeOut', 'easeOut'],
        }}
      >
        <div
          className="h-96 w-96 rounded-full"
          style={{
            filter: 'blur(80px)',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 1) 0%, rgba(200, 150, 255, 0.9) 20%, rgba(168, 85, 247, 0.6) 40%, rgba(139, 92, 246, 0.3) 60%, transparent 100%)',
          }}
        />
      </motion.div>


      <motion.div
        className="absolute inset-0 z-30 flex flex-col items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1 }}
      >
        <motion.div
          className="flex flex-col items-center"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.6, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div className="relative">
            <motion.h1
              className="text-8xl font-thin tracking-[0.3em] text-white sm:text-9xl"
              initial={{ letterSpacing: '0.1em', opacity: 0 }}
              animate={{ letterSpacing: '0.3em', opacity: 0.95 }}
              transition={{ delay: 1, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
              AI
            </motion.h1>
            <motion.div
              className="absolute -inset-6 -z-10 blur-3xl"
              style={{
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, rgba(59, 130, 246, 0.2) 50%, transparent 70%)',
              }}
              animate={{
                opacity: [0.3, 0.7, 0.3],
                scale: [0.9, 1.1, 0.9],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </motion.div>

          <motion.div
            className="relative mt-8 flex items-center gap-3"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            transition={{ delay: 2, duration: 1 }}
          >
            <motion.div
              className="h-px w-16 bg-gradient-to-r from-transparent to-white/30"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 2, duration: 0.8 }}
            />
            <motion.div
              className="h-1.5 w-1.5 rounded-full bg-white/60"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.6, 1, 0.6],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <motion.div
              className="h-px w-16 bg-gradient-to-l from-transparent to-white/30"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 2, duration: 0.8 }}
            />
          </motion.div>

          <motion.p
            className="mt-8 text-base font-extralight tracking-[0.5em] text-white/60 sm:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 3, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            ASSISTANT
          </motion.p>
        </motion.div>

        <motion.div
          className="absolute bottom-16 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 4, duration: 1 }}
        >
          <motion.div
            className="h-px w-24 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 4.2, duration: 0.6 }}
          />
          <motion.div className="text-[10px] font-light tracking-[0.35em] text-white/25">
            POWERED BY GPT-5
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}
