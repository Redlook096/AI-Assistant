import { motion } from 'framer-motion'
import type { OrbPalette } from '../types'

type CustomOrbProps = {
  size?: number
  palette: OrbPalette
  className?: string
}

export function CustomOrb({ size = 1, palette, className = '' }: CustomOrbProps) {
  const baseSize = 280
  const actualSize = baseSize * size

  return (
    <div
      className={`relative ${className}`}
      style={{
        width: actualSize,
        height: actualSize,
      }}
    >
      <div className="absolute inset-0 rounded-full overflow-hidden">
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${palette.mainBgStart} 0%, ${palette.mainBgEnd} 45%, ${palette.shadowColor4} 100%)`,
          }}
          animate={{
            scale: [1, 1.02, 1],
            opacity: [1, 0.98, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${palette.shapeAStart}dd 0%, ${palette.shapeAEnd}99 25%, ${palette.shapeBMiddle}66 50%, transparent 100%)`,
          }}
          animate={{
            scale: [1, 1.04, 1],
            opacity: [0.7, 0.85, 0.7],
          }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 60% 35%, ${palette.shapeBStart}cc 0%, ${palette.shapeBEnd}80 35%, transparent 70%)`,
          }}
          animate={{
            opacity: [0.65, 0.8, 0.65],
            scale: [1, 1.03, 1],
          }}
          transition={{
            duration: 2.9,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.4,
          }}
        />

        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 40% 60%, ${palette.shapeCStart}b3 0%, ${palette.shapeCMiddle}66 40%, ${palette.shapeCEnd}33 70%, transparent 100%)`,
          }}
          animate={{
            opacity: [0.6, 0.75, 0.6],
          }}
          transition={{
            duration: 3.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.2,
          }}
        />

        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 55% 55%, ${palette.shapeDStart}99 0%, ${palette.shapeDMiddle}66 30%, ${palette.shapeDEnd}33 60%, transparent 100%)`,
            mixBlendMode: 'overlay',
          }}
          animate={{
            opacity: [0.4, 0.6, 0.4],
            scale: [0.98, 1.02, 0.98],
          }}
          transition={{
            duration: 4.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        <motion.div
          className="absolute inset-0 rounded-full blur-md"
          style={{
            background: `radial-gradient(circle at 50% 70%, ${palette.shadowColor1}b3 0%, ${palette.shadowColor2}66 30%, ${palette.shadowColor3}4d 55%, ${palette.shadowColor4}33 75%, transparent 100%)`,
          }}
          animate={{
            opacity: [0.5, 0.7, 0.5],
            scale: [0.96, 1.03, 0.96],
          }}
          transition={{
            duration: 2.7,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.6,
          }}
        />

        <motion.div
          className="absolute rounded-full blur-lg"
          style={{
            width: '35%',
            height: '35%',
            left: '18%',
            top: '22%',
            background: `radial-gradient(circle, ${palette.shapeAStart}cc 0%, ${palette.shapeAEnd}66 50%, transparent 100%)`,
          }}
          animate={{
            x: [0, 12, 0],
            y: [0, -8, 0],
            opacity: [0.35, 0.55, 0.35],
          }}
          transition={{
            duration: 5.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        <motion.div
          className="absolute rounded-full blur-xl"
          style={{
            width: '28%',
            height: '28%',
            left: '58%',
            top: '48%',
            background: `radial-gradient(circle, ${palette.shapeBStart}b3 0%, ${palette.shapeBMiddle}66 60%, transparent 100%)`,
          }}
          animate={{
            x: [0, -8, 0],
            y: [0, 6, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4.8,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1.2,
          }}
        />

        <motion.div
          className="absolute rounded-full blur-lg"
          style={{
            width: '22%',
            height: '22%',
            left: '65%',
            top: '25%',
            background: `radial-gradient(circle, ${palette.shapeCMiddle}99 0%, ${palette.shapeCEnd}4d 70%, transparent 100%)`,
          }}
          animate={{
            x: [0, -5, 0],
            y: [0, 8, 0],
            opacity: [0.25, 0.45, 0.25],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 5.2,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.8,
          }}
        />
      </div>

      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 32% 28%, ${palette.shapeAEnd}80 0%, ${palette.shapeBEnd}40 35%, transparent 65%)`,
          mixBlendMode: 'screen',
        }}
        animate={{
          opacity: [0.45, 0.65, 0.45],
          scale: [1, 1.06, 1],
        }}
        transition={{
          duration: 3.8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="absolute inset-0 rounded-full blur-2xl"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${palette.shadowColor1}e6 0%, ${palette.shadowColor2}99 30%, ${palette.shadowColor3}66 55%, transparent 80%)`,
        }}
        animate={{
          opacity: [0.4, 0.7, 0.4],
          scale: [0.92, 1.08, 0.92],
        }}
        transition={{
          duration: 4.5,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 0.5,
        }}
      />

      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 25% 25%, ${palette.shapeDMiddle}66 0%, transparent 40%)`,
          mixBlendMode: 'lighten',
        }}
        animate={{
          opacity: [0.3, 0.5, 0.3],
          scale: [0.95, 1.05, 0.95],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </div>
  )
}
