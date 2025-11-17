import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Orb } from 'react-ai-orb'
import type { ThemeColor } from '../types'

type CinematicIntroProps = {
  onComplete: () => void
  theme: ThemeColor
}

export function CinematicIntro({ onComplete, theme }: CinematicIntroProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete()
    }, 4000)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <motion.div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${theme.bgGradient}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-600/20 via-transparent to-transparent" />
      
      <div className="absolute inset-0">
        {[...Array(50)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-white"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.1, 0.8, 0.1],
              scale: [0.5, 1.2, 0.5],
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <motion.div
        className="relative z-10"
        initial={{ scale: 0, rotate: -180, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        exit={{
          x: -window.innerWidth / 2 + 40,
          y: -window.innerHeight / 2 + 80,
          scale: 0.4,
          opacity: 1,
          transition: {
            duration: 0.8,
            ease: [0.6, 0.01, 0.05, 0.95],
          },
        }}
        transition={{
          delay: 0.2,
          duration: 1.2,
          ease: [0.6, -0.05, 0.01, 0.99],
        }}
      >
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
          }}
          exit={{
            opacity: 0,
            transition: {
              duration: 0.3,
              delay: 0.5,
            },
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <Orb size={2.5} animationSpeedBase={0.5} />
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute flex flex-col items-center"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ opacity: 0, y: -50 }}
        transition={{ delay: 1, duration: 0.8 }}
      >
        <h1 className="bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-6xl font-thin tracking-[0.2em] text-transparent sm:text-7xl">
          AI
        </h1>
        <motion.div
          className="mt-2 h-0.5 w-24 bg-gradient-to-r from-transparent via-white to-transparent sm:w-32"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.6, duration: 0.6 }}
        />
        <motion.p
          className="mt-4 text-base font-light tracking-[0.3em] text-purple-200 sm:text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.6 }}
        >
          ASSISTANT
        </motion.p>
      </motion.div>

      <motion.div
        className="absolute bottom-8 text-[10px] tracking-widest text-purple-300/50 sm:bottom-10 sm:text-xs"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ delay: 2.5, duration: 0.6 }}
      >
        POWERED BY GPT-5
      </motion.div>
    </motion.div>
  )
}
