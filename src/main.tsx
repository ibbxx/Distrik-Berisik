import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import Site from './site'
import type { CmsSnapshot } from './content/cms'
import './styles/index.css'

const Admin = lazy(() => import('./components/admin'))
const path = window.location.pathname
const isAdmin = path === '/admin' || path.startsWith('/admin/')
function initialSnapshot(): CmsSnapshot | undefined {
  try {
    const snapshot = JSON.parse(document.getElementById('db-cms')?.textContent ?? 'null')
    if (snapshot?.schemaVersion === 1) return snapshot
  } catch {
    return undefined
  }
}

if (import.meta.env.DEV) {
  void import('react-grab')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdmin ? <Suspense fallback={<p role='status'>Memuat panel admin…</p>}><Admin /></Suspense> : <Site snapshot={initialSnapshot()} />}
  </StrictMode>
)
