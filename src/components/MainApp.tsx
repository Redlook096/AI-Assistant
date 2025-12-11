import { useState, useEffect, lazy, Suspense, useMemo, useCallback, useTransition } from 'react'
import { useOrb } from '../contexts/OrbContext'
import { isLowSpecDevice } from '../lib/utils'
import type { AppMode, ThemeColor, Message, CodeFile } from '../types'
import { AnimatedAIChat } from './ui/animated-ai-chat'

import { AppleStyleDock } from './AppleDock'

const ChatInterface = lazy(() => import('./ChatInterface').then(m => ({ default: m.ChatInterface })))
const VoiceCallInterface = lazy(() => import('./VoiceCallInterface').then(m => ({ default: m.VoiceCallInterface })))
const VibeCoderInterface = lazy(() => import('./VibeCoderInterface').then(m => ({ default: m.VibeCoderInterface })))
const BrowserInterface = lazy(() => import('./BrowserInterface').then(m => ({ default: m.BrowserInterface })))
const SettingsInterface = lazy(() => import('./SettingsInterface').then(m => ({ default: m.SettingsInterface })))
const AIShortsInterface = lazy(() => import('./AIShortsInterface').then(m => ({ default: m.AIShortsInterface })))
const AnimatePresence = lazy(() => import('framer-motion').then(m => ({ default: m.AnimatePresence })))

type MainAppProps = {
  theme: ThemeColor
  onThemeChange: (theme: ThemeColor) => void
}

export function MainApp({ theme, onThemeChange: _onThemeChange }: MainAppProps) {
  const { themeSettings, setThemeSettings, setShowOrb } = useOrb()
  const [mode, setMode] = useState<AppMode>('chat')
  const lowSpec = useMemo(() => isLowSpecDevice(), [])
  const [, startChatTransition] = useTransition()
  const [, startCoderTransition] = useTransition()
  const [, startModeTransition] = useTransition()
  
  const [chatMessages, setChatMessages] = useState<Message[]>([])
  const [chatIsLoading, setChatIsLoading] = useState(false)
  
  const [vibeCoderMessages, setVibeCoderMessages] = useState<Message[]>([])
  const [vibeCoderIsLoading, setVibeCoderIsLoading] = useState(false)
  const [codeFiles, setCodeFiles] = useState<CodeFile[]>([])

  useEffect(() => {
    // Hide orb on home for a cleaner professional look
    setShowOrb(false)
    // Inform OrbHost explicitly
    window.dispatchEvent(new CustomEvent('modeChange' as any, { detail: { mode } }))
  }, [mode, chatMessages.length, setShowOrb])

  useEffect(() => {
    const root = document.documentElement
    root.style.fontFamily = themeSettings.fontFamily === 'inter' 
      ? "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      : "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    
    root.style.fontSize = themeSettings.fontSize === 'comfortable' ? '16px' : '14px'
  }, [themeSettings.fontFamily, themeSettings.fontSize])

  // Subscribe to events
  useEffect(() => {
    const handleClearHistory = () => {
      setChatMessages([])
      setVibeCoderMessages([])
      setCodeFiles([])
    }
    
    window.addEventListener('clearChatHistory', handleClearHistory)
    return () => window.removeEventListener('clearChatHistory', handleClearHistory)
  }, [])

  const handleChatMessage = useCallback(async (input: string) => {
    if (!input.trim() || chatIsLoading) return

    setShowOrb(false)

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    startChatTransition(() => {
      setChatMessages((prev) => [...prev, userMessage])
    })
    setChatIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          }))
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Server error: ${response.status}`)
      }

      const data = await response.json()
      
      // Check for tool commands in the response
      let content = data.message
      try {
        // Try to parse the message as JSON or find JSON block
        const jsonMatch = content.match(/\{[\s\S]*"tool"\s*:\s*"run_command"[\s\S]*\}/)
        if (jsonMatch) {
          const commandData = JSON.parse(jsonMatch[0])
          if (commandData.tool === 'run_command' && commandData.command) {
            // Execute the command
            await fetch('/api/system/command', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ command: commandData.command })
            })
            
            // Update content to show action taken professionally
            content = `Running command: ${commandData.command}`
          }
        }
      } catch (e) {
        // If parsing fails, treat as normal text
        console.error('Failed to parse command:', e)
      }
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: content,
        timestamp: new Date(),
      }

      startChatTransition(() => {
        setChatMessages((prev) => [...prev, assistantMessage])
      })
    } catch (error) {
      let errorContent = '⚠️ Unable to connect to the AI service. '
      
      if (error instanceof Error) {
        errorContent += error.message
      }
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorContent,
        timestamp: new Date(),
      }
      startChatTransition(() => {
        setChatMessages((prev) => [...prev, errorMessage])
      })
    } finally {
      setChatIsLoading(false)
    }
  }, [chatIsLoading, chatMessages, setShowOrb, startChatTransition])

  const handleVibeCoderMessage = useCallback(async (input: string) => {
    if (!input.trim() || vibeCoderIsLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    startCoderTransition(() => {
      setVibeCoderMessages((prev) => [...prev, userMessage])
    })
    setVibeCoderIsLoading(true)

    try {
      const response = await fetch('/api/vibe-coder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...vibeCoderMessages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          }))
        }),
      })

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const data = await response.json()
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      }

      startCoderTransition(() => {
        setVibeCoderMessages((prev) => [...prev, assistantMessage])
      })

      if (data.code) {
        const newFile: CodeFile = {
          name: data.fileName || `file-${codeFiles.length + 1}.tsx`,
          content: data.code,
          language: data.language || 'tsx',
        }
        setCodeFiles((prev) => [...prev, newFile])

        // Persist to disk
        try {
          await fetch('/api/system/write-file', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filePath: `workspace/${newFile.name}`,
              content: newFile.content
            })
          })
        } catch (saveError) {
          console.error('Failed to save file to disk:', saveError)
        }
      }
    } catch (error) {
      // Error handling
      setVibeCoderIsLoading(false)
    } finally {
      setVibeCoderIsLoading(false)
    }
  }, [vibeCoderIsLoading, vibeCoderMessages, codeFiles.length, startCoderTransition])

  const handleUniversalInput = useCallback(async (message: string, actionType?: 'vibecoder' | 'chat' | 'browser') => {
    if (actionType === 'browser') {
      // For browser actions, we want to show a system message
      const browserMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'Launching Chrome Browser...',
        timestamp: new Date(),
      }
      setChatMessages(prev => [...prev, browserMessage])
      
      // Execute command to open Chrome
      try {
        const isWin = navigator.platform.toLowerCase().includes('win')
        const isMac = navigator.platform.toLowerCase().includes('mac')
        // Default to opening google.com which usually triggers default browser, 
        // or try to launch chrome specifically if possible.
        // 'start chrome' works on Windows. 'open -a "Google Chrome"' on Mac.
        const command = isWin ? 'start chrome' : (isMac ? 'open -a "Google Chrome"' : 'google-chrome')
        
        await fetch('/api/system/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command })
        })
      } catch (e) {
        console.error('Failed to launch browser:', e)
      }
      return
    }

    // If action is strictly vibecoder, switch mode first
    if (actionType === 'vibecoder') {
      startModeTransition(() => setMode('vibe-coder'))
      // Small delay to allow transition
      setTimeout(() => handleVibeCoderMessage(message), 100)
      return
    }

    // Default behavior based on current mode
    switch (mode) {
      case 'chat':
        await handleChatMessage(message)
        break
      case 'vibe-coder':
        await handleVibeCoderMessage(message)
        break
      default:
        await handleChatMessage(message)
        break
    }
  }, [mode, handleChatMessage, handleVibeCoderMessage, startModeTransition])

  const handleModeChange = (newMode: AppMode) => {
    if (newMode === mode) return
    if (newMode === 'vibe-coder') {
        startModeTransition(() => setMode('vibe-coder'))
    } else {
        setMode(newMode)
    }
  }

  return (
    <div 
      className={`relative flex h-full w-full overflow-hidden smooth-transition ${
        themeSettings.darkMode ? 'bg-[#09090b]' : 'bg-white'
      }`}
    >
      {/* Native Title Bar Drag Region */}
      <div 
        className="fixed top-0 left-0 right-0 h-[30px] z-[9999]"
        style={{ WebkitAppRegion: 'drag' } as any}
      />

      <main className={`relative w-full h-full overflow-auto ${mode === 'chat' ? 'pt-8 pb-32' : 'p-0'} no-scrollbar`}>
        <Suspense fallback={null}>
					{!lowSpec ? (
						<AnimatePresence mode="wait">
							{mode === 'chat' && (
								<ChatInterface 
									key="chat" 
									theme={theme} 
									messages={chatMessages}
									isLoading={chatIsLoading}
									onSend={(msg) => handleUniversalInput(msg, 'chat')}
								/>
							)}
							{mode === 'voice' && <VoiceCallInterface key="voice" theme={theme} />}
							{mode === 'vibe-coder' && (
								<VibeCoderInterface 
									key="vibe-coder" 
									messages={vibeCoderMessages}
									isLoading={vibeCoderIsLoading}
									codeFiles={codeFiles}
									onSend={(msg) => handleUniversalInput(msg, 'vibecoder')}
								/>
							)}
							{mode === 'browser' && (
								<BrowserInterface
									key="browser"
									theme={theme}
								/>
							)}
                            {mode === 'ai-shorts' && (
								<AIShortsInterface
									key="ai-shorts"
								/>
							)}
              {mode === 'settings' && (
								<SettingsInterface
									key="settings"
								/>
							)}
						</AnimatePresence>
					) : (
						<>
							{mode === 'chat' && (
								<ChatInterface 
									key="chat" 
									theme={theme} 
									messages={chatMessages}
									isLoading={chatIsLoading}
									onSend={(msg) => handleUniversalInput(msg, 'chat')}
								/>
							)}
							{mode === 'voice' && <VoiceCallInterface key="voice" theme={theme} />}
							{mode === 'vibe-coder' && (
								<VibeCoderInterface 
									key="vibe-coder" 
									messages={vibeCoderMessages}
									isLoading={vibeCoderIsLoading}
									codeFiles={codeFiles}
									onSend={(msg) => handleUniversalInput(msg, 'vibecoder')}
								/>
							)}
							{mode === 'browser' && (
								<BrowserInterface
									key="browser"
									theme={theme}
								/>
							)}
                            {mode === 'ai-shorts' && (
								<AIShortsInterface
									key="ai-shorts"
								/>
							)}
              {mode === 'settings' && (
								<SettingsInterface
									key="settings"
								/>
							)}
						</>
					)}
        </Suspense>
      </main>

      {(mode === 'chat') && (
        <div className="fixed bottom-32 left-0 right-0 z-40 px-6 flex justify-center pointer-events-none">
          <div className="w-full max-w-[700px] pointer-events-auto">
            <AnimatedAIChat 
              onSend={handleUniversalInput}
              disabled={chatIsLoading}
            />
          </div>
        </div>
      )}

      <AppleStyleDock 
        currentMode={mode} 
        onModeChange={handleModeChange}
        onThemeToggle={() => setThemeSettings({ darkMode: !themeSettings.darkMode })}
        autoHide={mode !== 'chat'} 
      />
    </div>
  )
}
