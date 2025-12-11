import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react'
import { useOrb } from '../contexts/OrbContext'
import type { ThemeColor } from '../types'

type VoiceCallInterfaceProps = {
  theme: ThemeColor
}

export function VoiceCallInterface({ theme }: VoiceCallInterfaceProps) {
  const { themeSettings } = useOrb()
  const [isInCall, setIsInCall] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      
      recognition.onresult = (event: any) => {
        let finalTranscript = ''
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          }
        }
        if (finalTranscript) {
          setTranscript(prev => prev + ' ' + finalTranscript)
          // Here we would typically send to AI
          setAiResponse("I heard you say: " + finalTranscript)
        }
      }
      
      recognitionRef.current = recognition
    }
  }, [])

  const toggleCall = () => {
    if (isInCall) {
      recognitionRef.current?.stop()
      setIsInCall(false)
    } else {
      recognitionRef.current?.start()
      setIsInCall(true)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 / themeSettings.animationSpeed }}
      className="flex h-full flex-col items-center justify-center p-0 overflow-hidden relative"
    >
      {!isInCall ? (
        <motion.div
          className="text-center z-10 relative"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className={`w-32 h-32 mx-auto rounded-full bg-gradient-to-br ${theme.orbGradient} p-1 shadow-2xl relative`}>
             <div className="w-full h-full rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center border border-white/20">
                <Phone className="h-12 w-12 text-white drop-shadow-lg" />
             </div>
             <div className="absolute inset-0 rounded-full bg-white/20 animate-pulse" style={{ animationDuration: '3s' }} />
          </div>
          
          <h2 className={`mt-10 text-4xl font-light tracking-tight ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
            Voice Assistant
          </h2>
          <p className={`mt-4 text-base ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Natural conversation powered by AI
          </p>
          
          <motion.button
            onClick={toggleCall}
            aria-label="Start voice call"
            className={`mt-12 rounded-full px-10 py-4 text-white shadow-xl transition-all hover:scale-105 active:scale-95 bg-indigo-600 hover:bg-indigo-500 ring-1 ring-white/20`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-sm font-semibold tracking-wide uppercase">Start Conversation</span>
          </motion.button>
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center w-full h-full relative">
          {/* Visualizer Circle */}
          <div className="relative">
             <motion.div
               animate={{ scale: [1, 1.1, 1] }}
               transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
               className={`w-48 h-48 rounded-full bg-gradient-to-br ${theme.orbGradient} opacity-20 blur-3xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`}
             />
             <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${theme.orbGradient} p-1 shadow-2xl relative z-10 flex items-center justify-center`}>
                <div className="w-full h-full rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                   <Mic className={`h-10 w-10 text-white ${isMuted ? 'opacity-50' : 'animate-pulse'}`} />
                </div>
             </div>
          </div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-12 text-center z-10 max-w-md px-6"
          >
            <h3 className={`text-xl font-medium ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
              {transcript ? "Listening..." : "Listening..."}
            </h3>
            {transcript && (
               <p className={`mt-4 text-sm ${themeSettings.darkMode ? 'text-gray-300' : 'text-gray-600'} italic`}>
                 "{transcript.slice(-100)}"
               </p>
            )}
            {aiResponse && (
               <div className={`mt-4 p-3 rounded-xl text-xs text-left ${themeSettings.darkMode ? 'bg-white/10' : 'bg-black/5'}`}>
                  <span className="font-bold opacity-50">AI:</span> {aiResponse}
               </div>
            )}
          </motion.div>

          <div className="absolute bottom-32 flex gap-6 z-20">
            <motion.button
              onClick={() => setIsMuted(!isMuted)}
              className={`h-16 w-16 rounded-full flex items-center justify-center backdrop-blur-xl transition-all ${
                 themeSettings.darkMode 
                    ? 'bg-white/10 text-white hover:bg-white/20' 
                    : 'bg-black/5 text-gray-900 hover:bg-black/10'
              }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </motion.button>

            <motion.button
              onClick={toggleCall}
              className="h-16 w-16 rounded-full flex items-center justify-center bg-red-500 text-white shadow-lg hover:bg-red-600 transition-all"
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
            >
              <PhoneOff className="h-6 w-6" />
            </motion.button>
          </div>
        </div>
      )}
    </motion.div>
  )
}
