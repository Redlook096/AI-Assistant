export type Message = {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

export type VoiceCallEvent = {
  id: string
  startTime: Date
  endTime?: Date
  duration?: number
}

export type AppMode = 'chat' | 'voice' | 'vibe-coder'

export type CodeFile = {
  name: string
  content: string
  language: string
}
