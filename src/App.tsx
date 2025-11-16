import { useState, useEffect } from 'react'
import { CinematicIntro } from './components/CinematicIntro'
import { MainApp } from './components/MainApp'

function App() {
  const [showIntro, setShowIntro] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false)
    }, 4000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="h-screen w-screen overflow-hidden bg-black">
      {showIntro ? (
        <CinematicIntro />
      ) : (
        <MainApp />
      )}
    </div>
  )
}

export default App
