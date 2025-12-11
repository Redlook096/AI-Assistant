import { useEffect, useState, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'
import { MainApp } from './components/MainApp'
import { OrbProvider } from './contexts/OrbContext'
import { themes } from './lib/themes'
import { isLowSpecDevice } from './lib/utils'
import { SplashScreen } from './components/SplashScreen'
import { ErrorBoundary } from './components/ErrorBoundary'
import type { ThemeColor } from './types'

const OrbHost = lazy(() => import('./components/OrbHost').then(m => ({ default: m.OrbHost })))

function AppContent() {
  const [currentTheme, setCurrentTheme] = useState<ThemeColor>(themes[0])
  const [allowOrb, setAllowOrb] = useState<boolean>(() => !isLowSpecDevice())
  
  useEffect(() => {
    setAllowOrb(!isLowSpecDevice())
  }, [])

  return (
    <ErrorBoundary>
      {allowOrb ? (
        <Suspense fallback={null}>
          <OrbHost>
            <div className="relative h-screen w-screen overflow-hidden">
              <div className="absolute inset-0 z-10">
                <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
              </div>
            </div>
          </OrbHost>
        </Suspense>
      ) : (
        <div className="relative h-screen w-screen overflow-hidden">
          <div className="absolute inset-0 z-10">
            <MainApp theme={currentTheme} onThemeChange={setCurrentTheme} />
          </div>
        </div>
      )}
    </ErrorBoundary>
  )
}

function App() {
  const [showSplash, setShowSplash] = useState(true)
  // We no longer need an extra readiness gate for particles

  return (
    <ErrorBoundary>
      <OrbProvider>
        <AnimatePresence mode="wait">
          {showSplash && (
            <SplashScreen onComplete={() => setShowSplash(false)} />
          )}
        </AnimatePresence>
        
        {/* Always render AppContent to ensure it initializes/builds in background */}
        {/* But keep it hidden until splash is done */}
        <div 
          style={{ 
            opacity: showSplash ? 0 : 1, 
            pointerEvents: showSplash ? 'none' : 'auto',
            transition: 'opacity 1.0s ease-in-out', // Smooth fade in of main app
            transitionDelay: '0.2s',
            position: 'absolute',
            inset: 0,
            zIndex: 0
          }}
        >
          <AppContent />
        </div>
      </OrbProvider>
    </ErrorBoundary>
  )
}

export default App
