import { useEffect, useMemo, useState } from 'react'
import { Calendar, CloudSun, Zap } from 'lucide-react'

const chips = [
  { id: 'weather', icon: CloudSun, label: '72° Cloudy', delay: 0.1 },
  { id: 'calendar', icon: Calendar, label: '10:00 AM Sync', delay: 0.2 },
  { id: 'system', icon: Zap, label: 'Online', delay: 0.3 },
]

export function HomeHero() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const today = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    []
  )

  return (
    <div className="relative flex min-h-[60vh] w-full flex-col items-center justify-center py-12 text-[#1D1D1F]">
      {/* Date capsule */}
      <div className={`absolute top-12 z-10 transition-all duration-1000 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-5'}`}>
        <div className="flex items-center gap-3 rounded-full border border-black/5 bg-white/80 px-5 py-2.5 text-[#1D1D1F] shadow-sm ring-1 ring-black/5 backdrop-blur-xl">
          <div className="opacity-70">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            </svg>
          </div>
          <span className="h-3 w-px bg-black/10" />
          <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-gray-500">{today}</span>
        </div>
      </div>

      {/* Content */}
      <main className={`relative z-20 flex w-full max-w-4xl flex-col items-center px-6 text-center transition-all duration-1000 delay-200 ease-out ${mounted ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-8 blur-sm'}`}>
        <h1 className="text-4xl font-medium tracking-tight md:text-6xl">
          Good morning, <span className="bg-gradient-to-br from-gray-600 to-black bg-clip-text text-transparent">Alex.</span>
        </h1>
        <p className={`mt-3 text-base font-medium tracking-wide text-[#86868B] md:text-lg transition-all duration-1000 delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          Ready to create something today?
        </p>

        <div className="mt-8 flex flex-row items-center justify-center gap-3">
          {chips.map((chip, i) => (
            <button
              key={chip.id}
              className={`group flex items-center gap-2 rounded-full border border-white/50 bg-white/40 px-4 py-2.5 pl-3 shadow-[0_4px_12px_-2px_rgba(0,0,0,0.05)] ring-1 ring-black/5 backdrop-blur-xl transition-all duration-500 hover:scale-105 hover:bg-white/60 active:scale-95 ${mounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-90'}`}
              style={{ transitionDelay: `${600 + (i * 100)}ms` }}
            >
              <div className="text-gray-600 transition-colors group-hover:text-black">
                <chip.icon size={16} strokeWidth={2.5} />
              </div>
              <span className="text-sm font-semibold text-gray-600 transition-colors group-hover:text-black">{chip.label}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}

