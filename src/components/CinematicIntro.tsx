import { motion, AnimatePresence } from 'framer-motion'
import { Orb } from 'react-ai-orb'
import { useState, useEffect } from 'react'
import { useOrb } from '../contexts/OrbContext'
import type { OrbPalette, ThemeColor } from '../types'

type CinematicIntroProps = {
  onComplete: () => void
  theme: ThemeColor
  orbPalette: OrbPalette
}

export function CinematicIntro({ onComplete, theme, orbPalette }: CinematicIntroProps) {
  const { themeSettings, orbSettings } = useOrb()
  const [stage, setStage] = useState(0)
  
  useEffect(() => {
    const speed = themeSettings.animationSpeed
    const timers = [
      setTimeout(() => setStage(1), 800 / speed),     // Orb appears
      setTimeout(() => setStage(2), 2200 / speed),    // Show text
      setTimeout(() => setStage(3), 3500 / speed),    // Side orbs slide in (earlier)
      setTimeout(() => setStage(4), 4800 / speed),    // Hide text
      setTimeout(() => onComplete(), 5500 / speed)    // Complete (orbs stay visible)
    ]
    return () => timers.forEach(t => clearTimeout(t))
  }, [onComplete, themeSettings.animationSpeed])
  
  return (
    <motion.div 
      className={`fixed inset-0 z-50 bg-gradient-to-br ${theme.bgGradient} overflow-hidden`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 / themeSettings.animationSpeed }}
    >
      {/* Left Orb - Fades in at stage 3 */}
      <AnimatePresence>
        {stage >= 3 && (
          <motion.div
            className="absolute left-0 top-1/2 -translate-y-1/2"
            initial={{ opacity: 0, x: 200 }}
            animate={{ opacity: orbSettings.opacity * 0.8, x: 0 }}
            transition={{ 
              duration: 1.2 / themeSettings.animationSpeed,
              ease: [0.4, 0, 0.2, 1]
            }}
          >
            <div className="w-[600px] h-[600px] -ml-[200px]">
              <Orb
                palette={orbPalette}
                animationSpeedHue={orbSettings.speed * 0.8}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center Orb - Always visible, grows */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{
          scale: stage >= 1 ? 1 : 0.3,
          opacity: stage >= 1 ? orbSettings.opacity : 0
        }}
        transition={{ 
          duration: 0.8 / themeSettings.animationSpeed,
          ease: [0.4, 0, 0.2, 1]
        }}
      >
        <div className="w-[1000px] h-[1000px]">
          <Orb
            palette={orbPalette}
            animationSpeedHue={orbSettings.speed}
          />
        </div>
      </motion.div>

      {/* Right Orb - Fades in at stage 3 */}
      <AnimatePresence>
        {stage >= 3 && (
          <motion.div
            className="absolute right-0 top-1/2 -translate-y-1/2"
            initial={{ opacity: 0, x: -200 }}
            animate={{ opacity: orbSettings.opacity * 0.8, x: 0 }}
            transition={{ 
              duration: 1.2 / themeSettings.animationSpeed,
              ease: [0.4, 0, 0.2, 1]
            }}
          >
            <div className="w-[600px] h-[600px] -mr-[200px]">
              <Orb
                palette={orbPalette}
                animationSpeedHue={orbSettings.speed * 0.8}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Wordmark - Appears and fades */}
      <AnimatePresence>
        {stage >= 2 && stage < 4 && (
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-[320px] text-center z-10"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.8 / themeSettings.animationSpeed }}
          >
            <h1 className="text-8xl font-light tracking-tight text-gray-900">
              AI Assistant
            </h1>
            <motion.div
              className="mt-4 h-1.5 w-48 mx-auto rounded-full bg-gradient-to-r from-indigo-600/0 via-indigo-600 to-indigo-600/0"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 192, opacity: 1 }}
              transition={{ 
                delay: 0.3 / themeSettings.animationSpeed, 
                duration: 1.0 / themeSettings.animationSpeed 
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
