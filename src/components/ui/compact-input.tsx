import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'
import { motion } from 'framer-motion'

type CompactInputProps = {
  placeholder?: string
  onSubmit: (value: string) => void
  disabled?: boolean
}

export function CompactInput({ 
  placeholder = 'Ask me anything...', 
  onSubmit, 
  disabled = false
}: CompactInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [value])

  const handleSubmit = () => {
    if (value.trim() && !disabled) {
      onSubmit(value)
      setValue('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex items-end gap-3 px-6 py-4">
      <div className="relative flex-1">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          aria-label={placeholder}
          className="w-full resize-none rounded-2xl border-0 bg-zinc-900/80 px-5 py-3.5 text-sm text-white placeholder-zinc-500 outline-none backdrop-blur-xl transition-all focus:bg-zinc-900/90 focus:ring-2 focus:ring-purple-500/50 focus:ring-offset-0"
          style={{ maxHeight: '120px' }}
        />
      </div>

      <motion.button
        onClick={handleSubmit}
        disabled={!value.trim() || disabled}
        aria-label="Send message"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-black shadow-lg transition-all hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-30 disabled:cursor-not-allowed"
        whileHover={value.trim() && !disabled ? { scale: 1.05 } : {}}
        whileTap={value.trim() && !disabled ? { scale: 0.95 } : {}}
      >
        <Send className="h-5 w-5" />
      </motion.button>
    </div>
  )
}
