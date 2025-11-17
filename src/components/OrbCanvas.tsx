import { memo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Orb } from 'react-ai-orb'
import type { OrbPalette, OrbSettings } from '../types'

type OrbCanvasProps = {
  palette: OrbPalette
  orbSettings: OrbSettings
}

export const OrbCanvas = memo(function OrbCanvas({ palette, orbSettings }: OrbCanvasProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20
      })
    }
    
    if (orbSettings.enabled) {
      window.addEventListener('mousemove', handleMouseMove)
    }
    
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [orbSettings.enabled])

  if (!orbSettings.enabled) {
    return null
  }

  return (
    <motion.div 
      className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center"
      style={{ 
        opacity: orbSettings.opacity,
        mixBlendMode: 'normal',
        x: mousePosition.x,
        y: mousePosition.y
      }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      <div className="w-[800px] h-[800px] flex items-center justify-center">
        <Orb
          palette={palette}
          animationSpeedHue={orbSettings.speed}
        />
      </div>
    </motion.div>
  )
})
