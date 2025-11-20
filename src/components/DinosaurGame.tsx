import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useOrb } from '../contexts/OrbContext'

export function DinosaurGame() {
  const { themeSettings } = useOrb()
  const [isGameActive, setIsGameActive] = useState(false)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [dinoY, setDinoY] = useState(0)
  const [obstacles, setObstacles] = useState<{ id: number; x: number }[]>([])
  const [gameOver, setGameOver] = useState(false)
  const animationFrameRef = useRef<number>()
  const velocityRef = useRef(0)
  const isJumpingRef = useRef(false)

  const jump = useCallback(() => {
    if (!isJumpingRef.current && !gameOver) {
      isJumpingRef.current = true
      velocityRef.current = -12
    }
  }, [gameOver])

  const startGame = useCallback(() => {
    setIsGameActive(true)
    setGameOver(false)
    setScore(0)
    setDinoY(0)
    setObstacles([])
    velocityRef.current = 0
    isJumpingRef.current = false
  }, [])

  useEffect(() => {
    if (!isGameActive || gameOver) return

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        jump()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isGameActive, gameOver, jump])

  useEffect(() => {
    if (!isGameActive || gameOver) return

    let lastTime = Date.now()
    let obstacleSpawnTimer = 0

    const gameLoop = () => {
      const currentTime = Date.now()
      const deltaTime = (currentTime - lastTime) / 16.67
      lastTime = currentTime

      velocityRef.current += 0.6 * deltaTime
      const newY = Math.max(0, dinoY + velocityRef.current * deltaTime)
      setDinoY(newY)

      if (newY === 0 && isJumpingRef.current) {
        isJumpingRef.current = false
        velocityRef.current = 0
      }

      obstacleSpawnTimer += deltaTime
      if (obstacleSpawnTimer > 80) {
        obstacleSpawnTimer = 0
        setObstacles(prev => [...prev, { id: Date.now(), x: 600 }])
      }

      setObstacles(prev => {
        const updated = prev
          .map(obs => ({ ...obs, x: obs.x - 4 * deltaTime }))
          .filter(obs => obs.x > -50)

        updated.forEach(obs => {
          const dinoLeft = 50
          const dinoRight = 90
          const dinoTop = 150 - newY - 40
          const dinoBottom = 150 - newY

          const obsLeft = obs.x
          const obsRight = obs.x + 30
          const obsTop = 110
          const obsBottom = 150

          if (
            dinoRight > obsLeft &&
            dinoLeft < obsRight &&
            dinoBottom > obsTop &&
            dinoTop < obsBottom
          ) {
            setGameOver(true)
            setHighScore(prev => Math.max(prev, score))
          }
        })

        return updated
      })

      setScore(prev => prev + 1)
      animationFrameRef.current = requestAnimationFrame(gameLoop)
    }

    animationFrameRef.current = requestAnimationFrame(gameLoop)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isGameActive, gameOver, dinoY, score])

  return (
    <div className={`flex flex-col items-center justify-center h-full ${
      themeSettings.darkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`relative rounded-2xl overflow-hidden shadow-2xl ${
          themeSettings.darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}
        style={{ width: '600px', height: '200px' }}
      >
        {!isGameActive ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <h2 className={`text-2xl font-bold ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
              Offline Dinosaur Game
            </h2>
            <motion.button
              onClick={startGame}
              className="px-6 py-3 bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Start Game
            </motion.button>
            {highScore > 0 && (
              <p className={`text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                High Score: {Math.floor(highScore / 10)}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="absolute top-4 right-4 flex gap-4">
              <div className={`text-sm font-mono ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>
                Score: {Math.floor(score / 10)}
              </div>
              <div className={`text-sm font-mono ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                HI: {Math.floor(highScore / 10)}
              </div>
            </div>

            <div
              className="relative w-full h-full cursor-pointer"
              onClick={jump}
            >
              <div
                className={`absolute w-10 h-10 rounded ${
                  themeSettings.darkMode ? 'bg-green-400' : 'bg-green-600'
                }`}
                style={{
                  left: '50px',
                  bottom: `${dinoY}px`,
                  transition: 'none'
                }}
              />

              {obstacles.map(obs => (
                <div
                  key={obs.id}
                  className={`absolute w-8 h-10 rounded ${
                    themeSettings.darkMode ? 'bg-red-400' : 'bg-red-600'
                  }`}
                  style={{
                    left: `${obs.x}px`,
                    bottom: '0px'
                  }}
                />
              ))}

              <div
                className={`absolute bottom-0 left-0 right-0 h-1 ${
                  themeSettings.darkMode ? 'bg-gray-700' : 'bg-gray-300'
                }`}
              />
            </div>

            {gameOver && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
              >
                <h3 className="text-2xl font-bold text-white mb-4">Game Over!</h3>
                <p className="text-white mb-4">Score: {Math.floor(score / 10)}</p>
                <motion.button
                  onClick={startGame}
                  className="px-6 py-3 bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Play Again
                </motion.button>
              </motion.div>
            )}
          </>
        )}
      </motion.div>

      <p className={`mt-6 text-sm ${themeSettings.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        Press SPACE or click to jump • Avoid the obstacles!
      </p>
    </div>
  )
}
