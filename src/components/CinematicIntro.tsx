import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import type { ThemeColor } from '../types'

type CinematicIntroProps = {
  onComplete: () => void
  theme: ThemeColor
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete()
    }, 6000)
    return () => clearTimeout(timer)
  }, [onComplete])

  const particles = useMemo(() => {
    return [...Array(80)].map((_, i) => {
      const angle = (i * Math.PI * 2) / 80
      const radius = 300 + Math.random() * 400
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      const delay = (i / 80) * 1.5
      const duration = 2 + Math.random() * 1
      
      return { x, y, delay, duration, size: 2 + Math.random() * 3 }
    })
  }, [])

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at ${50 + Math.cos((i * Math.PI * 2) / 12) * 30}% ${50 + Math.sin((i * Math.PI * 2) / 12) * 30}%, rgba(139,92,246,0.08) 0%, transparent 40%)`,
            }}
            animate={{
              opacity: [0, 0.6, 0],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0">
        <motion.div
          className="absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, rgba(59, 130, 246, 0.1) 40%, transparent 70%)',
          }}
          animate={{
            scale: [0.9, 1.1, 0.9],
            opacity: [0.5, 0.8, 0.5],
            rotate: [0, 360],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </div>

      <div className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
        {particles.map((particle, i) => (
          <motion.div
            key={`particle-${i}`}
            className="absolute rounded-full bg-gradient-to-r from-purple-400 to-blue-400"
            style={{
              width: particle.size,
              height: particle.size,
              filter: 'blur(0.5px)',
            }}
            initial={{
              x: particle.x,
              y: particle.y,
              opacity: 0,
              scale: 0,
            }}
            animate={{
              x: 0,
              y: 0,
              opacity: [0, 1, 0.8, 0],
              scale: [0, 1.2, 1, 0],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              ease: [0.25, 0.1, 0.25, 1],
            }}
          />
        ))}
      </div>

      <motion.div
        className="absolute left-0 top-0 z-20 h-full w-px bg-gradient-to-b from-transparent via-white/10 to-transparent"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      />
      <motion.div
        className="absolute right-0 top-0 z-20 h-full w-px bg-gradient-to-b from-transparent via-white/10 to-transparent"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: 0.4, duration: 0.8 }}
      />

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
