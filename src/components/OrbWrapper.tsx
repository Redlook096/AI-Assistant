import { memo } from 'react'
import { Orb } from 'react-ai-orb'
import type { OrbPalette } from '../types'

type OrbWrapperProps = {
  size: number
  palette: OrbPalette
  scale?: number
  animationSpeedBase?: number
  animationSpeedHue?: number
  mainOrbHueAnimation?: boolean
}

const defaultPalette: OrbPalette = {
  mainBgStart: '#1e1b4b',
  mainBgEnd: '#312e81',
  shadowColor1: '#7c3aed',
  shadowColor2: '#3b82f6',
  shadowColor3: '#6366f1',
  shadowColor4: '#4c1d95',
  shapeAStart: '#7c3aed',
  shapeAEnd: '#a78bfa',
  shapeBStart: '#3b82f6',
  shapeBMiddle: '#60a5fa',
  shapeBEnd: '#93c5fd',
  shapeCStart: '#6366f1',
  shapeCMiddle: '#818cf8',
  shapeCEnd: '#a5b4fc',
  shapeDStart: '#4c1d95',
  shapeDMiddle: '#6d28d9',
  shapeDEnd: '#8b5cf6',
}

function OrbWrapperComponent({
  size,
  palette,
  scale,
  animationSpeedBase = 0.8,
  animationSpeedHue = 0.5,
  mainOrbHueAnimation = false,
}: OrbWrapperProps) {
  const integerSize = Math.floor(size)
  const safePalette = palette || defaultPalette

  const content = (
    <Orb
      size={integerSize}
      palette={safePalette}
      animationSpeedBase={animationSpeedBase}
      animationSpeedHue={animationSpeedHue}
      mainOrbHueAnimation={mainOrbHueAnimation}
    />
  )

  if (scale !== undefined && scale !== 1) {
    return (
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}>
        {content}
      </div>
    )
  }

  return content
}

export const OrbWrapper = memo(OrbWrapperComponent)
