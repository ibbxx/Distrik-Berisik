import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { createClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, ChevronRight, ClipboardList, ExternalLink, FileText, ImagePlus, LayoutDashboard, Layers, LogOut, Save, Settings } from 'lucide-react'
import Site from '../site'
import { cmsPublicPaths, collectionKeys, collections, emptySeo, entryBases, resolveCmsRoute, routedCollections } from '@/content/cms'
import type { CmsEntry, CmsSnapshot, Collection, MediaAsset } from '@/content/cms'
import { cmsCatalog } from '@/content/cms-catalog'
import { Check, EntryEditor, Field, ListEditor, MediaSlots, Select, SeoFields, createRecord } from './admin-fields'
import type { Library } from './admin-fields'
import './admin.css'

type Draft = { draft: CmsSnapshot; revision: number; releaseId: string }
type Release = { id: string; state: 'published' | 'scheduled' | 'cancelled'; scheduledAt: string | null; publishedAt: string | null; createdAt: string; note: string }
type AdminApi = <T>(path: string, options?: RequestInit) => Promise<T>
const emptyLibrary: Library = { assets: [], images: {} }
const projectUrl = import.meta.env.VITE_SUPABASE_URL
const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const supabase = projectUrl && publicKey ? createClient(projectUrl, publicKey, {
  auth: { storage: window.sessionStorage, persistSession: true, detectSessionInUrl: false }
}) : null
const tabs = [
  { key: 'overview', label: 'Ringkasan', title: 'Ringkasan situs', description: 'Kelola konten, foto, dan perubahan yang akan terbit.', icon: LayoutDashboard },
  { key: 'pages', label: 'Halaman', title: 'Teks halaman', description: 'Cari dan ubah teks atau tautan yang tampil di situs.', icon: FileText },
  { key: 'records', label: 'Koleksi', title: 'Koleksi editorial', description: 'Kelola artikel, program, profil kreator, dan koleksi lainnya.', icon: Layers },
  { key: 'media', label: 'Foto', title: 'Kelola foto', description: 'Unggah foto ke pustaka atau ganti foto pada halaman situs.', icon: Camera },
  { key: 'settings', label: 'Pengaturan', title: 'Pengaturan situs', description: 'Atur kontak, menu, dan informasi halaman untuk mesin pencari.', icon: Settings },
  { key: 'publish', label: 'Penerbitan', title: 'Penerbitan', description: 'Periksa perubahan draf sebelum menerbitkannya ke situs publik.', icon: ClipboardList }
] as const
type Tab = (typeof tabs)[number]['key']
const dateTimeWib = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const pageNames: Record<string, string> = {
  Home: 'Beranda', 'Hero Elias': 'Hero Beranda', About: 'Tentang', Programs: 'Program',
  Research: 'Riset', Tools: 'Alat interaktif', Contact: 'Kontak'
}
const pageName = (group: string) => pageNames[group] ?? group

class AdminRequestError extends Error {
  constructor(message: string, readonly status: number) { super(message) }
}

async function requestAdmin<T>(token: string, path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Authorization', 'Bearer ' + token)
  if (options.body && !(options.body instanceof Blob)) headers.set('Content-Type', 'application/json')
  const response = await fetch('/api/admin/' + path, { ...options, headers, cache: 'no-store' })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new AdminRequestError(data?.error ?? 'Panel sedang tidak tersedia. Coba kembali.', response.status)
  return data as T
}

function Login({ enabled }: { enabled: boolean | null }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [method, setMethod] = useState<'password' | 'email'>('password')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!supabase || !enabled || busy) return
    setBusy(true)
    setMessage('')
    try {
      if (method === 'password') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) setMessage(error.status === 429 ? 'Tunggu sebentar sebelum mencoba masuk lagi.' : 'Email atau kata sandi tidak cocok.')
      } else if (sent) {
        const { error } = await supabase.auth.verifyOtp({ type: 'email', email: email.trim(), token: code.trim() })
        if (error) setMessage('Kode tidak valid atau kedaluwarsa. Periksa email atau minta kode kembali.')
      } else {
        const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false } })
        setMessage(error?.status === 429 ? 'Tunggu sebentar sebelum meminta kode kembali.' : 'Jika akun tersedia, kode akan dikirim ke email tersebut.')
        if (error?.status !== 429) setSent(true)
      }
    } catch {
      setMessage('Layanan masuk sedang tidak tersedia. Coba kembali.')
    } finally {
      setBusy(false)
    }
  }

  return <main className='admin-login admin-theme'>
    <div className='admin-login-card'>
      <a href='/' className='admin-wordmark'><span className='admin-brand-mark' aria-hidden>DB</span>Distrik Berisik</a>
      <h1>Masuk panel admin</h1>
      <p className='admin-muted'>Gunakan akun yang diberi akses untuk mengelola situs.</p>
      {enabled === false || !supabase ? (
        <p>Hubungkan Supabase CMS di server untuk mengaktifkan panel.</p>
      ) : enabled === null ? <p role='status'>Memeriksa koneksi panel…</p> : (
        <form onSubmit={submit} className='admin-form-grid'>
          <label className='admin-field'>Email admin<input type='email' required autoComplete='email' value={email} readOnly={sent} onChange={event => setEmail(event.target.value)} /></label>
          {method === 'password' && <label className='admin-field'>Kata sandi<input type='password' required autoComplete='current-password' value={password} onChange={event => setPassword(event.target.value)} /></label>}
          {sent && <label className='admin-field'>Kode dari email<input required inputMode='numeric' autoComplete='one-time-code' value={code} maxLength={10} onChange={event => setCode(event.target.value)} /></label>}
          <div className='admin-login-actions'>
            <button type='submit' className='admin-primary' disabled={busy}>{method === 'password' || sent ? 'Masuk' : 'Kirim kode masuk'}</button>
            {sent && <button type='button' disabled={busy} onClick={() => { setSent(false); setCode(''); setMessage('') }}>Gunakan email lain atau minta kode baru</button>}
            {!sent && <button type='button' disabled={busy} onClick={() => {
              setMethod(method === 'password' ? 'email' : 'password')
              setPassword('')
              setMessage('')
            }}>{method === 'password' ? 'Masuk dengan kode email' : 'Masuk dengan kata sandi'}</button>}
          </div>
          {!!message && <p className='admin-login-message' role='status'>{message}</p>}
        </form>
      )}
    </div>
  </main>
}

function DraftPreview({ api }: { api: AdminApi }) {
  const [data, setData] = useState<(Draft & { images: Record<string, string> }) | null>(null)
  const [error, setError] = useState('')
  const params = new URLSearchParams(window.location.search)
  const path = params.get('path') ?? '/'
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
  return <div onClickCapture={follow} onSubmitCapture={event => event.preventDefault()}>
    <Site snapshot={data.draft} preview images={data.images} pathname={new URL(path, window.location.origin).pathname} />
  </div>
}

function PageEditor({ snapshot, saved, update, group, setGroup }: {
  snapshot: CmsSnapshot; saved: CmsSnapshot; update: (snapshot: CmsSnapshot) => void; group: string; setGroup: (group: string) => void
}) {
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(24)
  const needle = query.trim().toLocaleLowerCase('id')
  const groups = Object.keys(cmsCatalog).sort((a, b) => pageName(a).localeCompare(pageName(b), 'id'))
  const fields = (needle ? groups : [group]).flatMap(name => Object.entries(cmsCatalog[name] ?? {}).flatMap(([initial, type]) => {
    const value = snapshot.copy[name]?.[initial] ?? initial
    return !needle || [pageName(name), initial, saved.copy[name]?.[initial] ?? initial].join(' ').toLocaleLowerCase('id').includes(needle)
      ? [{ group: name, initial, type, value }] : []
  }))

  function edit(name: string, initial: string, value: string) {
    const copy = { ...snapshot.copy, [name]: { ...snapshot.copy[name], [initial]: value } }
    if (value === initial) delete copy[name][initial]
    if (Object.keys(copy[name]).length === 0) delete copy[name]
    update({ ...snapshot, copy })
  }

  return <section className='admin-card'>
    <div className='admin-fields-grid'>
      <Select label='Bagian situs' value={group} onChange={value => { setGroup(value); setQuery(''); setLimit(24) }}
        options={groups.map(name => ({ value: name, label: pageName(name) }))} />
      <Field type='search' label='Cari di seluruh situs' placeholder='Ketik judul atau potongan teks'
        value={query} onChange={value => { setQuery(value); setLimit(24) }} />
    </div>
    <div className='admin-section-heading'>
      <h2>{needle ? 'Hasil pencarian' : pageName(group)}</h2>
      <span className='admin-muted' role='status'>{fields.length} isian</span>
    </div>
    <div className='admin-copy-list'>
      {fields.slice(0, limit).map(({ group: name, initial, type, value }) => {
        const edited = value !== initial
        const caption = initial.trim()
        const label = caption.length > 100 ? caption.slice(0, 100).trimEnd() + '…' : caption
        return <div className='admin-copy-item' key={JSON.stringify([name, initial])}>
          {needle && <p className='admin-muted admin-field-context'>{pageName(name)}</p>}
          <Field label={type === 'link' ? 'Tautan · ' + label : label} value={value}
            multiline={type === 'text' && initial.length > 70}
            onChange={value => edit(name, initial, value)} />
          {edited && <button type='button' className='admin-text-button' onClick={() => edit(name, initial, initial)}>Kembalikan teks awal</button>}
        </div>
      })}
      {fields.length === 0 && <p className='admin-empty'>Tidak ada isian yang cocok. Coba kata kunci lain.</p>}
    </div>
    {fields.length > limit && <button type='button' className='admin-fit' onClick={() => setLimit(limit + 24)}>Tampilkan lebih banyak</button>}
  </section>
}

function Records({ snapshot, active, update, library, collection, setCollection, selected, setSelected }: {
  snapshot: CmsSnapshot; active: CmsSnapshot; update: (snapshot: CmsSnapshot) => void; library: Library
  collection: Collection; setCollection: (value: Collection) => void; selected: string; setSelected: (value: string) => void
}) {
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(30)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const rows = snapshot.collections[collection]
  const record = rows.find(item => selected === item.id)
  const index = rows.findIndex(item => selected === item.id)
  const apply = (next: CmsEntry[]) => update({ ...snapshot, collections: { ...snapshot.collections, [collection]: next } })
  const previous = new Map(active.collections[collection].map(item => [item.id, item]))
  const needle = query.trim().toLocaleLowerCase('id')
  const filtered = rows.filter(item => (item.title + ' ' + item.slug).toLocaleLowerCase('id').includes(needle))

  function openRecord(id: string) {
    setSelected(id)
    requestAnimationFrame(() => titleRef.current?.focus())
  }

  function move(direction: number) {
    const next = [...rows]
    const other = next[index + direction]
    next[index + direction] = next[index]
    next[index] = other
    apply(next)
  }

  if (record) return <section className='admin-card'>
    <div className='admin-section-heading'>
      <button type='button' className='admin-text-button' onClick={() => openRecord('')}><ArrowLeft size={16} aria-hidden />Kembali ke daftar</button>
      <span className='admin-muted'>{collections[collection]}</span>
    </div>
    <h2 ref={titleRef} tabIndex={-1}>{record.title || 'Entri baru'}</h2>
    <EntryEditor key={record.id} item={record} collection={collection} snapshot={snapshot} library={library}
      slugLocked={previous.has(record.id)}
      onChange={replacement => apply(rows.map(item => item.id === replacement.id ? replacement : item))} />
    <details className='admin-details'>
      <summary>Urutan dan penghapusan</summary>
      <div className='admin-actions'>
        <button type='button' disabled={index === 0} onClick={() => move(-1)}>Naikkan</button>
        <button type='button' disabled={index === rows.length - 1} onClick={() => move(1)}>Turunkan</button>
        <button type='button' className='admin-danger' onClick={() => {
          if (window.confirm('Lepas entri ini dari draf? Riwayat penerbitan tetap tersedia.')) {
            apply(rows.filter(item => item.id !== record.id)); openRecord('')
          }
        }}>Lepas dari draf</button>
      </div>
    </details>
  </section>

  return <section className='admin-card'>
    <div className='admin-fields-grid'>
      <Select label='Pilih koleksi' value={collection} onChange={value => { setCollection(value as Collection); setQuery(''); setLimit(30) }}
        options={collectionKeys.map(key => ({ value: key, label: collections[key] }))} />
      <Field type='search' label='Cari entri' placeholder='Ketik nama atau judul' value={query}
        onChange={value => { setQuery(value); setLimit(30) }} />
    </div>
    <div className='admin-section-heading'>
      <div><h2 ref={titleRef} tabIndex={-1}>{collections[collection]}</h2><p className='admin-muted' role='status'>{filtered.length} entri</p></div>
      <button type='button' className='admin-primary' onClick={() => {
        const item = createRecord(collection)
        apply([...rows, item]); setQuery(''); setLimit(Math.max(limit, rows.length + 1)); openRecord(item.id)
      }}>Tambah entri</button>
    </div>
    {filtered.length > 0 ? <ul className='admin-record-list'>
      {filtered.slice(0, limit).map(item => {
        const old = previous.get(item.id)
        const changed = JSON.stringify(old) !== JSON.stringify(item)
        const label = item.archived ? (changed ? 'Arsip di draf' : 'Diarsipkan') : !old ? 'Draf baru' : changed ? 'Ada perubahan' : 'Sudah terbit'
        return <li key={item.id}>
          <button type='button' className='admin-record-button' onClick={() => openRecord(item.id)}>
            <span><strong>{item.title || item.slug || 'Entri tanpa judul'}</strong>{item.title && item.slug && <small>{item.slug}</small>}</span>
            <span className='admin-badge' data-tone={!changed && !item.archived ? 'ok' : changed ? 'pending' : undefined}>{label}</span>
            <ChevronRight size={17} aria-hidden />
          </button>
        </li>
      })}
    </ul> : <p className='admin-empty'>{needle ? 'Tidak ada entri yang cocok dengan pencarian.' : 'Koleksi ini masih kosong. Pilih Tambah entri untuk mulai.'}</p>}
    {filtered.length > limit && <button type='button' className='admin-fit' onClick={() => setLimit(limit + 30)}>Tampilkan lebih banyak</button>}
  </section>
}

function SettingsPanel({ snapshot, update, library }: { snapshot: CmsSnapshot; update: (snapshot: CmsSnapshot) => void; library: Library }) {
  const [route, setRoute] = useState('/')
  const paths = cmsPublicPaths(snapshot).filter(path => !routedCollections.some(collection => path.startsWith(entryBases[collection])))
  const contact = snapshot.contact
  const links = (title: string, rows: CmsSnapshot['navigation'], onChange: (rows: CmsSnapshot['navigation']) => void) => (
    <ListEditor title={title} rows={rows} onChange={onChange} empty={() => ({ label: '', path: '' })}
      render={(item, set) => <div className='admin-fields-grid'>
        <Field label='Label' value={item.label} onChange={label => set({ ...item, label })} />
        <Field label='Tautan' value={item.path} onChange={path => set({ ...item, path })} />
      </div>} />
  )
  return <div className='admin-stack'>
    <section className='admin-card'>
      <h2>Kontak dan kanal resmi</h2>
      <div className='admin-fields-grid'>{([
        ['email', 'Email umum'], ['partnershipEmail', 'Email kemitraan'], ['registrationUrl', 'Tautan pendaftaran resmi'], ['sessionRequestUrl', 'Tautan permintaan sesi']
      ] as const).map(([key, label]) => <Field label={label} key={key} value={contact[key]}
        onChange={value => update({ ...snapshot, contact: { ...contact, [key]: value } })} />)}</div>
      {links('Media sosial', contact.social, social => update({ ...snapshot, contact: { ...contact, social } }))}
    </section>
    <section className='admin-card'>
      <h2>Menu situs</h2>
      <details className='admin-details'><summary>Menu utama</summary>
        {links('Tautan menu', snapshot.navigation, navigation => update({ ...snapshot, navigation }))}
      </details>
      <details className='admin-details'><summary>Menu bawah (footer)</summary>
        {links('Tautan footer', snapshot.footer, footer => update({ ...snapshot, footer }))}
      </details>
    </section>
    <section className='admin-card'>
      <h2>Metadata halaman</h2>
      <Select label='Pilih halaman' value={route} onChange={setRoute} options={paths.map(path => ({
        value: path, label: path === '/' ? 'Beranda' : resolveCmsRoute(snapshot, path)?.title || path
      }))} />
      <SeoFields value={snapshot.seo[route] ?? emptySeo} library={library}
        onChange={value => update({ ...snapshot, seo: { ...snapshot.seo, [route]: value } })} />
    </section>
  </div>
}

function changeGroups(snapshot: CmsSnapshot, active: CmsSnapshot) {
  const changed = (left: unknown, right: unknown) => JSON.stringify(left) !== JSON.stringify(right)
  const copy = [...new Set([...Object.keys(snapshot.copy), ...Object.keys(active.copy)])]
    .filter(group => changed(snapshot.copy[group], active.copy[group])).map(pageName)
  const groups = collectionKeys.flatMap(key => {
    const before = active.collections[key]
    const after = snapshot.collections[key]
    const beforeById = new Map(before.map(item => [item.id, item]))
    const afterIds = new Set(after.map(item => item.id))
    const edits = after.filter(item => changed(item, beforeById.get(item.id))).map(item => item.title || item.slug)
    const removed = before.filter(item => !afterIds.has(item.id)).map(item => item.title || item.slug)
    if (edits.length || removed.length || changed(before.map(item => item.id), after.map(item => item.id))) {
      return [collections[key] + (edits.length || removed.length ? ' · ' + [...edits, ...removed].join(', ') : ' · perubahan urutan')]
    }
    return []
  })
  for (const [key, label] of [
    ['photos', 'Penempatan foto'], ['seo', 'Metadata halaman'], ['navigation', 'Navigasi'], ['footer', 'Footer'], ['contact', 'Kontak']
  ] as const) if (changed(snapshot[key], active[key])) groups.push(label)
  return [...copy, ...groups]
}

function Workspace({ api, user, uploadLimitMb }: { api: AdminApi; user: string; uploadLimitMb: number }) {
  const [tab, setTab] = useState<Tab>('overview')
  const [pageGroup, setPageGroup] = useState('Home')
  const [collection, setCollection] = useState<Collection>('articles')
  const [selectedRecord, setSelectedRecord] = useState('')
  const [mediaView, setMediaView] = useState<'library' | 'placements'>('library')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const [saved, setSaved] = useState<Draft | null>(null)
  const [working, setWorking] = useState<CmsSnapshot | null>(null)
  const [active, setActive] = useState<CmsSnapshot | null>(null)
  const [library, setLibrary] = useState<Library>(emptyLibrary)
  const [releases, setReleases] = useState<Release[]>([])
  const [previewPath, setPreviewPath] = useState('/')
  const [preview, setPreview] = useState<{ path: string; revision: number } | null>(null)
  const [mobile, setMobile] = useState(true)
  const [publishMode, setPublishMode] = useState<'now' | 'schedule'>('now')
  const [scheduledAt, setScheduledAt] = useState('')
  const [cancelSchedule, setCancelSchedule] = useState(false)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState<Error | null>(null)
  const dirty = Boolean(saved && working !== saved.draft)

  const reload = useCallback(async (keepWorking: boolean) => {
    const draft = await api<Draft>('draft')
    const [published, history, media] = await Promise.all([
      api<{ snapshot: CmsSnapshot }>('published'),
      api<{ releases: Release[] }>('releases'), api<Library>('media')
    ])
    setSaved(draft)
    if (!keepWorking) setWorking(draft.draft)
    setActive(published.snapshot)
    setReleases(history.releases)
    setLibrary(media)
  }, [api])

  useEffect(() => { void reload(false).catch(setError) }, [reload])
  useEffect(() => { if (error) errorRef.current?.focus() }, [error])
  useEffect(() => {
    if (!dirty) return
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault() }
    window.addEventListener('beforeunload', guard)
    return () => window.removeEventListener('beforeunload', guard)
  }, [dirty])

  async function perform(work: () => Promise<void>) {
    if (busy) return
    setBusy(true); setError(null); setStatus('')
    try { await work() } catch (error) { setError(error instanceof Error ? error : new Error('Terjadi kesalahan.')) } finally { setBusy(false) }
  }

  async function save() {
    if (!saved || !working) throw new Error('Draf belum tersedia.')
    if (!dirty) return saved
    const next = await api<Draft>('draft', { method: 'PUT', body: JSON.stringify({ revision: saved.revision, snapshot: working }) })
    setSaved(next); setWorking(next.draft)
    setStatus('Draf tersimpan.')
    return next
  }

  async function publish(restoreId?: string) {
    const next = await save()
    const date = publishMode === 'schedule' && !restoreId ? new Date(scheduledAt + ':00+07:00') : null
    if (date && (!scheduledAt || Number.isNaN(date.getTime()) || date.getTime() <= Date.now())) {
      throw new Error('Pilih jadwal terbit setelah waktu sekarang (WIB).')
    }
    await api('publish', { method: 'POST', body: JSON.stringify({
      releaseId: next.releaseId, revision: next.revision, scheduledAt: date?.toISOString() ?? null,
      note, cancelSchedule, restoreId
    }) })
    await reload(false)
    setCancelSchedule(false); setNote(''); setScheduledAt(''); setPublishMode('now')
    setStatus(restoreId ? 'Versi lama terbit kembali.' : date ? 'Penerbitan dijadwalkan.' : 'Perubahan sudah terbit.')
  }

  async function upload(file: File) {
    if (file.size > uploadLimitMb * 1024 * 1024) throw new Error('Ukuran foto maksimum ' + uploadLimitMb + ' MB.')
    const result = await api<{ asset: MediaAsset; images: Record<string, string> }>('media?name=' + encodeURIComponent(file.name), { method: 'POST', body: file })
    setLibrary(current => ({ assets: [result.asset, ...current.assets], images: { ...current.images, ...result.images } }))
    setStatus('Foto tersedia di pustaka. Buka Foto halaman untuk menempatkannya.')
  }

  function navigate(next: Tab) {
    if (next === tab) return
    setTab(next)
    window.scrollTo(0, 0)
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }))
  }

  const pending = releases.find(release => release.state === 'scheduled')
  const latest = releases.find(release => release.id === saved?.releaseId)
  const paths = working ? cmsPublicPaths(working) : ['/']
  const selectedPath = paths.includes(previewPath) ? previewPath : '/'
  const changes = working && active ? changeGroups(working, active) : []
  const ready = Boolean(working && saved && active)
  const section = tabs.find(item => item.key === tab)!
  const draftStatus = !ready ? 'Draf belum dimuat' : dirty ? 'Belum disimpan' : 'Draf tersimpan'
  const conflict = error instanceof AdminRequestError && error.status === 409
  const previewUrl = preview && '/admin/preview?' + new URLSearchParams({ path: preview.path, revision: String(preview.revision) })

  return <div className='admin-theme admin-shell'>
    <aside className='admin-sidebar'>
      <button type='button' className='admin-wordmark' onClick={() => navigate('overview')}>
        <span className='admin-brand-mark' aria-hidden>DB</span>
        <span><strong>Distrik Berisik</strong><small>Panel admin</small></span>
      </button>
      <nav aria-label='Panel admin' className='admin-nav'>
        {tabs.map(({ key, label, icon: Icon }) => <button type='button' key={key} aria-current={key === tab ? 'page' : undefined}
          onClick={() => navigate(key)}><Icon size={18} aria-hidden />{label}</button>)}
      </nav>
      <div className='admin-account'>
        <span className='admin-account-email'>{user}</span>
        <div className='admin-actions'>
          <a href='/' target='_blank' rel='noreferrer'>Lihat situs <ExternalLink size={15} aria-hidden /></a>
          <button type='button' disabled={busy} onClick={() => {
            if (!dirty || window.confirm('Keluar dan lepaskan isian yang belum disimpan?')) void supabase?.auth.signOut()
          }}><LogOut size={16} aria-hidden />Keluar</button>
        </div>
      </div>
    </aside>
    <main className='admin-workspace'>
      <header className='admin-heading'>
        <h1 ref={headingRef} tabIndex={-1}>{section.title}</h1>
        <p>{section.description}</p>
      </header>
      {(error || status) && <div className='admin-notice' ref={errorRef} tabIndex={-1} data-error={Boolean(error)} role={error ? 'alert' : 'status'}>
        <span>{error?.message || status}</span>
        {error && (!ready || conflict) && <button type='button' disabled={busy} onClick={() => {
          if (!dirty || window.confirm('Muat draf terbaru dan lepaskan isian lokal?')) void perform(() => reload(false))
        }}>{ready ? 'Muat draf terbaru' : 'Coba muat lagi'}</button>}
      </div>}
      {!working || !saved || !active ? !error && <p className='admin-empty' role='status'>Memuat ruang kerja…</p> : <fieldset className='admin-work-fieldset' disabled={busy}>
        <legend className='admin-visually-hidden'>{section.title}</legend>
        {tab === 'overview' && <div className='admin-stack'>
          <section className='admin-card admin-overview-status'>
            <div>
              <span className='admin-badge' data-tone={dirty || changes.length ? 'pending' : 'ok'}>
                {dirty ? 'Draf belum disimpan' : changes.length ? 'Draf siap ditinjau' : 'Draf dan situs publik sama'}
              </span>
              <h2>{changes.length ? changes.length + ' bagian berbeda dari situs publik' : 'Tidak ada perubahan untuk diterbitkan'}</h2>
              {pending?.scheduledAt
                ? <p className='admin-muted'>Terbit terjadwal pada {dateTimeWib.format(new Date(pending.scheduledAt))} WIB.</p>
                : latest?.publishedAt && <p className='admin-muted'>Terakhir terbit {dateTimeWib.format(new Date(latest.publishedAt))} WIB.</p>}
            </div>
            <button type='button' className='admin-fit' onClick={() => navigate('publish')}>Buka penerbitan <ArrowRight size={16} aria-hidden /></button>
          </section>
          <section className='admin-stack'>
            <h2>Kelola konten</h2>
            <div className='admin-shortcuts'>
              {tabs.filter(item => item.key !== 'overview' && item.key !== 'publish').map(({ key, title, description, icon: Icon }) =>
                <button type='button' key={key} className='admin-shortcut' onClick={() => navigate(key)}>
                  <span className='admin-shortcut-icon'><Icon size={20} aria-hidden /></span>
                  <span><strong>{title}</strong><small>{description}</small></span>
                  <ArrowRight size={16} aria-hidden />
                </button>)}
            </div>
          </section>
        </div>}
        {tab === 'pages' && <PageEditor snapshot={working} saved={saved.draft} update={setWorking} group={pageGroup} setGroup={setPageGroup} />}
        {tab === 'records' && <Records snapshot={working} active={active} update={setWorking} library={library}
          collection={collection} setCollection={setCollection} selected={selectedRecord} setSelected={setSelectedRecord} />}
        {tab === 'settings' && <SettingsPanel snapshot={working} update={setWorking} library={library} />}
        {tab === 'media' && <div className='admin-stack'>
          <div className='admin-switcher' role='group' aria-label='Tampilan foto'>
            <button type='button' aria-pressed={mediaView === 'library'} onClick={() => setMediaView('library')}>Pustaka foto</button>
            <button type='button' aria-pressed={mediaView === 'placements'} onClick={() => setMediaView('placements')}>Foto halaman</button>
          </div>
          {mediaView === 'library' ? <section className='admin-card'>
            <div className='admin-section-heading'>
              <div><h2>Pustaka foto</h2><p className='admin-muted'>{library.assets.length} foto · JPEG, PNG, WebP · Maks. {uploadLimitMb} MB</p></div>
              <label className='admin-upload admin-primary'>
                <ImagePlus size={18} aria-hidden />Unggah foto
                <input type='file' className='admin-visually-hidden' aria-label='Unggah foto' accept='image/jpeg,image/png,image/webp' onChange={event => {
                  const file = event.target.files?.[0]
                  event.target.value = ''
                  if (file) void perform(() => upload(file))
                }} />
              </label>
            </div>
            {library.assets.length ? <div className='admin-library'>
              {library.assets.map(asset => <article className='admin-library-item' key={asset.id}>
                {library.images[asset.id]
                  ? <img src={library.images[asset.id]} alt='' loading='lazy' />
                  : <div className='admin-photo-placeholder'><Camera size={22} aria-hidden /><span>Pratinjau tidak tersedia</span></div>}
                <div className='admin-library-info'>
                  <strong>{asset.name}</strong>
                  <p className='admin-muted'>{asset.width} × {asset.height} px</p>
                  <button type='button' className='admin-text-button admin-danger' onClick={() => {
                    if (window.confirm('Hapus “' + asset.name + '” dari pustaka?')) void perform(async () => {
                      await api('media/' + asset.id, { method: 'DELETE' })
                      setLibrary(current => ({ ...current, assets: current.assets.filter(item => item.id !== asset.id) }))
                      setStatus('Foto dihapus.')
                    })
                  }}>Hapus foto<span className='admin-visually-hidden'> {asset.name}</span></button>
                </div>
              </article>)}
            </div> : <p className='admin-empty'>Pustaka masih kosong. Unggah foto pertama untuk mulai.</p>}
          </section> : <section className='admin-card'>
            <h2>Foto pada halaman situs</h2>
            <p className='admin-muted'>Pilih lokasi untuk mengganti foto. Foto utama artikel dan profil dikelola lewat Koleksi.</p>
            {!library.assets.length && <button type='button' className='admin-fit' onClick={() => setMediaView('library')}>Buka pustaka untuk unggah foto</button>}
            <MediaSlots snapshot={working} onChange={setWorking} library={library} />
          </section>}
        </div>}
        {tab === 'publish' && <div className='admin-stack'>
          <section className='admin-card'>
            <h2>Perubahan pada draf</h2>
            {changes.length ? <ul className='admin-change-list'>{changes.map((item, index) => <li key={index}>{item}</li>)}</ul>
              : <p className='admin-empty'>Belum ada perubahan untuk diterbitkan.</p>}
          </section>
          <section className='admin-card'>
            <h2>Pratinjau draf</h2>
            <div className='admin-fields-grid'>
              <Select label='Halaman' value={selectedPath} onChange={setPreviewPath} options={paths.map(path => ({
                value: path, label: path === '/' ? 'Beranda' : resolveCmsRoute(working, path)?.title || path
              }))} />
              <Select label='Ukuran layar' value={mobile ? 'mobile' : 'desktop'} onChange={value => setMobile(value === 'mobile')}
                options={[{ value: 'mobile', label: 'Ponsel' }, { value: 'desktop', label: 'Desktop' }]} />
            </div>
            <div className='admin-actions'>
              <button type='button' onClick={() => void perform(async () => {
                const draft = await save(); setPreview({ path: selectedPath, revision: draft.revision })
              })}>{dirty ? 'Simpan dan buka pratinjau' : 'Buka pratinjau'}</button>
              {previewUrl && <a href={previewUrl} target='_blank' rel='noreferrer'>Buka layar penuh <ExternalLink size={15} aria-hidden /></a>}
            </div>
            {preview && (preview.revision !== saved.revision || dirty || preview.path !== selectedPath) &&
              <p className='admin-muted'>Buka kembali pratinjau untuk melihat halaman dan draf terbaru.</p>}
            {previewUrl && <div className='admin-preview-frame' data-mobile={mobile}>
              <iframe key={previewUrl} title='Pratinjau draf' width={mobile ? 390 : 1280} height={640} src={previewUrl} />
            </div>}
          </section>
          <section className='admin-card'>
            <h2>Terbitkan perubahan</h2>
            <p className='admin-muted'>Semua perubahan draf di atas akan diterbitkan bersamaan.</p>
            <div className='admin-fields-grid'>
              <Select label='Waktu terbit' value={publishMode} onChange={value => setPublishMode(value === 'schedule' ? 'schedule' : 'now')}
                options={[{ value: 'now', label: 'Sekarang' }, { value: 'schedule', label: 'Jadwalkan' }]} />
              {publishMode === 'schedule' && <Field label='Tanggal dan jam terbit (WIB)' type='datetime-local' value={scheduledAt} onChange={setScheduledAt} />}
            </div>
            <Field label='Catatan penerbitan (opsional)' value={note} onChange={setNote} />
            {pending?.scheduledAt && <Check label={'Ganti jadwal ' + dateTimeWib.format(new Date(pending.scheduledAt)) + ' WIB dengan penerbitan ini'}
              checked={cancelSchedule} onChange={setCancelSchedule} />}
            <button type='button' className='admin-primary admin-fit' disabled={!changes.length || Boolean(pending && !cancelSchedule) || (publishMode === 'schedule' && !scheduledAt)}
              onClick={() => {
                if (window.confirm('Teruskan seluruh perubahan draf pada penerbitan ini?')) void perform(() => publish())
              }}>{publishMode === 'schedule' ? 'Jadwalkan penerbitan' : 'Terbitkan sekarang'}</button>
          </section>
          <details className='admin-card admin-details'>
            <summary>Riwayat penerbitan</summary>
            <ul className='admin-history'>
              {releases.map(item => <li key={item.id}>
                <div><strong>{item.id === saved.releaseId ? 'Versi aktif' : item.state === 'scheduled' ? 'Dijadwalkan' : item.state === 'cancelled' ? 'Dibatalkan' : 'Terbit'}</strong>
                  <p>{dateTimeWib.format(new Date(item.publishedAt ?? item.scheduledAt ?? item.createdAt))} WIB</p>
                  {item.note && <p>{item.note}</p>}
                </div>
                {item.state === 'scheduled' && <button type='button' onClick={() => void perform(async () => {
                  await api('schedule/' + item.id, { method: 'DELETE' }); await reload(true); setStatus('Jadwal dibatalkan.')
                })}>Batalkan jadwal</button>}
                {item.state === 'published' && item.id !== saved.releaseId && <button type='button' disabled={Boolean(pending && !cancelSchedule)}
                  onClick={() => { if (window.confirm('Terbitkan kembali versi ini? Draf saat ini tetap tersimpan.')) void perform(() => publish(item.id)) }}>Pulihkan versi</button>}
              </li>)}
            </ul>
          </details>
        </div>}
      </fieldset>}
      {ready && <footer className='admin-savebar'>
        <div className='admin-draft-status' role='status' data-dirty={dirty}>
          {!dirty && <CheckCircle2 size={16} aria-hidden />}{busy ? 'Memproses…' : draftStatus}
          <small>{!busy && (dirty ? 'Simpan sebelum meninggalkan panel.' : 'Situs publik berubah setelah penerbitan.')}</small>
        </div>
        <div className='admin-actions'>
          {tab !== 'publish' && <button type='button' disabled={busy} onClick={() => navigate('publish')}>Tinjau draf</button>}
          <button type='button' className='admin-primary' disabled={busy || !dirty} onClick={() => void perform(async () => { await save() })}>
            <Save size={16} aria-hidden />Simpan draf
          </button>
        </div>
      </footer>}
    </main>
  </div>
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null)
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [uploadLimitMb, setUploadLimitMb] = useState(12)
  const accessToken = useRef('')

  useEffect(() => {
    let alive = true
    fetch('/api/admin/status', { cache: 'no-store' }).then(response => response.json())
      .then(result => {
        if (!alive) return
        setEnabled(result.available === true)
        if (Number.isInteger(result.uploadLimitMb) && result.uploadLimitMb > 0) setUploadLimitMb(result.uploadLimitMb)
      })
      .catch(() => { if (alive) setEnabled(false) })
    const subscription = supabase?.auth.onAuthStateChange((_, session) => {
      if (alive) {
        accessToken.current = session?.access_token ?? ''
        setSession(session)
      }
    })
    return () => { alive = false; subscription?.data.subscription.unsubscribe() }
  }, [])

  const api = useCallback<AdminApi>((path, options) => requestAdmin(accessToken.current, path, options), [])
  if (!session) return <Login enabled={enabled} />
  if (window.location.pathname.startsWith('/admin/preview')) return <DraftPreview api={api} />
  return <Workspace key={session.user.id} api={api} user={session.user.email ?? 'Admin'} uploadLimitMb={uploadLimitMb} />
}
