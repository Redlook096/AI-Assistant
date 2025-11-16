import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react'
import { Orb } from 'react-ai-orb'
import { Dock, DockIcon, DockItem, DockLabel } from './ui/dock'

export function VoiceCallInterface() {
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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="relative flex h-full flex-col items-center justify-center"
    >
      {!isInCall ? (
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 10 }}
          >
            <Orb size={2} animationSpeedBase={0.5} />
          </motion.div>
          
          <h2 className="mt-8 text-3xl font-light text-white">Voice Assistant</h2>
          <p className="mt-4 text-gray-400">Start a voice conversation with AI</p>
          
          <motion.button
            onClick={startCall}
            className="mt-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white shadow-2xl transition-all hover:scale-110"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Phone size={32} />
          </motion.button>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center">
            <motion.div
              animate={{
                scale: orbSize,
              }}
              transition={{ duration: 0.2 }}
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
              className="mt-8 text-center"
            >
              <h3 className="text-2xl font-light text-white">
                {isListening ? 'Listening...' : 'Speaking...'}
              </h3>
              <p className="mt-2 text-gray-400">
                {isMuted ? 'Microphone muted' : 'Microphone active'}
              </p>
            </motion.div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
            <Dock className="items-end pb-3">
              {dockItems.map((item, idx) => (
                <div key={idx} onClick={item.onClick}>
                  <DockItem
                    className={`aspect-square rounded-full ${
                      item.danger
                        ? 'bg-gradient-to-br from-red-500 to-red-700'
                        : 'bg-gradient-to-br from-gray-700 to-gray-900'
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
