import { useEffect, useState } from 'react'
import { intakeKinds, intakeStatuses } from '@/lib/alliance-intake'
import type { IntakeKind, IntakeReviewDetail, IntakeReviewRow, IntakeStatus } from '@/lib/alliance-intake'
import { Select } from './admin-fields'

const kinds: Record<IntakeKind, string> = { application: 'Aplikasi Alliance', session: 'Discovery Session', support: 'Dukungan dan mitra' }
const statuses: Record<IntakeStatus, string> = { pending: 'Baru', in_review: 'Dalam peninjauan', closed: 'Ditutup' }
const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const fieldLabels: Record<string, string> = {
  name: 'Nama', email: 'Email', segment: 'Segmen', level: 'Tahap perkembangan', city: 'Kota',
  portfolio: 'Tautan karya', need: 'Kebutuhan', motivation: 'Motivasi', format: 'Format',
  notes: 'Catatan', sessionType: 'Jenis sesi', topic: 'Topik'
}
type Request = <T>(path: string, options?: RequestInit) => Promise<T>

export default function AdminIntake({ api }: { api: Request }) {
  const [kind, setKind] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<{ rows: IntakeReviewRow[]; more: boolean } | null>(null)
  const [selected, setSelected] = useState('')
  const [detail, setDetail] = useState<IntakeReviewDetail | null>(null)
  const [nextStatus, setNextStatus] = useState<IntakeStatus>('pending')
  const [refresh, setRefresh] = useState(0)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams({ page: String(page) })
    if (kind) query.set('kind', kind)
    if (status) query.set('status', status)
    setItems(null)
    setError('')
    api<{ rows: IntakeReviewRow[]; more: boolean }>('intake?' + query, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setItems(data) })
      .catch(error => { if (!controller.signal.aborted) setError(error.message) })
    return () => controller.abort()
  }, [api, kind, status, page, refresh])

  useEffect(() => {
    if (!selected) return
    const controller = new AbortController()
    api<{ row: IntakeReviewDetail }>('intake/' + selected, { signal: controller.signal })
      .then(({ row }) => {
        if (controller.signal.aborted) return
        setDetail(row)
        setNextStatus(row.status)
      })
      .catch(error => { if (!controller.signal.aborted) setError(error.message) })
    return () => controller.abort()
  }, [api, selected])

  async function saveStatus() {
    if (!detail || saving) return
    setSaving(true)
    setMessage('')
    setError('')
    try {
      await api('intake/' + detail.reference, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) })
      setDetail({ ...detail, status: nextStatus })
      setMessage('Status peninjauan tersimpan.')
      setRefresh(value => value + 1)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Status belum tersimpan.')
    } finally {
      setSaving(false)
    }
  }

  return <section className='admin-card'>
    {error && <p className='admin-notice' data-error='true' role='alert'>{error}</p>}
    {message && <p className='admin-notice' role='status'>{message}</p>}
    {selected ? <>
      <button className='admin-text-button' type='button' disabled={saving}
        onClick={() => { setSelected(''); setDetail(null); setMessage(''); setError('') }}>Kembali ke antrean</button>
      {detail ? <>
        <div><h2>{kinds[detail.kind]}</h2><p className='admin-muted'>{detail.reference}</p></div>
        <dl className='admin-intake-detail'>
          {Object.entries(detail.data).map(([key, value]) => value && <div key={key}><dt>{fieldLabels[key] ?? key}</dt><dd>{value}</dd></div>)}
          <div><dt>Persetujuan</dt><dd>{detail.consentVersion}</dd></div>
        </dl>
        <Select label='Status peninjauan' value={nextStatus} onChange={value => setNextStatus(value as IntakeStatus)}
          options={intakeStatuses.map(value => ({ value, label: statuses[value] }))} />
        <button type='button' className='admin-primary admin-fit' disabled={saving || nextStatus === detail.status}
          onClick={() => void saveStatus()}>Simpan status</button>
      </> : !error && <p role='status'>Memuat detail kiriman…</p>}
    </> : <>
      <div className='admin-fields-grid'>
        <Select label='Jenis kiriman' value={kind} onChange={value => { setKind(value); setPage(1) }}
          options={[{ value: '', label: 'Semua jenis' }, ...intakeKinds.map(value => ({ value, label: kinds[value] }))]} />
        <Select label='Status' value={status} onChange={value => { setStatus(value); setPage(1) }}
          options={[{ value: '', label: 'Semua status' }, ...intakeStatuses.map(value => ({ value, label: statuses[value] }))]} />
      </div>
      {items?.rows.length ? <ul className='admin-record-list'>{items.rows.map(row => <li key={row.reference}>
        <button type='button' className='admin-record-button' onClick={() => { setError(''); setSelected(row.reference) }}>
          <span><strong>{kinds[row.kind]}</strong><small>{dateFormat.format(new Date(row.createdAt))} WIB</small></span>
          <span className='admin-badge'>{statuses[row.status]}</span>
        </button>
      </li>)}</ul> : !error && <p role='status'>{items ? 'Belum ada kiriman untuk filter ini.' : 'Memuat antrean…'}</p>}
      {(page > 1 || items?.more) && <div className='admin-actions'>
        <button type='button' disabled={page === 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
        <span>Halaman {page}</span>
        <button type='button' disabled={!items?.more} onClick={() => setPage(page + 1)}>Berikutnya</button>
      </div>}
      {error && <button type='button' className='admin-fit' onClick={() => setRefresh(value => value + 1)}>Coba muat lagi</button>}
    </>}
  </section>
}
