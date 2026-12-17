import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, Inbox } from 'lucide-react'
import { intakeEndpoint, intakeKinds, intakeSourceLabel, intakeStatuses, legacyBriefTopic } from '@/lib/alliance-intake'
import type { IntakeKind, IntakeReviewDetail, IntakeReviewRow, IntakeStatus } from '@/lib/alliance-intake'
import { legacyPaths } from '@/content/legacy'
import { Select } from './admin-fields'

const kinds: Record<IntakeKind, string> = { application: 'Aplikasi Alliance', session: 'Discovery Session', support: 'Dukungan, mitra & LEGACY', contact: 'Pesan kontak' }
const statuses: Record<IntakeStatus, string> = { pending: 'Baru', in_review: 'Diproses', closed: 'Selesai' }
const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const fieldLabels: Record<string, string> = {
  name: 'Nama', email: 'Email', segment: 'Segmen', level: 'Tahap perkembangan', city: 'Kota',
  portfolio: 'Tautan karya', need: 'Kebutuhan', motivation: 'Motivasi', format: 'Format',
  notes: 'Catatan', sessionType: 'Jenis sesi', topic: 'Topik', legacyPath: 'Jalur LEGACY', source: 'Asal kiriman'
}
type Request = <T>(path: string, options?: RequestInit) => Promise<T>

function legacyPathLabel(value: string) {
  return legacyPaths.find(path => path.id === value)?.title ?? value
}

export default function AdminIntake({ api }: { api: Request }) {
  const [kind, setKind] = useState('')
  const [status, setStatus] = useState<IntakeStatus>('pending')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<{ rows: IntakeReviewRow[]; more: boolean } | null>(null)
  const [selected, setSelected] = useState('')
  const [detail, setDetail] = useState<IntakeReviewDetail | null>(null)
  const [refresh, setRefresh] = useState(0)
  const [retryDetail, setRetryDetail] = useState(0)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [listError, setListError] = useState('')
  const [detailError, setDetailError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [intakePaused, setIntakePaused] = useState(false)
  const readerHeading = useRef<HTMLHeadingElement>(null)
  const listHeading = useRef<HTMLHeadingElement>(null)
  const detailReference = detail?.reference

  useEffect(() => {
    const controller = new AbortController()
    fetch(intakeEndpoint, { signal: controller.signal, cache: 'no-store' })
      .then(async response => response.status === 404 || (response.ok && (await response.json()).mode === 'disabled'))
      .then(paused => { if (!controller.signal.aborted) setIntakePaused(paused) })
      .catch(() => {})
    return () => controller.abort()
  }, [refresh])

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams({ page: String(page) })
    if (kind) query.set('kind', kind)
    query.set('status', status)
    setItems(null)
    setListError('')
    api<{ rows: IntakeReviewRow[]; more: boolean }>('intake?' + query, { signal: controller.signal })
      .then(data => {
        if (controller.signal.aborted) return
        if (page > 1 && !data.rows.length) setPage(page - 1)
        else setItems(data)
      })
      .catch(error => { if (!controller.signal.aborted) setListError(error.message) })
    return () => controller.abort()
  }, [api, kind, status, page, refresh])

  useEffect(() => {
    if (!selected) return
    const controller = new AbortController()
    setDetail(null)
    setDetailError('')
    api<{ row: IntakeReviewDetail }>('intake/' + selected, { signal: controller.signal })
      .then(({ row }) => {
        if (controller.signal.aborted) return
        setDetail(row)
      })
      .catch(error => { if (!controller.signal.aborted) setDetailError(error.message) })
    return () => controller.abort()
  }, [api, selected, retryDetail])

  useEffect(() => {
    if (detailReference) readerHeading.current?.focus()
  }, [detailReference])

  function open(reference: string) {
    setSelected(reference)
    setDetail(null)
    setDetailError('')
    setMessage('')
    setSaveError('')
    if (!reference) requestAnimationFrame(() => listHeading.current?.focus())
  }

  async function saveStatus(nextStatus: IntakeStatus) {
    if (!detail || saving) return
    setSaving(true)
    setMessage('')
    setSaveError('')
    try {
      await api('intake/' + detail.reference, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) })
      setDetail({ ...detail, status: nextStatus })
      setRefresh(value => value + 1)
      setMessage('Status peninjauan tersimpan.')
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Status belum tersimpan.')
    } finally {
      setSaving(false)
    }
  }

  const brief = detail?.data.topic === legacyBriefTopic
  const title = detail && (detail.data.topic || kinds[detail.kind])
  const reply = detail?.data.email?.trim()
  const messageFields = ['notes', 'motivation', 'need']
  const details = <section className='admin-inbox-reader' aria-label='Detail kiriman'>
    {!selected ? <div className='admin-inbox-empty'><Inbox size={24} aria-hidden /><h2>Pilih kiriman</h2><p>Isi pesan dan tindakan peninjauan akan tampil di sini.</p></div> : <>
      <button className='admin-text-button admin-inbox-back' type='button' disabled={saving} onClick={() => open('')}>
        <ArrowLeft size={16} aria-hidden />Kembali ke antrean
      </button>
      {detailError ? <>
        <p className='admin-notice' data-error='true' role='alert'>{detailError}</p>
        <button type='button' className='admin-fit' onClick={() => setRetryDetail(value => value + 1)}>Coba muat detail lagi</button>
      </> : !detail ? <p role='status'>Memuat detail kiriman…</p> : <>
        {saveError && <p className='admin-notice' data-error='true' role='alert'>{saveError}</p>}
        {message && <p className='admin-notice' role='status'>{message}</p>}
        <header className='admin-inbox-reader-heading'>
          <span className='admin-badge' data-tone={detail.status === 'pending' ? 'pending' : detail.status === 'closed' ? 'ok' : undefined}>{statuses[detail.status]}</span>
          <h2 ref={readerHeading} tabIndex={-1}>{title}</h2>
          <p className='admin-muted'>{detail.data.name && <strong>{detail.data.name}</strong>}{detail.data.name && ' · '}{dateFormat.format(new Date(detail.createdAt))} WIB</p>
        </header>
        <div className='admin-actions admin-inbox-reader-actions'>
          {detail.status !== 'closed' && <button type='button' className='admin-primary' disabled={saving}
            onClick={() => void saveStatus(detail.status === 'pending' ? 'in_review' : 'closed')}>{detail.status === 'pending' ? 'Mulai tinjau' : 'Tandai selesai'}</button>}
          {detail.status === 'closed' && <button type='button' disabled={saving} onClick={() => void saveStatus('in_review')}>Buka kembali</button>}
        </div>
        <dl className='admin-intake-detail admin-inbox-message'>
          {messageFields.map(key => detail.data[key] && <div key={key}><dt>{key === 'notes' ? (brief ? 'Isi brief' : 'Pesan') : fieldLabels[key]}</dt><dd>{detail.data[key]}</dd></div>)}
        </dl>
        {reply && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(reply) && <details className='admin-details'>
          <summary>Tindak lanjut</summary>
          <p className='admin-muted'>{reply}</p>
          <div className='admin-actions'>
            <button type='button' onClick={() => void navigator.clipboard.writeText(reply).then(() => setMessage('Alamat email disalin.')).catch(() => setMessage('Alamat email bisa disalin dari detail kiriman.'))}>Salin email</button>
            <a href={'mailto:' + encodeURIComponent(reply).replace('%40', '@') + '?subject=' + encodeURIComponent('Distrik Berisik · ' + title)}>Buka email</a>
          </div>
        </details>}
        <details className='admin-details'>
          <summary>Informasi kiriman</summary>
          <dl className='admin-intake-detail'>
            {Object.entries(detail.data).filter(([key, value]) => value && !['name', ...messageFields].includes(key)).map(([key, value]) => <div key={key}>
              <dt>{fieldLabels[key] ?? key}</dt><dd>{key === 'legacyPath' ? legacyPathLabel(value) : key === 'source' ? intakeSourceLabel(value) : value}</dd>
            </div>)}
            <div><dt>Referensi</dt><dd>{detail.reference}</dd></div>
            <div><dt>Persetujuan</dt><dd>{detail.consentVersion ? 'Tercatat' : 'Belum tercatat'}</dd></div>
          </dl>
        </details>
      </>}
    </>}
  </section>

  return <div className='admin-inbox' data-selected={Boolean(selected)} data-has-items={Boolean(items?.rows.length)}>
    <section className='admin-inbox-list' aria-label='Antrean kiriman'>
    <div className='admin-inbox-list-heading'><h2 ref={listHeading} tabIndex={-1}>Kiriman</h2><button type='button' className='admin-text-button' disabled={saving} onClick={() => setRefresh(value => value + 1)}>Muat ulang</button></div>
    <div className='admin-switcher' role='group' aria-label='Status antrean'>
      {intakeStatuses.map(value => <button key={value} type='button' disabled={saving} aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1); if (selected) open('') }}>{statuses[value]}</button>)}
    </div>
    <fieldset className='admin-inbox-filter' disabled={saving}>
      <Select label='Jenis kiriman' value={kind} onChange={value => { setKind(value); setPage(1); if (selected) open('') }}
        options={[{ value: '', label: 'Semua jenis' }, ...intakeKinds.map(value => ({ value, label: kinds[value] }))]} />
    </fieldset>
    {listError ? <>
      <p className='admin-notice' data-error='true' role='alert'>{listError}</p>
      <button type='button' className='admin-fit' onClick={() => setRefresh(value => value + 1)}>Coba muat antrean lagi</button>
    </> : items?.rows.length ? <ul className='admin-record-list'>{items.rows.map(row => {
      const brief = row.topic === legacyBriefTopic
      const context = row.context && (brief ? legacyPathLabel(row.context) : row.context)
      return <li key={row.reference}>
        <button type='button' className='admin-record-button' aria-pressed={selected === row.reference} disabled={saving} onClick={() => { if (selected !== row.reference) open(row.reference) }}>
          <span><strong>{brief ? legacyBriefTopic : kinds[row.kind]}</strong>
            {context && <small>{context}</small>}
            <small>{[row.source && intakeSourceLabel(row.source), dateFormat.format(new Date(row.createdAt)) + ' WIB'].filter(Boolean).join(' · ')}</small>
          </span>
          <ChevronRight size={16} aria-hidden />
        </button>
      </li>
    })}</ul> : items ? <div className='admin-inbox-empty' role='status'>
      <Inbox size={24} aria-hidden />
      <h3>{status === 'pending' && !kind ? 'Belum ada kiriman baru' : 'Tidak ada kiriman untuk filter ini'}</h3>
      {intakePaused && status === 'pending' && !kind && <p>Penerimaan formulir publik belum aktif.</p>}
    </div> : <p role='status'>Memuat antrean…</p>}
    {!listError && (page > 1 || items?.more) && <div className='admin-actions'>
      <button type='button' disabled={saving || page === 1 || !items} onClick={() => setPage(page - 1)}>Sebelumnya</button>
      <span>Halaman {page}</span>
      <button type='button' disabled={saving || !items?.more} onClick={() => setPage(page + 1)}>Berikutnya</button>
    </div>}
    </section>
    {details}
  </div>
}
