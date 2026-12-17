import '../../src/styles/index.css'
import { createRoot } from 'react-dom/client'
import { Workspace } from '../../src/components/admin-workspace'
import { AdminRequestError } from '../../src/components/admin-api'
import { newEntry, seedCms } from '../../src/content/cms'
import type { IntakeReviewDetail, IntakeStatus } from '../../src/lib/alliance-intake'

const params = new URLSearchParams(window.location.search)
let failMedia = params.has('failMedia')
let failDetail = params.has('failDetail')
const receipt: IntakeReviewDetail = {
  reference: '00000000-0000-4000-8000-000000000001', kind: 'support', status: 'pending',
  createdAt: '2026-12-15T08:00:00Z', updatedAt: '2026-12-15T08:00:00Z', consentVersion: 'district-intake-v1',
  data: { name: 'Studio Contoh', email: 'contoh@example.test', topic: 'Brief proyek LEGACY', legacyPath: 'production', notes: 'Kampanye literasi', source: '/legacy' }
}

const baseline = structuredClone(seedCms)
if (params.has('largeDraft')) {
  const text = 'Contoh isi artikel untuk pengujian editor. '.repeat(25)
  baseline.collections.articles = Array.from({ length: 200 }, (_, index) => ({
    ...newEntry(crypto.randomUUID(), 'artikel-' + index), title: 'Artikel ' + index, description: text,
    blocks: Array.from({ length: 12 }, () => ({ type: 'paragraph', text }))
  }))
}
let draft = structuredClone(baseline)
let published = baseline
let revision = 1
let releaseId = 'fixture'
const releases: { id: string; state: 'scheduled' | 'published' | 'cancelled'; scheduledAt: string | null; createdAt: string; note: string }[] = []
async function api<T>(path: string, options?: RequestInit): Promise<T> {
  performance.mark('fixture-request:' + path)
  let result: unknown
  if (path === 'draft') {
    if (options?.method === 'PUT') {
      const next = JSON.parse(String(options.body))
      if (params.has('conflict') || next.revision !== revision) throw new AdminRequestError('Draf telah berubah.', 409)
      draft = next.snapshot
      revision++
    }
    result = { draft: structuredClone(draft), revision, releaseId }
  } else if (path === 'published') result = { snapshot: published }
  else if (path === 'releases') result = { releases: structuredClone(releases) }
  else if (path === 'publish') {
    const { scheduledAt, note } = JSON.parse(String(options?.body))
    const id = crypto.randomUUID()
    releases.unshift({ id, state: scheduledAt ? 'scheduled' : 'published', scheduledAt, createdAt: new Date().toISOString(), note })
    if (!scheduledAt) { published = structuredClone(draft); releaseId = id }
    result = { id }
  } else if (path.startsWith('schedule/') && options?.method === 'DELETE') {
    const release = releases.find(item => item.id === path.slice('schedule/'.length))
    if (!release) throw new Error('Jadwal uji tidak ditemukan.')
    release.state = 'cancelled'
    result = { cancelled: true }
  }
  else if (path === 'media?scope=draft') {
    if (params.has('slowMedia')) await new Promise(resolve => setTimeout(resolve, 1_200))
    if (failMedia) { failMedia = false; throw new Error('Media uji gagal dimuat.') }
    performance.mark('fixture-media-ready')
    result = { images: {} }
  } else if (path.startsWith('intake?')) {
    const query = new URLSearchParams(path.slice('intake?'.length))
    const { data, consentVersion, ...row } = receipt
    const matches = (!query.has('status') || query.get('status') === row.status) &&
      (!query.has('kind') || query.get('kind') === row.kind) && (!query.has('topic') || query.get('topic') === data.topic)
    result = { rows: matches ? [{ ...row, context: data.legacyPath, source: data.source, topic: data.topic }] : [], more: false }
  } else if (path === 'intake/' + receipt.reference) {
    if (options?.method === 'PATCH') {
      receipt.status = (JSON.parse(String(options.body)) as { status: IntakeStatus }).status
      result = { status: receipt.status }
    } else {
      if (failDetail) { failDetail = false; throw new Error('Detail uji gagal dimuat.') }
      result = { row: structuredClone(receipt) }
    }
  }
  else throw new Error('Unsupported fixture action')
  return result as T
}
createRoot(document.getElementById('root')!).render(<Workspace api={api} user='fixture@example.test' uploadLimitMb={4} />)
