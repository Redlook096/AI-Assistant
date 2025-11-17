import { memo } from 'react'
import { Orb } from 'react-ai-orb'
import type { OrbPalette, OrbSettings } from '../types'

type OrbCanvasProps = {
  palette: OrbPalette
  orbSettings: OrbSettings
}

export const OrbCanvas = memo(function OrbCanvas({ palette, orbSettings }: OrbCanvasProps) {
  if (!orbSettings.enabled) {
    return null
  }

  return (
    <div 
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ 
        opacity: orbSettings.opacity,
        mixBlendMode: 'normal'
      }}
    >
      <Orb
        palette={palette}
        animationSpeedHue={orbSettings.speed}
      />
    </div>
  )
})
