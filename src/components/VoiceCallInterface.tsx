import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react'
import { Orb } from 'react-ai-orb'
import { Dock, DockIcon, DockItem, DockLabel } from './ui/dock'

export function VoiceCallInterface() {
  const [isInCall, setIsInCall] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [orbSize, setOrbSize] = useState(2)
  const [isListening, setIsListening] = useState(false)

  useEffect(() => {
    if (!isInCall) return

    const interval = setInterval(() => {
      const randomSize = 1.8 + Math.random() * 0.4
      setOrbSize(randomSize)
      setIsListening(Math.random() > 0.5)
    }, 200)

    return () => clearInterval(interval)
  }, [isInCall])

  const startCall = () => {
    setIsInCall(true)
  }

  const endCall = () => {
    setIsInCall(false)
    setIsMuted(false)
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  const dockItems = [
    {
      title: isMuted ? 'Unmute' : 'Mute',
      icon: isMuted ? (
        <MicOff className='h-full w-full text-white' />
      ) : (
        <Mic className='h-full w-full text-white' />
      ),
      onClick: toggleMute,
    },
    {
      title: 'End Call',
      icon: <PhoneOff className='h-full w-full text-white' />,
      onClick: endCall,
      danger: true,
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="relative flex h-full flex-col items-center justify-center"
    >
      {!isInCall ? (
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div
            className="animate-float"
            whileHover={{ scale: 1.05 }}
          >
            <Orb size={2.5} animationSpeedBase={0.5} />
          </motion.div>
          
          <h2 className="mt-12 text-4xl font-light text-white">Voice Assistant</h2>
          <p className="mt-4 text-lg text-gray-400">
            Start a voice conversation with AI
          </p>
          
          <motion.button
            onClick={startCall}
            className="mt-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 p-8 text-white shadow-2xl transition-all hover:shadow-green-500/50"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Phone size={40} />
          </motion.button>

          <p className="mt-8 text-sm text-gray-500">
            Note: Voice call feature UI is ready. Full audio streaming coming soon.
          </p>
        </motion.div>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center">
            <motion.div
              animate={{
                scale: orbSize / 2,
              }}
              transition={{ duration: 0.2 }}
              className="animate-pulse-glow"
            >
              <Orb
                size={2}
                animationSpeedBase={isListening ? 2 : 0.8}
                mainOrbHueAnimation={isListening}
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-12 rounded-3xl bg-white/10 px-8 py-6 text-center backdrop-blur-xl border border-white/20"
            >
              <h3 className="text-2xl font-light text-white">
                {isListening ? '🎤 Listening...' : '🔊 Speaking...'}
              </h3>
              <p className="mt-3 text-gray-400">
                {isMuted ? '🔇 Microphone muted' : '✓ Microphone active'}
              </p>
              
              <div className="mt-6 flex items-center justify-center gap-2">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="h-1 w-1 rounded-full bg-white"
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

          <div className="absolute bottom-24">
            <Dock className="items-end pb-3 bg-black/40 backdrop-blur-2xl border border-white/20">
              {dockItems.map((item, idx) => (
                <div key={idx} onClick={item.onClick}>
                  <DockItem
                    className={`aspect-square rounded-full cursor-pointer transition-all ${
                      item.danger
                        ? 'bg-gradient-to-br from-red-500 to-red-700 hover:scale-110'
                        : 'bg-gradient-to-br from-gray-700 to-gray-900 hover:scale-105'
                    }`}
                  >
                    <DockLabel>{item.title}</DockLabel>
                    <DockIcon>{item.icon}</DockIcon>
                  </DockItem>
                </div>
              ))}
            </Dock>
          </div>
        </>
      )}
    </motion.div>
  )
}
