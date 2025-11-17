import { motion, useMotionValue, useSpring } from 'framer-motion'
import { createContext, useContext, ReactNode, useState, useCallback } from 'react'
import { CustomOrb } from './CustomOrb'

type OrbState = 'intro' | 'handoff' | 'docked'

type OrbHostContextType = {
  orbState: OrbState
  setOrbState: (state: OrbState) => void
  completeIntro: () => void
}

const OrbHostContext = createContext<OrbHostContextType | undefined>(undefined)

export function useOrbHost() {
  const context = useContext(OrbHostContext)
  if (!context) throw new Error('useOrbHost must be used within OrbHostProvider')
  return context
}

export function OrbHost({ children }: { children: ReactNode }) {
  const [orbState, setOrbState] = useState<OrbState>('intro')
  
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const scale = useMotionValue(1)
  const opacity = useMotionValue(1)

  const springConfig = { stiffness: 100, damping: 20 }
  const xSpring = useSpring(x, springConfig)
  const ySpring = useSpring(y, springConfig)
  const scaleSpring = useSpring(scale, springConfig)

  const completeIntro = useCallback(() => {
    setOrbState('handoff')
    
    // Position orb in top-center hero slot (where static icon was)
    setTimeout(() => {
      x.set(0) // Keep centered horizontally
      y.set(-window.innerHeight * 0.25) // Move to top quarter
      scale.set(0.15) // Scale to 150px (smaller, more appropriate for header)
    }, 100)
    
    // Transition to docked state
    setTimeout(() => {
      setOrbState('docked')
    }, 1200)
  }, [x, y, scale])

  const palette = {
    primary: '#6366f1',
    secondary: '#a855f7',
    accent: '#3b82f6'
  }

  return (
    <OrbHostContext.Provider value={{ orbState, setOrbState, completeIntro }}>
      <motion.div
        className="fixed inset-0 pointer-events-none z-30"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <motion.div
          style={{
            x: xSpring,
            y: ySpring,
            scale: scaleSpring,
            opacity: opacity,
          }}
        >
          <CustomOrb 
            size={1000} 
            palette={palette}
            enableParallax={orbState === 'docked'}
          />
        </motion.div>
      </motion.div>

      {children}
    </OrbHostContext.Provider>
  )
}
