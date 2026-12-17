import { useEffect, useState, type MouseEvent } from 'react'
import Site from '../site'
import type { AdminApi, Draft } from './admin-api'

export default function DraftPreview({ api }: { api: AdminApi }) {
  const [data, setData] = useState<(Draft & { images: Record<string, string> }) | null>(null)
  const [error, setError] = useState('')
  const params = new URLSearchParams(window.location.search)
  const path = new URL(params.get('path') ?? '/', window.location.origin)
  useEffect(() => {
    let active = true
    api<Draft & { images: Record<string, string> }>('preview')
      .then(data => { if (active) setData(data) })
      .catch(error => { if (active) setError(error.message) })
    return () => { active = false }
  }, [api])

  function follow(event: MouseEvent) {
    const link = (event.target as HTMLElement).closest('a[href]')
    const href = link?.getAttribute('href')
    if (!href || href.startsWith('#')) return
    event.preventDefault()
    if (href.startsWith('/') && !href.startsWith('/admin') && !href.startsWith('//')) {
      window.location.search = new URLSearchParams({ path: href }).toString()
    }
  }

  if (!data) return <main className='admin-theme admin-preview-state' role='status'>{error || 'Memuat pratinjau…'}</main>
  return <div onClickCapture={follow} onSubmitCapture={event => {
    if (!(event.target as HTMLElement).matches('[data-preview-local],form[method=dialog]')) event.preventDefault()
  }}>
    <Site snapshot={data.draft} preview images={data.images} pathname={path.pathname} search={path.search} />
  </div>
}
