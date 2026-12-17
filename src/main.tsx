import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import type { CmsSnapshot } from './content/cms'
import './styles/index.css'

const Admin = lazy(() => import('./components/admin'))
const Site = lazy(() => import('./site'))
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

async function start() {
  if (path === '/' && window.location.hash) {
    const { districtHomeDestination } = await import('./content/district')
    const destination = districtHomeDestination(window.location.hash)
    if (destination && destination !== '/') {
      const next = new URL(destination, window.location.origin)
      next.search = window.location.search
      window.location.replace(next)
      return
    }
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Suspense fallback={isAdmin ? <p role='status'>Memuat panel admin…</p> : null}>
        {isAdmin ? <Admin /> : <Site snapshot={initialSnapshot()} />}
      </Suspense>
    </StrictMode>
  )
}

void start()
