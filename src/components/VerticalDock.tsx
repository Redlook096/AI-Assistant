import { MessageSquareText, PhoneCall, Sparkles, Sliders } from 'lucide-react'
import { Dock, DockIcon, DockItem, DockLabel } from './ui/dock'
import type { AppMode } from '../types'

type VerticalDockProps = {
  currentMode: AppMode
  onModeChange: (mode: AppMode) => void
}

export function VerticalDock({ currentMode, onModeChange }: VerticalDockProps) {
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
      icon: Sparkles,
    },
    {
      id: 'settings' as AppMode,
      title: 'Settings',
      icon: Sliders,
    },
  ]

  return (
    <div className='fixed left-4 top-1/2 -translate-y-1/2 z-40'>
      <Dock 
        direction='vertical'
        magnification={72}
        distance={120}
        panelWidth={64}
      >
        {dockItems.map((item) => {
          const Icon = item.icon
          const isActive = currentMode === item.id

          return (
            <DockItem
              key={item.id}
              className={`aspect-square rounded-2xl transition-all ${
                isActive
                  ? 'bg-gradient-to-br from-purple-600 to-blue-600 shadow-lg shadow-purple-500/50'
                  : 'bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-white/10'
              }`}
              onClick={() => onModeChange(item.id)}
            >
              <DockLabel>{item.title}</DockLabel>
              <DockIcon>
                <Icon
                  className={`h-full w-full ${
                    isActive ? 'text-white' : 'text-gray-300'
                  }`}
                />
              </DockIcon>
            </DockItem>
          )
        })}
      </Dock>
    </div>
  )
}
