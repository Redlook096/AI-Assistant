import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'
import { motion } from 'framer-motion'

type CompactInputProps = {
  placeholder?: string
  onSubmit: (value: string) => void
  disabled?: boolean
}

export function CompactInput({ 
  placeholder = 'Type a message...', 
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
    <div className="flex items-end gap-2 px-4 py-3">
      <div className="relative flex-1">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none backdrop-blur-sm transition-all focus:border-white/20 focus:bg-white/10 focus:ring-2 focus:ring-purple-500/20"
          style={{ maxHeight: '120px' }}
        />
      </div>

      <motion.button
        onClick={handleSubmit}
        disabled={!value.trim() || disabled}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg transition-all hover:shadow-purple-500/30 disabled:opacity-30 disabled:cursor-not-allowed"
        whileHover={value.trim() && !disabled ? { scale: 1.05 } : {}}
        whileTap={value.trim() && !disabled ? { scale: 0.95 } : {}}
      >
        <Send className="h-4 w-4" />
      </motion.button>
    </div>
  )
}
