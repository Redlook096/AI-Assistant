import {
  HomeIcon,
  SunMoon,
  Code2,
  Globe,
  Settings,
  Mic,
  Wind,
  Film
} from 'lucide-react';
import { Dock, DockIcon, DockItem, DockLabel } from './ui/dock';
import type { AppMode } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

type AppleDockProps = {
  currentMode: AppMode;
  onModeChange: (mode: AppMode) => void;
  onThemeToggle: () => void;
  autoHide?: boolean;
}

export function AppleStyleDock({ currentMode, onModeChange, onThemeToggle, autoHide = false }: AppleDockProps) {
  const [isVisible, setIsVisible] = useState(true);
  
  // Mouse hover detection to show/hide dock when in auto-hide mode
  useEffect(() => {
    if (!autoHide) {
      setIsVisible(true);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const windowHeight = window.innerHeight;
      // Show dock if mouse is in the bottom 100px
      if (e.clientY > windowHeight - 100) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [autoHide]);

  const data = [
    {
      title: 'Home',
      icon: <HomeIcon className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => onModeChange('chat'),
      isActive: currentMode === 'chat'
    },
    {
      title: 'Vibe Coder',
      icon: <Code2 className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => onModeChange('vibe-coder'),
      isActive: currentMode === 'vibe-coder'
    },
    {
      title: 'AI Shorts',
      icon: <Film className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => onModeChange('ai-shorts'),
      isActive: currentMode === 'ai-shorts'
    },
    {
      title: 'Browser',
      icon: <Globe className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => onModeChange('browser'),
      isActive: currentMode === 'browser'
    },
    {
      title: 'Voice',
      icon: <Mic className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => onModeChange('voice'),
      isActive: currentMode === 'voice'
    },
    {
      title: 'Settings',
      icon: <Settings className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => onModeChange('settings'),
      isActive: currentMode === 'settings'
    },
    {
      title: 'Theme',
      icon: <SunMoon className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => onThemeToggle(),
      isActive: false
    },
  ];

  return (
    <div className='fixed bottom-0 left-0 right-0 h-0 flex justify-center z-50'>
      {/* Hover Zone - Only active when dock is hidden */}
      {!isVisible && autoHide && (
        <div 
          className="fixed bottom-0 left-0 right-0 h-[40px] z-[60] group flex flex-col items-center justify-end pb-2 cursor-pointer transition-all hover:h-[100px]"
          onMouseEnter={() => setIsVisible(true)}
        >
           {/* More obvious hint */}
           <div className="flex flex-col items-center gap-1 opacity-50 group-hover:opacity-0 transition-opacity duration-300">
             <div className="w-32 h-1.5 bg-gray-400/50 dark:bg-gray-500/50 rounded-full backdrop-blur-md shadow-sm" />
             <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400 tracking-wider uppercase">Hover for Menu</span>
           </div>
        </div>
      )}

      <AnimatePresence>
        {isVisible && (
          <motion.div 
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 150, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            className='absolute bottom-4'
            onMouseLeave={() => {
              if (autoHide) setIsVisible(false);
            }}
          >
            <Dock className='items-end pb-3 bg-white/80 dark:bg-black/80 backdrop-blur-xl border border-white/20 shadow-2xl'>
              {data.map((item, idx) => (
                <DockItem
                  key={idx}
                  className={`aspect-square rounded-full transition-colors ${
                     item.isActive 
                       ? 'bg-indigo-500/20 dark:bg-indigo-500/30' 
                       : 'bg-gray-200 dark:bg-neutral-800'
                  }`}
                  onClick={item.onClick}
                >
                  <DockLabel>{item.title}</DockLabel>
                  <DockIcon>{item.icon}</DockIcon>
                </DockItem>
              ))}
            </Dock>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
