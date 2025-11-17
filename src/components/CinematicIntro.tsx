import { motion } from 'framer-motion'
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
  const { themeSettings } = useOrb()
  const [stage, setStage] = useState(0)
  
  useEffect(() => {
    const speed = themeSettings.animationSpeed
    const timers = [
      setTimeout(() => setStage(1), 1500 / speed),
      setTimeout(() => setStage(2), 2500 / speed),
      setTimeout(() => setStage(3), 3500 / speed),
      setTimeout(() => onComplete(), 4000 / speed)
    ]
    return () => timers.forEach(t => clearTimeout(t))
  }, [onComplete, themeSettings.animationSpeed])
  
  return (
    <motion.div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br ${theme.bgGradient}`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 / themeSettings.animationSpeed }}
    >
      <motion.div
        className="flex flex-col items-center justify-center"
        animate={{
          scale: stage >= 1 ? 1 : 0.3,
          x: stage >= 3 ? 'calc(-50vw + 80px)' : '0%',
          y: stage >= 3 ? 'calc(-50vh + 80px)' : '0%'
        }}
        transition={{ duration: 0.8 / themeSettings.animationSpeed, ease: [0.4, 0, 0.2, 1] }}
      >
        <div 
          className="relative"
          style={{ 
            width: stage >= 3 ? '120px' : '280px',
            height: stage >= 3 ? '120px' : '280px',
            transition: `width ${0.8 / themeSettings.animationSpeed}s cubic-bezier(0.4, 0, 0.2, 1), height ${0.8 / themeSettings.animationSpeed}s cubic-bezier(0.4, 0, 0.2, 1)`
          }}
        >
          <Orb
            palette={orbPalette}
            animationSpeedHue={0.5}
          />
        </div>
        
        {stage >= 1 && stage < 3 && (
          <motion.div
            className="absolute top-1/2 mt-40 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 / themeSettings.animationSpeed }}
          >
            <h1 className="text-6xl font-light tracking-tight text-gray-900 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-700">
              AI Assistant
            </h1>
            <motion.div
              className="mt-2 h-1 w-32 mx-auto rounded-full bg-gradient-to-r from-purple-600/0 via-purple-600 to-purple-600/0"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 128, opacity: 1 }}
              transition={{ 
                delay: 0.3 / themeSettings.animationSpeed, 
                duration: 0.6 / themeSettings.animationSpeed 
              }}
            />
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}
