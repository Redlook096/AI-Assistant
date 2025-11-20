import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState, useRef } from 'react'
import { useOrb } from '../contexts/OrbContext'
import { useOrbHost } from './OrbHost'
import { Sparkles, Zap, Brain, Code } from 'lucide-react'

type CinematicIntroProps = {
  onComplete: () => void
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { themeSettings } = useOrb()
  const { completeIntro } = useOrbHost()
  const [stage, setStage] = useState(0)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    if (stage === 0) {
      timeoutRef.current = setTimeout(() => setStage(1), 800)
    } else if (stage === 1) {
      timeoutRef.current = setTimeout(() => setStage(2), 1200)
    } else if (stage === 2) {
      timeoutRef.current = setTimeout(() => {
        completeIntro()
        setTimeout(() => onComplete(), 600)
      }, 1500)
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [stage, completeIntro, onComplete])
  
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 2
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
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className={`absolute rounded-full ${
            themeSettings.darkMode ? 'bg-purple-400' : 'bg-purple-500'
          }`}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: [0, 0.6, 0],
            scale: [0, 1, 0],
            y: [0, -30, -60]
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeOut"
          }}
        />
      ))}

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <motion.div
            className="absolute inset-0 blur-3xl"
            animate={{
              background: [
                'radial-gradient(circle, rgba(147, 51, 234, 0.3) 0%, rgba(79, 70, 229, 0.2) 50%, transparent 100%)',
                'radial-gradient(circle, rgba(79, 70, 229, 0.3) 0%, rgba(147, 51, 234, 0.2) 50%, transparent 100%)',
                'radial-gradient(circle, rgba(147, 51, 234, 0.3) 0%, rgba(79, 70, 229, 0.2) 50%, transparent 100%)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      </div>

      <motion.div
        className="relative z-10 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <AnimatePresence mode="wait">
          {stage === 0 && (
            <motion.div
              key="stage1"
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 1.1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.2, 1]
                }}
                transition={{ 
                  rotate: { duration: 3, repeat: Infinity, ease: "linear" },
                  scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }}
                className="mb-6"
              >
                <Sparkles className={`w-20 h-20 ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-600'}`} strokeWidth={1.5} />
              </motion.div>
              <motion.h1
                className={`text-6xl md:text-7xl font-black tracking-tight ${
                  themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                }`}
                style={{
                  backgroundImage: themeSettings.darkMode
                    ? 'linear-gradient(135deg, #ffffff 0%, #a78bfa 50%, #ec4899 100%)'
                    : 'linear-gradient(135deg, #111827 0%, #6366f1 50%, #8b5cf6 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Genesis
              </motion.h1>
            </motion.div>
          )}

          {stage === 1 && (
            <motion.div
              key="stage2"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <div className="flex items-center gap-6 mb-8">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0 }}
                >
                  <Brain className={`w-12 h-12 ${themeSettings.darkMode ? 'text-blue-400' : 'text-blue-600'}`} strokeWidth={1.5} />
                </motion.div>
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                >
                  <Zap className={`w-12 h-12 ${themeSettings.darkMode ? 'text-yellow-400' : 'text-yellow-600'}`} strokeWidth={1.5} />
                </motion.div>
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                >
                  <Code className={`w-12 h-12 ${themeSettings.darkMode ? 'text-green-400' : 'text-green-600'}`} strokeWidth={1.5} />
                </motion.div>
              </div>
              <motion.h1
                className={`text-7xl md:text-8xl font-black tracking-tight ${
                  themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                }`}
                style={{
                  backgroundImage: themeSettings.darkMode
                    ? 'linear-gradient(135deg, #ffffff 0%, #a78bfa 50%, #ec4899 100%)'
                    : 'linear-gradient(135deg, #111827 0%, #6366f1 50%, #8b5cf6 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Genesis AI
              </motion.h1>
              <motion.p
                className={`mt-4 text-xl ${themeSettings.darkMode ? 'text-purple-300' : 'text-purple-700'}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                The Future of Intelligence
              </motion.p>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="stage3"
              initial={{ opacity: 0, scale: 1.2 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <motion.div
                className="relative mb-8"
                animate={{ 
                  rotate: 360,
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                <div className={`w-32 h-32 rounded-full border-4 ${
                  themeSettings.darkMode ? 'border-purple-500/30' : 'border-purple-600/30'
                }`} />
                <motion.div 
                  className={`absolute top-0 left-0 w-32 h-32 rounded-full border-4 border-transparent ${
                    themeSettings.darkMode ? 'border-t-purple-400' : 'border-t-purple-600'
                  }`}
                  animate={{ rotate: -360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
              </motion.div>
              <motion.h1
                className={`text-8xl md:text-9xl font-black tracking-tight ${
                  themeSettings.darkMode ? 'text-white' : 'text-gray-900'
                }`}
                style={{
                  backgroundImage: themeSettings.darkMode
                    ? 'linear-gradient(135deg, #ffffff 0%, #a78bfa 50%, #ec4899 100%)'
                    : 'linear-gradient(135deg, #111827 0%, #6366f1 50%, #8b5cf6 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                Genesis AI
              </motion.h1>
              <motion.div
                className="mt-6 flex gap-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                {['Think', 'Create', 'Transform'].map((word, i) => (
                  <motion.span
                    key={word}
                    className={`text-lg font-semibold ${themeSettings.darkMode ? 'text-purple-400' : 'text-purple-600'}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: [0.5, 1, 0.5], x: 0 }}
                    transition={{
                      opacity: { duration: 2, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" },
                      x: { duration: 0.4, delay: i * 0.1 }
                    }}
                  >
                    {word}
                  </motion.span>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
