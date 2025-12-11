import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const rootEl = document.getElementById('root')!

if (import.meta.env.DEV) {
  createRoot(rootEl).render(<App />)
} else {
  createRoot(rootEl).render(<App />)
}
