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
          ? 'bg-gray-800/90 border-white/10' 
          : 'bg-white/90 border-gray-200/50'
      } border backdrop-blur-md shadow-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200`}
      style={{
        width: '40px',
        height: '40px',
      }}
      initial={false}
      whileHover={{ 
        scale: 1.08,
        boxShadow: isDarkMode 
          ? '0 8px 24px rgba(99, 102, 241, 0.3), 0 4px 12px rgba(0, 0, 0, 0.4)'
          : '0 8px 24px rgba(99, 102, 241, 0.2), 0 4px 12px rgba(0, 0, 0, 0.1)',
      }}
      whileTap={{ scale: 0.92 }}
      transition={{ 
        type: 'spring',
        stiffness: 400,
        damping: 25,
      }}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-expanded={!collapsed}
      tabIndex={0}
    >
      <motion.div
        animate={{ 
          rotate: 0,
          x: collapsed ? 1 : -1,
        }}
        transition={{ 
          type: 'spring',
          stiffness: 400,
          damping: 25,
        }}
      >
        {collapsed ? (
          <ChevronRight className={`w-4 h-4 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
        ) : (
          <ChevronLeft className={`w-4 h-4 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
        )}
      </motion.div>
    </motion.button>
  )
}
