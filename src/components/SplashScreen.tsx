import { useState, useEffect, useRef } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { TextEffect } from './ui/text-effect'

interface SplashScreenProps {
  onComplete: () => void
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const [triggerText, setTriggerText] = useState(true)
  const [exiting, setExiting] = useState(false)
  
  // Use a spring for the progress visual to make it buttery smooth regardless of update tick
  const progressSpring = useSpring(0, { stiffness: 36, damping: 18, mass: 1 })
  const progressWidth = useTransform(progressSpring, value => `${value}%`)
  const lastSetRef = useRef(0)

  const messages = [
    "Initializing AI Core...",
    "Loading Neural Networks...",
    "Calibrating Vibe Coder...",
    "Preparing Assistant Interface..."
  ]

  // Text rotation logic
  useEffect(() => {
    const interval = setInterval(() => {
      setTriggerText(false)
      setTimeout(() => {
        setMessageIndex((prev) => (prev + 1) % messages.length)
        setTriggerText(true)
      }, 800) 
    }, 3500) 

    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Loading logic
  useEffect(() => {
    // If we are exiting, do not restart timers that could snap the bar back to 0
    if (exiting) return
    
    const minMs = 9000 // Slightly slower for smoother fill
    const maxMs = 14000
    const stepMs = 50 // Slower tick -> less jitter
    const maxBeforeReady = 88
    
    let currentProgress = 0
    let smoothFrames = 0
    let lastTs = performance.now()
    let rafId: number

    const prefetch = async () => {
       const modules = [
         import('./ChatInterface'),
         import('./VibeCoderInterface'),
         import('./BrowserInterface'),
         import('./VoiceCallInterface'),
         import('./SettingsInterface'),
         import('framer-motion'),
         import('react-markdown'),
         import('react-syntax-highlighter'),
       ]
       await Promise.all(modules)
    }
    
    let prefetchDone = false
    prefetch().then(() => { prefetchDone = true }).catch(err => {
        console.warn('Prefetch failed:', err);
        prefetchDone = true; // Proceed anyway
    })

    const watchSmoothness = () => {
      rafId = requestAnimationFrame((ts) => {
        const delta = ts - lastTs
        lastTs = ts
        if (delta < 32) smoothFrames++
        else smoothFrames = 0
        watchSmoothness()
      })
    }
    watchSmoothness()

    const startTime = Date.now()
    
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime
      // Time-based target, eased via power curve so it climbs slowly and steadily
      const t = Math.min(elapsed / minMs, 1)
      let target = Math.pow(t, 0.85) * maxBeforeReady
      if (target > maxBeforeReady && !isReady) target = maxBeforeReady
      
      const timeReady = elapsed >= minMs
      const smoothnessReady = smoothFrames >= 30 // Ensure we have a few smooth frames
      
      if (timeReady && prefetchDone && smoothnessReady || elapsed >= maxMs) {
        setIsReady(true)
        target = 100
      }

      // Linear interpolation for logic, but spring handles visual
      // Use a smaller factor for smoother, slower approach
      currentProgress += (target - currentProgress) * 0.1
      if (target >= 100 && currentProgress > 99) currentProgress = 100
      
      // Never allow regress; ensure monotonic increasing visual
      const next = Math.max(currentProgress, lastSetRef.current)
      lastSetRef.current = next
      progressSpring.set(next)

      if (currentProgress >= 100 && !exiting) {
        clearInterval(timer)
        cancelAnimationFrame(rafId)
        setExiting(true)
        setTimeout(() => {
             onComplete()
        }, 800) // Wait for bar to fill visually before triggering exit
      }
    }, stepMs)

    return () => {
      clearInterval(timer)
      cancelAnimationFrame(rafId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onComplete, progressSpring, exiting])

  // Ultra smooth iOS ease
  const smoothEase = [0.25, 0.1, 0.25, 1.0]

  const blurSlideVariants = {
    container: {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { staggerChildren: 0.04 }, 
      },
      exit: {
        transition: { staggerChildren: 0.02, staggerDirection: -1 },
      },
    },
    item: {
      hidden: {
        opacity: 0,
        filter: 'blur(4px)', 
        y: 8, 
      },
      visible: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: {
          duration: 1.2,
          ease: smoothEase
        },
      },
      exit: {
        opacity: 0,
        y: -8, 
        filter: 'blur(4px)',
        transition: {
          duration: 0.8,
          ease: smoothEase
        },
      },
    },
  }

  return (
    <motion.div 
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white font-sans text-slate-900 overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.0, ease: "easeInOut" } }}
    >
      {/* Background decorative elements - Minimal & Professional */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden bg-white">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-slate-200 to-transparent opacity-50" />
        <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-slate-200 to-transparent opacity-50" />
      </div>

      <div className="relative flex flex-col items-center justify-center w-full max-w-md px-8 h-full">
        
        {/* Main Loading Area - Centered vertically */}
        <div className="flex flex-col items-center gap-10 w-full mb-20">
          
          {/* Progress Bar */}
          <div className="flex flex-col items-center gap-6 w-full">
            <div className="relative w-[360px] h-[4px] rounded-full bg-slate-100 overflow-hidden">
               {/* Fill */}
               <motion.div 
                 className="h-full rounded-full bg-slate-800"
                 style={{ width: progressWidth }}
               />
               
               {/* Subtle Glint */}
               <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.8),transparent)] animate-shimmer opacity-40" />
            </div>

            {/* Status Text */}
            <div className="h-6 w-full flex items-center justify-center overflow-visible z-10 relative">
                <TextEffect 
                  per="char" 
                  variants={blurSlideVariants}
                  trigger={triggerText && !exiting}
                  className="text-[12px] font-medium text-slate-500 tracking-[0.15em] uppercase text-center whitespace-nowrap"
                >
                  {messages[messageIndex]}
                </TextEffect>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info - Professional & Serious */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1.5 }}
        className="absolute bottom-12 flex flex-col items-center gap-3"
      >
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-100">
          <div className="relative flex items-center justify-center w-1.5 h-1.5">
             <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75"></span>
             <span className="relative inline-flex rounded-full h-1 w-1 bg-blue-600"></span>
          </div>
          <span className="text-[10px] font-semibold text-slate-600 tracking-widest uppercase">
            AI Assistant • v1.0
          </span>
        </div>
        <span className="text-[9px] text-slate-300 tracking-widest uppercase font-medium">
          System Online • Ready
        </span>
      </motion.div>
      
      <style>{`
        @keyframes shimmer {
          from { transform: translateX(-100%); }
          to { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s ease-in-out infinite;
        }
      `}</style>
    </motion.div>
  )
}
