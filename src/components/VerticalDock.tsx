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
        distance={140}
        panelWidth={64}
      >
        {dockItems.map((item) => {
          const Icon = item.icon
          const isActive = currentMode === item.id

          return (
            <DockItem
              key={item.id}
              className={`aspect-square rounded-2xl transition-all duration-150 ${
                isActive
                  ? 'bg-white text-black shadow-lg shadow-white/30'
                  : 'bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/10'
              }`}
              onClick={() => onModeChange(item.id)}
            >
              <DockLabel className="whitespace-nowrap rounded-lg bg-black/90 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xl">
                {item.title}
              </DockLabel>
              <DockIcon>
                <Icon
                  className={`h-full w-full transition-colors ${
                    isActive ? 'text-black' : 'text-white'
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
