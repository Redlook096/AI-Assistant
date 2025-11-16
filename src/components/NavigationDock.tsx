import { MessageSquare, Phone, Code } from 'lucide-react'
import { Dock, DockIcon, DockItem, DockLabel } from './ui/dock'
import type { AppMode } from '../types'

type NavigationDockProps = {
  currentMode: AppMode
  onModeChange: (mode: AppMode) => void
}

export function NavigationDock({ currentMode, onModeChange }: NavigationDockProps) {
  const dockItems = [
    {
      id: 'chat' as AppMode,
      title: 'Chat',
      icon: <MessageSquare className="h-full w-full text-neutral-600 dark:text-neutral-300" />,
    },
    {
      id: 'voice' as AppMode,
      title: 'Voice Call',
      icon: <Phone className="h-full w-full text-neutral-600 dark:text-neutral-300" />,
    },
    {
      id: 'vibe-coder' as AppMode,
      title: 'Vibe Coder',
      icon: <Code className="h-full w-full text-neutral-600 dark:text-neutral-300" />,
    },
  ]

  return (
    <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
      <Dock className="items-end pb-3 bg-white/10 dark:bg-neutral-900/80 backdrop-blur-2xl border border-white/20">
        {dockItems.map((item) => (
          <div key={item.id} onClick={() => onModeChange(item.id)}>
            <DockItem
              className={`aspect-square rounded-full transition-all cursor-pointer ${
                currentMode === item.id
                  ? 'bg-gradient-to-br from-purple-500 to-blue-600 shadow-2xl scale-110'
                  : 'bg-gray-200 dark:bg-neutral-800 hover:bg-gray-300 dark:hover:bg-neutral-700'
              }`}
            >
              <DockLabel>{item.title}</DockLabel>
              <DockIcon>{item.icon}</DockIcon>
            </DockItem>
          </div>
        ))}
      </Dock>
    </div>
  )
}
