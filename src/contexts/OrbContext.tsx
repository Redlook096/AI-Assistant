import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { OrbSettings } from '../types'

type OrbContextType = {
  orbSettings: OrbSettings
  setOrbSettings: (settings: Partial<OrbSettings>) => void
}

const OrbContext = createContext<OrbContextType | undefined>(undefined)

const DEFAULT_ORB_SETTINGS: OrbSettings = {
  enabled: true,
  speed: 0.5,
  opacity: 0.4,
  preset: 'theme'
}

const loadSettings = (): OrbSettings => {
  if (typeof window === 'undefined') {
    return DEFAULT_ORB_SETTINGS
  }
  try {
    const saved = localStorage.getItem('orbSettings')
    return saved ? JSON.parse(saved) : DEFAULT_ORB_SETTINGS
  } catch {
    return DEFAULT_ORB_SETTINGS
  }
}

export function OrbProvider({ children }: { children: ReactNode }) {
  const [orbSettings, setOrbSettingsState] = useState<OrbSettings>(() => loadSettings())

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('orbSettings', JSON.stringify(orbSettings))
    }
  }, [orbSettings])

  const setOrbSettings = (settings: Partial<OrbSettings>) => {
    setOrbSettingsState(prev => ({ ...prev, ...settings }))
  }

  return (
    <OrbContext.Provider value={{ orbSettings, setOrbSettings }}>
      {children}
    </OrbContext.Provider>
  )
}

export function useOrb() {
  const context = useContext(OrbContext)
  if (!context) {
    throw new Error('useOrb must be used within OrbProvider')
  }
  return context
}
