import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './ui/App'
import { applyLanguage } from './ui/language'
import { applyTheme } from './ui/theme'
import './style.css'

applyLanguage()
applyTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
