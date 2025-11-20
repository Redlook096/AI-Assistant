import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type SidebarToggleProps = {
  collapsed: boolean
  onToggle: () => void
  darkMode?: boolean
}

export function SidebarToggle({ collapsed, onToggle, darkMode }: SidebarToggleProps) {
  const isDarkMode = darkMode ?? document.documentElement.classList.contains('dark')
  
  return (
    <motion.button
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggle()
        }
      }}
      className={`relative flex items-center justify-center rounded-full ${
        isDarkMode 
          ? 'bg-gradient-to-br from-gray-800/95 to-gray-900/95 border-indigo-500/40' 
          : 'bg-gradient-to-br from-white/95 to-gray-50/95 border-indigo-400/50'
      } border-2 backdrop-blur-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/60 transition-all duration-300 overflow-hidden`}
      style={{
        width: '52px',
        height: '52px',
        boxShadow: isDarkMode
          ? '0 8px 24px rgba(99, 102, 241, 0.25), 0 4px 12px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
          : '0 8px 24px rgba(99, 102, 241, 0.2), 0 4px 12px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
      }}
      initial={false}
      whileHover={{ 
        scale: 1.15,
        rotate: collapsed ? 8 : -8,
        boxShadow: isDarkMode 
          ? '0 16px 40px rgba(99, 102, 241, 0.5), 0 8px 20px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.15)'
          : '0 16px 40px rgba(99, 102, 241, 0.35), 0 8px 20px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
      }}
      whileTap={{ scale: 0.9, rotate: 0 }}
      transition={{ 
        type: 'spring',
        stiffness: 400,
        damping: 25,
      }}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-expanded={!collapsed}
      tabIndex={0}
    >
      {/* Animated gradient glow background */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-indigo-500/30 via-purple-500/25 to-pink-500/20 opacity-0"
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Ambient glow ring */}
      <motion.div
        className={`absolute inset-[-2px] rounded-full blur-md ${
          isDarkMode ? 'bg-indigo-500/20' : 'bg-indigo-400/15'
        }`}
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      
      {/* Icon with smooth scale animation */}
      <motion.div
        className="relative z-10"
        animate={{ 
          scale: collapsed ? 1.08 : 1,
          x: collapsed ? 1 : 0,
        }}
        transition={{ 
          type: 'spring',
          stiffness: 400,
          damping: 25,
        }}
      >
        {collapsed ? (
          <ChevronRight className={`w-6 h-6 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} strokeWidth={2.5} />
        ) : (
          <ChevronLeft className={`w-6 h-6 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} strokeWidth={2.5} />
        )}
      </motion.div>
      
      {/* Pulsing ring effect on hover */}
      <motion.div
        className={`absolute inset-0 rounded-full ${
          isDarkMode ? 'bg-indigo-400/25' : 'bg-indigo-500/20'
        }`}
        initial={{ scale: 1, opacity: 0 }}
        whileHover={{
          scale: [1, 1.4, 1],
          opacity: [0, 0.4, 0],
        }}
        transition={{
          duration: 1.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </motion.button>
  )
}
