import { motion } from 'framer-motion'
import { Orb } from 'react-ai-orb'

export function CinematicIntro() {
  return (
    <motion.div
      className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, duration: 1, ease: "easeOut" }}
        className="relative"
      >
        <Orb size={2} animationSpeedBase={0.5} />
      </motion.div>
      
      <motion.h1
        className="absolute bottom-1/3 text-6xl font-thin tracking-widest text-white"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
      >
        AI ASSISTANT
      </motion.h1>
      
      <motion.p
        className="absolute bottom-1/4 text-lg font-light tracking-wider text-gray-400"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
      >
        The Future of Intelligence
      </motion.p>
    </motion.div>
  )
}
