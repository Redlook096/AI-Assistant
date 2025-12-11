import { useState, useRef, useEffect, lazy, Suspense, useDeferredValue, useMemo } from 'react'
import { motion } from 'framer-motion'
import { 
  Code, 
  Eye, 
  FileCode, 
  X, 
  Sparkles, 
  Send, 
  Search,
  FileText,
  Terminal
} from 'lucide-react'
import { TextShimmer } from './ui/text-shimmer'
import type { Message, CodeFile } from '../types'
import { useOrb } from '../contexts/OrbContext'
import { isLowSpecDevice } from '../lib/utils'

// Lazy load syntax highlighter with better error handling
const LazySyntaxHighlighter = lazy(async () => {
  try {
    const mod = await import('react-syntax-highlighter')
    const styles = await import('react-syntax-highlighter/dist/esm/styles/prism')
    const Prism = mod.Prism || mod.default
    return {
      default: (props: any) => <Prism {...props} style={styles.oneDark} />
    }
  } catch (e) {
    console.error("Failed to load syntax highlighter", e)
    return { default: ({ children }: any) => <pre>{children}</pre> }
  }
})

type VibeCoderInterfaceProps = {
  messages: Message[]
  isLoading: boolean
  codeFiles: CodeFile[]
  onSend?: (message: string) => void
}

type ViewMode = 'preview' | 'code'

export function VibeCoderInterface({ messages, isLoading, codeFiles, onSend }: VibeCoderInterfaceProps) {
  const { themeSettings } = useOrb()
  const [activeFileIndex, setActiveFileIndex] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('preview')
  const [openTabs, setOpenTabs] = useState<number[]>([])
  const [activeTab, setActiveTab] = useState<number>(0)
  const [inputValue, setInputValue] = useState('')
  const [typedCode, setTypedCode] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [planningStep, setPlanningStep] = useState('')
  const [lastError, setLastError] = useState<string | null>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const previewFrameRef = useRef<HTMLIFrameElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const deferredMessages = useDeferredValue(messages)
  const deferredCodeFiles = useDeferredValue(codeFiles)
  const visibleMessages = useMemo(() => deferredMessages.slice(-200), [deferredMessages])

  // Remove triple-backtick code blocks from assistant chat text to avoid code spam
  const stripCodeBlocks = (text: string) => text.replace(/```[\s\S]*?```/g, '').trim()

  // Filter files based on search
  const filteredFiles = codeFiles.map((file, idx) => ({ ...file, originalIndex: idx }))
    .filter(file => file.name.toLowerCase().includes(searchTerm.toLowerCase()))

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
    }
  }, [inputValue])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'PREVIEW_ERROR') {
        setLastError(event.data.message)
      } else if (event.data && event.data.type === 'PREVIEW_SUCCESS') {
        setLastError(null)
      }
    }
    
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [visibleMessages, isLoading])
  
  useEffect(() => {
    if (codeFiles.length > 0) {
      const latestFileIndex = codeFiles.length - 1
      if (!openTabs.includes(latestFileIndex)) {
        setOpenTabs(prev => [...prev, latestFileIndex])
      }
      setActiveTab(latestFileIndex)
      setActiveFileIndex(latestFileIndex)
      if (viewMode === 'code') {
        setTypedCode('')
      }
      setViewMode('preview')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeFiles.length])

  // Mock Planning Steps
  useEffect(() => {
    if (isLoading) {
        const steps = [
            "Analyzing requirements...",
            "Designing component structure...",
            "Generating styles...",
            "Writing implementation..."
        ]
        let stepIdx = 0
        setPlanningStep(steps[0])
        
        const interval = setInterval(() => {
            stepIdx = (stepIdx + 1) % steps.length
            setPlanningStep(steps[stepIdx])
        }, 1500)
        
        return () => clearInterval(interval)
    } else {
        setPlanningStep('')
    }
  }, [isLoading])

  // Typing effect logic
  useEffect(() => {
    const file = codeFiles[activeFileIndex]
    if (isLowSpecDevice()) {
      if (file) setTypedCode(file.content)
      return
    }
    if (file && viewMode === 'code' && isLoading && activeFileIndex === codeFiles.length - 1) {
        setTypedCode('')
        let currentIndex = 0
        const typingSpeed = 0.5
        
        const typeInterval = setInterval(() => {
          if (currentIndex < file.content.length) {
            setTypedCode(file.content.substring(0, currentIndex + 100))
            currentIndex += 100
          } else {
            setTypedCode(file.content)
            clearInterval(typeInterval)
          }
        }, typingSpeed)
        
        return () => clearInterval(typeInterval)
    } else if (file) {
        setTypedCode(file.content)
    }
  }, [viewMode, activeFileIndex, codeFiles, isLoading])
  
  useEffect(() => {
    if (codeFiles.length > 0 && viewMode === 'preview' && previewFrameRef.current) {
      renderPreview()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeFiles, activeFileIndex, viewMode])
  
  const handleTabClick = (index: number) => {
    setActiveTab(index)
    setActiveFileIndex(index)
  }
  
  const closeTab = (index: number, e: React.MouseEvent) => {
    e.stopPropagation()
    const newTabs = openTabs.filter(i => i !== index)
    setOpenTabs(newTabs)
    if (activeTab === index && newTabs.length > 0) {
      setActiveTab(newTabs[newTabs.length - 1])
      setActiveFileIndex(newTabs[newTabs.length - 1])
    }
  }
  
  const renderPreview = () => {
    if (!previewFrameRef.current) return
    
    const activeFile = deferredCodeFiles[activeFileIndex] || codeFiles[activeFileIndex]
    if (!activeFile) return
    
    const iframe = previewFrameRef.current
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
    
    if (!iframeDoc) return
    
    let previewHTML = ''
    
    const isHTML = activeFile.language === 'html' || activeFile.name.endsWith('.html')
    const isReactLike = ['jsx', 'tsx', 'typescript', 'javascript'].includes((activeFile.language || '').toLowerCase()) ||
      /\.(jsx|tsx|ts|js)$/.test(activeFile.name || '')
    const lowSpec = isLowSpecDevice()
    
    if (isHTML) {
      previewHTML = activeFile.content
    } else if (isReactLike && !lowSpec) {
      const processed = (() => {
        let code = activeFile.content || ''
        
        // Aggressive import stripping (handles multiline)
        code = code.replace(/import\s+(?:[\s\S]*?)\s+from\s+['"][^'"]+['"];?/g, '')
        code = code.replace(/import\s+['"][^'"]+['"];?/g, '')
        
        // Convert exports
        code = code.replace(/export\s+default\s+/g, 'window.__VIBE_PREVIEW__ = ')
        code = code.replace(/export\s+(const|var|let|function|class|type|interface)\s+/g, '$1 ')
        code = code.replace(/export\s*\{[^}]+\};?/g, '')
        
        // Fallback for finding the component if no default export
        if (!/window\.__VIBE_PREVIEW__\s*=/.test(code)) {
          const m1 = code.match(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(/)
          const m2 = code.match(/const\s+([A-Z][A-Za-z0-9_]*)\s*=\s*(?:\(|function|memo|forwardRef)/)
          const candidate = (m1 && m1[1]) || (m2 && m2[1])
          if (candidate) {
            code += "\\nwindow.__VIBE_PREVIEW__ = " + candidate + ";"
          }
        }
        
        // Safety
        code = code.split('</script>').join('<\\\\/script>')
        code = code.replace(/`/g, '\\\\`').replace(/\\$\\{/g, '\\\\\\${')
        return code
      })()
      
      previewHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              body { font-family: "Inter", system-ui, -apple-system, sans-serif; padding: 0; margin: 0; background: #ffffff; }
              ::-webkit-scrollbar { width: 6px; height: 6px; }
              ::-webkit-scrollbar-track { background: transparent; }
              ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 3px; }
              ::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
            </style>
            <script src="https://unpkg.com/react@18/umd/react.production.min.js" crossorigin></script>
            <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js" crossorigin></script>
            <script src="https://unpkg.com/@babel/standalone/babel.min.js" crossorigin></script>
            <script src="https://unpkg.com/framer-motion@10.16.4/dist/framer-motion.js" crossorigin></script>
            <style>
              .error-overlay {
                position: fixed; top: 10px; left: 10px; right: 10px; z-index: 1000;
                background: #fee2e2; color: #991b1b; border: 1px solid #fecaca;
                padding: 12px; border-radius: 8px; font-family: monospace;
                display: none; white-space: pre-wrap; font-size: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
              }
            </style>
          </head>
          <body>
            <div id="root" style="padding: 24px"></div>
            <div id="err" class="error-overlay"></div>
            <script>
              (function(){
                var err = document.getElementById('err');
                function showError(msg) {
                  if (!err) return;
                  err.textContent = String(msg);
                  err.style.display = 'block';
                }
                window.addEventListener('error', function(e){
                  showError(e.message || e.error && e.error.message || 'Unknown error');
                });
                var origError = console.error;
                console.error = function(){
                  try { showError(Array.from(arguments).join(' ')); } catch {}
                  if (origError) return origError.apply(console, arguments);
                }
              })();
            </script>
            <script>
              try {
                if (typeof Babel === 'undefined' || typeof React === 'undefined' || typeof ReactDOM === 'undefined') {
                   throw new Error('Development libraries failed to load. Please check your internet connection.');
                }

                const srcCode = \`${processed}\`
                const transformed = Babel.transform(srcCode, { 
                  filename: 'Component.tsx',
                  sourceType: 'script', 
                  presets: [
                    ['typescript', { isTSX: true, allExtensions: true }],
                    ['react', { runtime: 'classic', development: false }]
                  ]
                }).code;
                
                // Setup global environment with mocks for common libraries
                const { useState, useEffect, useMemo, useRef, useCallback, Fragment } = React;
                
                // Mock process.env
                window.process = { env: { NODE_ENV: 'development' } };
                
                // Mock Lucide icons nicely
                const LucideProxy = new Proxy({}, {
                  get: (_, key) => (props) => {
                     return React.createElement('svg', { 
                        ...props, 
                        width: props.size || 24, 
                        height: props.size || 24, 
                        viewBox: "0 0 24 24", 
                        fill: "none", 
                        stroke: "currentColor", 
                        strokeWidth: 2, 
                        strokeLinecap: "round", 
                        strokeLinejoin: "round",
                        style: { ...props.style, minWidth: props.size || 24 }
                     }, 
                     React.createElement('rect', { width: 18, height: 18, x: 3, y: 3, rx: 2 }), 
                     React.createElement('line', { x1: 9, y1: 9, x2: 15, y2: 15 }),
                     React.createElement('line', { x1: 15, y1: 9, x2: 9, y2: 15 }));
                  }
                });
                
                // Make everything available globally
                window.React = React;
                window.useState = useState;
                window.useEffect = useEffect;
                
                // Framer Motion global fallback if CDN fails or for specific exports
                const MotionProxy = window.Motion || new Proxy({}, { 
                  get: (_, key) => ((props) => React.createElement(String(key).toLowerCase(), props, ...(props?.children ?? []))) 
                });
                
                // Inject common library names into scope
                const evalScope = {
                  React,
                  ...React,
                  motion: MotionProxy,
                  AnimatePresence: React.Fragment,
                  ...LucideProxy, // Attempt to provide icons as globals if destructured
                };
                
                // Dynamic proxy for imports that weren't stripped or are referenced as globals
                const ImportProxy = new Proxy({}, {
                   get: (_, key) => {
                      if (key === 'motion') return MotionProxy;
                      return LucideProxy[key] || null;
                   }
                });

                // Execute
                (function(scope){
                   with(scope) {
                      (0, eval)(transformed);
                   }
                })({ ...evalScope, ...ImportProxy });

                var Comp = window.__VIBE_PREVIEW__ && (window.__VIBE_PREVIEW__.default || window.__VIBE_PREVIEW__) || null;
                if (Comp) {
                  var root = ReactDOM.createRoot(document.getElementById('root'));
                  root.render(React.createElement(Comp));
                  window.parent.postMessage({ type: 'PREVIEW_SUCCESS' }, '*');
                } else {
                  document.getElementById('root').innerText = 'No default export component found.';
                }
              } catch (e) {
                document.getElementById('root').innerText = 'Preview error: ' + e.message;
                console.error(e);
                window.parent.postMessage({ type: 'PREVIEW_ERROR', message: e.message }, '*');
              }
            </script>
          </body>
        </html>
      `
    } else {
      previewHTML = `
        <!DOCTYPE html>
        <html>
          <head><style>body { font-family: system-ui; padding: 20px; }</style></head>
          <body>
            <h3>Preview Unavailable</h3>
            <p>File type: ${activeFile.language}</p>
          </body>
        </html>
      `
    }
    
    iframeDoc.open()
    iframeDoc.write(previewHTML)
    iframeDoc.close()
  }

  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return
    onSend?.(inputValue)
    setInputValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleFixError = () => {
    if (!lastError || isLoading) return
    const prompt = `I encountered this error in the preview: "${lastError}". Please analyze the code and fix it.`
    onSend?.(prompt)
    setLastError(null)
  }

  const handleReview = () => {
    if (codeFiles.length === 0 || isLoading) return
    const prompt = "Review the current code deeply. Identify any bugs, UI inconsistencies, or missing features. Then rewrite the code to fix them and improve the overall quality."
    onSend?.(prompt)
  }

  const handleProjectArchitect = async () => {
    if (isLoading) return
    
    // Tell the user what's happening
    onSend?.("🔍 Scanning project structure for architectural analysis...")
    
    try {
        // 1. Fetch file structure
        const response = await fetch('/api/system/list-files', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dirPath: 'src' }) // Start at src to be relevant
        })
        
        const data = await response.json()
        const files = data.files.map((f: any) => f.name).join(', ')
        
        // 2. Send analysis prompt with file context
        const architectPrompt = `I'm acting as the Project Architect. I've scanned the \`src\` directory and found these files: ${files}. 
        
        Please analyze this structure and:
        1. Identify the current architecture pattern.
        2. Suggest 3 high-impact improvements or new features that fit this stack.
        3. Point out any missing standard directories (like utils, hooks, components).
        
        Be critical and constructive.`
        
        // We send this as a hidden system-like message or just a user prompt that includes the context
        // Ideally, we'd append this to the chat history, but for now, we'll just send it as the user.
        // onSend handles the UI update.
        
        // A small delay to simulate "processing" after the first message
        setTimeout(() => {
            onSend?.(architectPrompt)
        }, 1000)
        
    } catch (e) {
        console.error("Architect scan failed", e)
        onSend?.("❌ Failed to scan project structure. Please check server connection.")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className={`flex h-full w-full overflow-hidden ${themeSettings.darkMode ? 'bg-[#09090b]' : 'bg-white'}`}>
      {/* Left Panel: Chat (Fixed width) */}
      <div className={`flex flex-col w-[350px] border-r ${
          themeSettings.darkMode 
            ? 'bg-[#09090b] border-white/5' 
            : 'bg-white border-black/5'
        } h-full`}>
        
        {/* Header */}
        <div className={`h-14 flex items-center px-5 border-b ${themeSettings.darkMode ? 'border-white/5' : 'border-black/5'}`}>
          <div className="flex items-center gap-2">
             <div className="p-1.5 bg-indigo-500 rounded-lg">
               <Sparkles size={16} className="text-white" />
             </div>
             <span className={`text-sm font-semibold tracking-tight ${themeSettings.darkMode ? 'text-white' : 'text-gray-900'}`}>Vibe Coder</span>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center opacity-40 px-8">
              <Terminal size={48} className="text-indigo-500 mb-4 opacity-50" />
              <h3 className="font-medium text-sm mb-1">Start Building</h3>
              <p className="text-xs">Describe your UI component or app idea.</p>
            </div>
          )}
          
          {visibleMessages.map((msg, i) => (
            <motion.div
              key={i}
              className={`flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className={`flex items-center gap-2 text-[10px] uppercase tracking-wider font-semibold opacity-50 ${
                 msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}>
                 {msg.role === 'user' ? 'You' : 'AI Assistant'}
              </div>
              <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white' 
                  : themeSettings.darkMode ? 'bg-white/10 text-gray-200' : 'bg-gray-100 text-gray-700'
              }`}>
                {msg.role === 'assistant' ? stripCodeBlocks(msg.content) : msg.content}
              </div>
            </motion.div>
          ))}
          
          {isLoading && (
            <div className="flex items-center gap-3 px-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              <TextShimmer className="text-xs font-medium opacity-60" duration={1.2}>
                {planningStep || "Thinking..."}
              </TextShimmer>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 pt-2 shrink-0 bg-gradient-to-t from-inherit to-transparent">
          <div className={`relative rounded-2xl overflow-hidden transition-all ring-1 ring-inset ${
            themeSettings.darkMode ? 'bg-[#1c1c1e] ring-white/10 focus-within:ring-indigo-500/50' : 'bg-gray-50 ring-black/5 focus-within:ring-indigo-500/20'
          }`}>
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Vibe Coder..."
              className={`w-full max-h-[150px] py-3 pl-4 pr-12 bg-transparent text-xs resize-none focus:outline-none ${
                themeSettings.darkMode ? 'text-white placeholder-white/20' : 'text-black placeholder-black/20'
              }`}
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className={`absolute right-2 bottom-2 p-1.5 rounded-xl transition-all ${
                !inputValue.trim() || isLoading
                  ? 'opacity-30'
                  : 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-sm'
              }`}
            >
              <Send size={14} />
            </button>
          </div>
          
          {/* Context Action Buttons */}
          <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
             {lastError ? (
               <button
                 onClick={handleFixError}
                 disabled={isLoading}
                 className="px-3 py-1.5 text-[10px] font-medium bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors flex-shrink-0 animate-pulse"
               >
                 🔧 Fix Error
               </button>
             ) : (
               <button
                 onClick={handleReview}
                 disabled={isLoading || codeFiles.length === 0}
                 className="px-3 py-1.5 text-[10px] font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors flex-shrink-0"
               >
                 ✨ Review & Improve
               </button>
             )}
             <button
               onClick={handleProjectArchitect}
               disabled={isLoading}
               className="px-3 py-1.5 text-[10px] font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors flex-shrink-0"
             >
               🏗️ Project Architect
             </button>
          </div>
        </div>
      </div>

      {/* Right Panel: Workspace */}
      <div className={`flex-1 flex flex-col min-w-0 h-full relative ${
        themeSettings.darkMode ? 'bg-[#09090b]' : 'bg-white'
      }`}>
        {/* Workspace Header */}
        <div className={`h-14 flex items-center justify-between px-4 border-b shrink-0 ${
          themeSettings.darkMode ? 'border-white/5' : 'border-black/5'
        }`}>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-1 mr-4">
            {openTabs.map(idx => (
              <button
                key={idx}
                onClick={() => handleTabClick(idx)}
                className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all border ${
                  activeTab === idx
                    ? themeSettings.darkMode 
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 shadow-sm' 
                      : 'bg-indigo-50 text-indigo-600 border-indigo-200 shadow-sm'
                    : 'border-transparent opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <FileCode size={12} className={activeTab === idx ? 'text-indigo-500' : 'opacity-70'} />
                <span className="truncate max-w-[120px]">{codeFiles[idx].name}</span>
                <span
                  onClick={(e) => closeTab(idx, e)}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                  <X size={10} />
                </span>
              </button>
            ))}
          </div>

          {/* View Mode Switcher */}
          <div className={`flex p-1 rounded-xl ${
            themeSettings.darkMode ? 'bg-white/5' : 'bg-gray-100'
          }`}>
            <button
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all flex items-center gap-1.5 ${
                viewMode === 'preview'
                  ? themeSettings.darkMode ? 'bg-[#2c2c2e] text-white shadow-sm' : 'bg-white text-black shadow-sm'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              <Eye size={12} />
              Preview
            </button>
            <button
              onClick={() => setViewMode('code')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all flex items-center gap-1.5 ${
                viewMode === 'code'
                  ? themeSettings.darkMode ? 'bg-[#2c2c2e] text-white shadow-sm' : 'bg-white text-black shadow-sm'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              <Code size={12} />
              Code
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden relative bg-transparent">
          {viewMode === 'preview' ? (
            <div className={`w-full h-full flex flex-col p-4 ${themeSettings.darkMode ? 'bg-[#09090b]' : 'bg-white'}`}>
               <div className={`flex-1 rounded-xl overflow-hidden border shadow-sm ${
                 themeSettings.darkMode ? 'border-white/5 bg-white' : 'border-black/5 bg-white'
               }`}>
                 {isLoading && codeFiles.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm z-20">
                       <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-500 rounded-full animate-spin mb-4" />
                       <span className="text-xs font-medium text-gray-400">Generating Preview...</span>
                    </div>
                 )}
                 <iframe
                  ref={previewFrameRef}
                  className="w-full h-full border-0"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  title="Live Preview"
                />
               </div>
            </div>
          ) : (
            <div className="flex h-full">
              {/* Minimal File List */}
              <div className={`w-48 border-r flex flex-col ${
                themeSettings.darkMode ? 'bg-[#1c1c1e]/30 border-white/5' : 'bg-gray-50/50 border-black/5'
              }`}>
                 <div className="p-3">
                   <div className={`flex items-center gap-2 px-2 py-1.5 rounded-lg ${
                     themeSettings.darkMode ? 'bg-white/5' : 'bg-white border border-black/5'
                   }`}>
                     <Search size={12} className="opacity-40" />
                     <input 
                        type="text" 
                        placeholder="Search files..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent text-[10px] outline-none flex-1 min-w-0"
                     />
                   </div>
                 </div>
                 <div className="flex-1 overflow-y-auto px-2 pb-2">
                   <div className="px-2 py-1.5 text-[9px] font-bold tracking-wider opacity-40 uppercase">Source</div>
                   {filteredFiles.map((file) => (
                     <button
                       key={file.originalIndex}
                       onClick={() => {
                         if (!openTabs.includes(file.originalIndex)) setOpenTabs([...openTabs, file.originalIndex])
                         setActiveTab(file.originalIndex)
                         setActiveFileIndex(file.originalIndex)
                       }}
                       className={`w-full px-3 py-2 text-[12px] font-medium flex items-center gap-2.5 rounded-xl transition-all mb-1 relative overflow-hidden ${
                         activeFileIndex === file.originalIndex 
                           ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 shadow-sm' 
                           : 'opacity-70 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-white/5 text-gray-600 dark:text-gray-300'
                       }`}
                     >
                       {activeFileIndex === file.originalIndex && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/4 bg-indigo-500 rounded-r-full" />
                       )}
                       <FileText size={14} className={activeFileIndex === file.originalIndex ? 'text-indigo-500' : 'opacity-70'} />
                       <span className="truncate">{file.name}</span>
                     </button>
                   ))}
                 </div>
              </div>

              {/* Code Editor */}
              <div className={`flex-1 ${
                themeSettings.darkMode ? 'bg-[#1e1e1e]' : 'bg-[#fafafa]'
              }`}>
                {codeFiles[activeFileIndex] ? (
                  <Suspense
                    fallback={
                      <div className="flex items-center justify-center h-full opacity-40 text-xs">Loading Editor...</div>
                    }
                  >
                    <LazySyntaxHighlighter
                      language={codeFiles[activeFileIndex].language || 'typescript'}
                      customStyle={{
                        margin: 0,
                        height: '100%',
                        fontSize: '13px',
                        lineHeight: '1.6',
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                        background: themeSettings.darkMode ? '#1e1e1e' : '#fafafa',
                        padding: '24px',
                      }}
                      showLineNumbers={!isLowSpecDevice()}
                      lineNumberStyle={{ opacity: 0.3, minWidth: '2.5em', paddingRight: '1em' }}
                    >
                      {typedCode || codeFiles[activeFileIndex].content}
                    </LazySyntaxHighlighter>
                  </Suspense>
                ) : (
                  <div className="h-full flex items-center justify-center opacity-30">
                    <div className="text-center">
                      <Code size={40} className="mb-4 mx-auto opacity-50" />
                      <p className="text-xs font-medium">Select a file to view code</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
