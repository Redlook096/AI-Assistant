import { createContext, useContext, ReactNode, useState, useCallback, useEffect } from 'react'
import { useOrb } from '../contexts/OrbContext'

type OrbState = 'intro' | 'handoff' | 'docked'

type OrbHostContextType = {
  orbState: OrbState
  setOrbState: (state: OrbState) => void
  completeIntro: () => void
}

const OrbHostContext = createContext<OrbHostContextType | undefined>(undefined)

// eslint-disable-next-line react-refresh/only-export-components
export function useOrbHost() {
  const context = useContext(OrbHostContext)
  if (!context) throw new Error('useOrbHost must be used within OrbHostProvider')
  return context
}

export function OrbHost({ children }: { children: ReactNode }) {
  const { showOrb } = useOrb()
  const [orbState, setOrbState] = useState<OrbState>('docked')
  const [currentMode, setCurrentMode] = useState<string>('chat')

  useEffect(() => {
    const handleModeChange = (e: CustomEvent) => {
      setCurrentMode(e.detail.mode)
    }
    window.addEventListener('modeChange' as any, handleModeChange)
    return () => window.removeEventListener('modeChange' as any, handleModeChange)
  }, [])

  const completeIntro = useCallback(() => {
    setOrbState('handoff')
    
    // Transition to docked state
    setTimeout(() => {
      setOrbState('docked')
    }, 1200)
  }, [])

  // Auto-transition to docked if intro is skipped
  useEffect(() => {
    const timer = setTimeout(() => {
      if (orbState === 'intro') {
        completeIntro()
      }
    }, 4000) // Longer than intro duration to act as fallback only
    
    return () => clearTimeout(timer)
  }, [orbState, completeIntro])

  // Simple palette (darker, professional)
  const palette = { primary: '#334155', secondary: '#312e81', accent: '#1e293b' }

  return (
    <OrbHostContext.Provider value={{ orbState, setOrbState, completeIntro }}>
      {children}
      
      {/* Lightweight CSS orb only on chat home screen */}
      {currentMode === 'chat' && showOrb && (
        <div 
          className="fixed inset-0 pointer-events-none z-30 flex items-center justify-center"
          style={{ animation: 'fadeIn 0.4s ease-out forwards' }}
        >
          <div
            className="orb-float"
            style={{
              width: 420,
              height: 420,
              borderRadius: '50%',
              filter: 'blur(20px)',
              background: `radial-gradient(50% 50% at 50% 50%, ${palette.secondary} 0%, ${palette.primary} 55%, ${palette.accent} 100%)`,
              opacity: 0.85,
              transform: 'translateY(-28vh)' // Fixed position to match "docked" state
            }}
          />
          <style>{`
            @keyframes orbFloat {
              0%, 100% { transform: translateY(-28vh) scale(1); }
              50% { transform: translateY(-28vh) scale(1.02); }
            }
            .orb-float {
              animation: orbFloat 8s ease-in-out infinite;
              will-change: transform;
            }
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
          `}</style>
        </div>
      )}
    </OrbHostContext.Provider>
  )
}
