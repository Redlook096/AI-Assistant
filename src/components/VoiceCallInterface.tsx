import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react'
import { Orb } from 'react-ai-orb'
import type { ThemeColor } from '../types'

type VoiceCallInterfaceProps = {
  theme: ThemeColor
}

export function VoiceCallInterface({ theme }: VoiceCallInterfaceProps) {
  const [isInCall, setIsInCall] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [orbSize, setOrbSize] = useState(1.5)
  const [isListening, setIsListening] = useState(false)

  useEffect(() => {
    if (!isInCall) return

    const interval = setInterval(() => {
      const randomSize = 1.3 + Math.random() * 0.4
      setOrbSize(randomSize)
      setIsListening(Math.random() > 0.5)
    }, 200)

    return () => clearInterval(interval)
  }, [isInCall])

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="relative flex h-full flex-col items-center justify-center"
    >
      {!isInCall ? (
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="animate-float">
            <Orb size={2} animationSpeedBase={0.5} palette={theme.orbPalette} />
          </div>
          
          <h2 className="mt-8 text-3xl font-light text-white">Voice Assistant</h2>
          <p className="mt-3 text-sm text-gray-400">
            Start a voice conversation with AI
          </p>
          
          <motion.button
            onClick={() => setIsInCall(true)}
            className={`mt-8 rounded-full bg-gradient-to-br ${theme.orbGradient} p-6 text-white shadow-2xl transition-all`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Phone className="h-8 w-8" />
          </motion.button>

          <p className="mt-6 text-xs text-gray-500">
            Voice call UI preview - Full audio streaming coming soon
          </p>
        </motion.div>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center">
            <motion.div
              animate={{ scale: orbSize / 1.5 }}
              transition={{ duration: 0.2 }}
              className="animate-pulse-glow"
            >
              <Orb size={1.5} animationSpeedBase={isListening ? 2 : 0.8} mainOrbHueAnimation={isListening} palette={theme.orbPalette} />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-8 rounded-2xl bg-white/5 px-6 py-4 text-center backdrop-blur-xl border border-white/10"
            >
              <h3 className="text-lg font-light text-white">
                {isListening ? '🎤 Listening...' : '🔊 Speaking...'}
              </h3>
              <p className="mt-2 text-xs text-gray-400">
                {isMuted ? '🔇 Microphone muted' : '✓ Microphone active'}
              </p>
              
              <div className="mt-4 flex items-center justify-center gap-1.5">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="h-0.5 w-0.5 rounded-full bg-white"
                    animate={{
                      scale: isListening ? [1, 1.5, 1] : 1,
                      opacity: isListening ? [0.5, 1, 0.5] : 0.5,
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          </div>

          <div className="absolute bottom-8 flex gap-4">
            <motion.button
              onClick={() => setIsMuted(!isMuted)}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-xl transition-all hover:bg-white/20"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </motion.button>

            <motion.button
              onClick={() => setIsInCall(false)}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-red-700 text-white shadow-xl transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <PhoneOff className="h-5 w-5" />
            </motion.button>
          </div>
        </>
      )}
    </motion.div>
  )
}
