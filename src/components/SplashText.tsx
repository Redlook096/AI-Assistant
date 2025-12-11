import { useEffect, useRef, useState } from 'react'
import { TextEffect } from './ui/text-effect'
import type { Variants } from 'framer-motion'

const blurSlideContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.02 },
  },
  exit: {
    transition: { staggerChildren: 0.02, staggerDirection: 1 },
  },
}

const blurSlideItem: Variants = {
  hidden: {
    opacity: 0,
    filter: 'blur(12px) brightness(60%)',
    y: 24,
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px) brightness(100%)',
    transition: {
      duration: 0.45,
      ease: [0.22, 0.61, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -24,
    filter: 'blur(12px) brightness(40%)',
    transition: {
      duration: 0.4,
      ease: [0.22, 0.61, 0.36, 1],
    },
  },
}

const MESSAGES = [
  'Initializing project environment',
  'Activating assistant intelligence',
  'Synchronizing creative toolchain',
  'Finalizing workspace security',
]

const HOLD_DURATION = 3600
const EXIT_DURATION = 420

export function SplashText() {
  const [index, setIndex] = useState(0)
  const [trigger, setTrigger] = useState(true)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTrigger(false)
      timeoutRef.current = setTimeout(() => {
        setIndex((prev) => (prev + 1) % MESSAGES.length)
        setTrigger(true)
      }, EXIT_DURATION)
    }, HOLD_DURATION)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  return (
    <div className="flex items-center justify-center w-full text-[13px] font-medium tracking-[0.32em] text-[#10263f] uppercase select-none">
      <TextEffect
        key={MESSAGES[index]}
        per="char"
        variants={{ container: blurSlideContainer, item: blurSlideItem }}
        trigger={trigger}
        className="inline-flex"
        segmentWrapperClassName="inline-block"
      >
        {MESSAGES[index]}
      </TextEffect>
    </div>
  )
}


