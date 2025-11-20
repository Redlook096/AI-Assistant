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
          ? 'bg-gradient-to-br from-gray-800/95 to-gray-900/95 border-white/20' 
          : 'bg-gradient-to-br from-white/95 to-gray-50/95 border-indigo-200/60'
      } border-2 backdrop-blur-xl shadow-2xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/60 transition-all duration-300 overflow-hidden`}
      style={{
        width: '48px',
        height: '48px',
      }}
      initial={false}
      whileHover={{ 
        scale: 1.12,
        rotate: collapsed ? 5 : -5,
        boxShadow: isDarkMode 
          ? '0 12px 32px rgba(99, 102, 241, 0.4), 0 6px 16px rgba(0, 0, 0, 0.5)'
          : '0 12px 32px rgba(99, 102, 241, 0.3), 0 6px 16px rgba(0, 0, 0, 0.15)',
      }}
      whileTap={{ scale: 0.88, rotate: 0 }}
      transition={{ 
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-expanded={!collapsed}
      tabIndex={0}
    >
      {/* Animated gradient background on hover */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 opacity-0"
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Icon with engaging rotation animation */}
      <motion.div
        className="relative z-10"
        animate={{ 
          rotate: collapsed ? 180 : 0,
          scale: collapsed ? 1.1 : 1,
        }}
        transition={{ 
          type: 'spring',
          stiffness: 300,
          damping: 20,
        }}
      >
        {collapsed ? (
          <ChevronRight className={`w-5 h-5 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} strokeWidth={2.5} />
        ) : (
          <ChevronLeft className={`w-5 h-5 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} strokeWidth={2.5} />
        )}
      </motion.div>
      
      {/* Pulsing ring effect */}
      <motion.div
        className={`absolute inset-0 rounded-full ${
          isDarkMode ? 'bg-indigo-400/20' : 'bg-indigo-600/20'
        }`}
        initial={{ scale: 1, opacity: 0 }}
        whileHover={{
          scale: [1, 1.3, 1],
          opacity: [0, 0.3, 0],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </motion.button>
  )
}
