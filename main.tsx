import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Site from './site'
import './index.css'

if (import.meta.env.DEV) {
  void import('react-grab')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Site />
  </StrictMode>
)
