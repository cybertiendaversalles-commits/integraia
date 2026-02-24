import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import INTEGRAIA from './INTEGRAIA.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <INTEGRAIA />
  </StrictMode>,
)
