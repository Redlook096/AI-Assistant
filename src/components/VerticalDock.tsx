import { MessageSquareText, PhoneCall, Code2, Globe, Sliders } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Dock, DockIcon, DockItem, DockLabel } from './ui/dock'
import { SidebarToggle } from './ui/sidebar-toggle'
import { useOrb } from '../contexts/OrbContext'
import type { AppMode } from '../types'

type VerticalDockProps = {
  currentMode: AppMode
  onModeChange: (mode: AppMode) => void
  collapsed: boolean
  onToggleCollapsed: () => void
}

export function VerticalDock({ currentMode, onModeChange, collapsed, onToggleCollapsed }: VerticalDockProps) {
  const { themeSettings } = useOrb()
  
  const dockItems = [
    {
      id: 'chat' as AppMode,
      title: 'Chat',
      icon: MessageSquareText,
    },
    {
      id: 'voice' as AppMode,
      title: 'Voice',
      icon: PhoneCall,
    },
    {
      id: 'vibe-coder' as AppMode,
      title: 'Coder',
      icon: Code2,
    },
    {
      id: 'browser' as AppMode,
      title: 'Browser',
      icon: Globe,
    },
    {
      id: 'settings' as AppMode,
      title: 'Settings',
      icon: Sliders,
    },
  ]

  return (
    <>
      {/* Unified Sidebar with toggle button at top */}
      <motion.div 
        className='fixed left-6 z-50 flex flex-col items-center'
        style={{
          top: '40%',
          transform: 'translateY(-50%)',
        }}
        initial={false}
        animate={{
          x: collapsed ? -120 : 0,
          opacity: collapsed ? 0 : 1,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
          mass: 1,
        }}
      >
        {/* Toggle button at top of sidebar */}
        <motion.div 
          className='mb-4'
          animate={{
            opacity: collapsed ? 0 : 1,
            scale: collapsed ? 0.85 : 1,
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 20,
          }}
        >
          <SidebarToggle collapsed={collapsed} onToggle={onToggleCollapsed} darkMode={themeSettings.darkMode} />
        </motion.div>
        
        {/* Dock items */}
        <motion.div
          animate={{
            opacity: collapsed ? 0 : 1,
            scale: collapsed ? 0.85 : 1,
            rotateY: collapsed ? -15 : 0,
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 30,
            mass: 1,
          }}
          style={{
            transformPerspective: 1200,
            transformStyle: 'preserve-3d',
          }}
        >
          <Dock 
            direction='vertical'
            magnification={52}
            distance={100}
            panelWidth={72}
            spring={{ stiffness: 260, damping: 25, mass: 0.15 }}
            className="overflow-visible"
            collapsed={collapsed}
          >
            {dockItems.map((item, index) => {
              const Icon = item.icon
              const isActive = currentMode === item.id

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ 
                    opacity: collapsed ? 0 : 1,
                    x: collapsed ? -30 : 0,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                    delay: collapsed ? 0 : index * 0.03,
                  }}
                >
                  <DockItem
                    className={`aspect-square rounded-2xl smooth-transition ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/50'
                        : `hover-lift ${themeSettings.darkMode ? 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'}`
                    }`}
                    onClick={() => onModeChange(item.id)}
                  >
                    <DockLabel>
                      {item.title}
                    </DockLabel>
                    <DockIcon>
                      <motion.div
                        whileHover={{ scale: 1.15, rotate: [0, -5, 5, 0] }}
                        whileTap={{ scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Icon className="h-full w-full transition-colors" />
                      </motion.div>
                    </DockIcon>
                  </DockItem>
                </motion.div>
              )
            })}
          </Dock>
        </motion.div>
      </motion.div>
      
      {/* Collapsed state toggle button - Always visible when sidebar is collapsed */}
      <AnimatePresence>
        {collapsed && (
          <motion.div 
            className='fixed z-[60]'
            style={{
              left: 24,
              top: '40%',
              transform: 'translateY(-50%)',
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 25,
            }}
          >
            <SidebarToggle collapsed={collapsed} onToggle={onToggleCollapsed} darkMode={themeSettings.darkMode} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
