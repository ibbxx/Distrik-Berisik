import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { createClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, ChevronRight, ClipboardList, ExternalLink, FileText, Inbox, LayoutDashboard, Layers, LogOut, Save, Settings } from 'lucide-react'
import Site from '../site'
import LoginPage from '@/components/ui/login-page'
import { cmsPublicPaths, collectionKeys, collections, emptySeo, entryBases, releaseContent, resolveCmsRoute, routedCollections, visibleEntries } from '@/content/cms'
import type { CmsEntry, CmsSnapshot, Collection, MediaAsset, MediaPlacement } from '@/content/cms'
import { cmsCatalog } from '@/content/cms-catalog'
import { Check, EntryEditor, Field, ListEditor, MediaSlots, Select, SeoFields, createRecord, slotLabels } from './admin-fields'
import type { MediaEditor } from './admin-fields'
import AdminIntake from './admin-intake'
import './admin.css'
import { heroDescription, segments } from '@/content/blueprint'
import { homeHero, homeIntro, homeSections } from '@/content/home'

type Draft = { draft: CmsSnapshot; revision: number; releaseId: string }
type Release = { id: string; state: 'published' | 'scheduled' | 'cancelled'; scheduledAt: string | null; publishedAt: string | null; createdAt: string; note: string }
type AdminApi = <T>(path: string, options?: RequestInit) => Promise<T>
const projectUrl = import.meta.env.VITE_SUPABASE_URL
const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const supabase = projectUrl && publicKey ? createClient(projectUrl, publicKey, {
  auth: { storage: window.sessionStorage, persistSession: true, detectSessionInUrl: false }
}) : null
const tabs = [
  { key: 'overview', label: 'Ringkasan', title: 'Ringkasan situs', description: 'Kelola konten, foto, dan perubahan yang akan terbit.', icon: LayoutDashboard },
  { key: 'pages', label: 'Halaman Situs', title: 'Halaman situs', description: 'Cari dan ubah teks atau tautan yang tampil di situs.', icon: FileText },
  { key: 'records', label: 'Koleksi', title: 'Koleksi editorial', description: 'Kelola artikel, program, profil kreator, dan koleksi lainnya.', icon: Layers },
  { key: 'media', label: 'Media', title: 'Kelola media', description: 'Unggah gambar langsung di lokasi tampilnya.', icon: Camera },
  { key: 'intake', label: 'Operasional', title: 'Antrean operasional', description: 'Tinjau aplikasi, permintaan sesi, dan tawaran dukungan.', icon: Inbox },
  { key: 'settings', label: 'Pengaturan', title: 'Pengaturan situs', description: 'Atur kontak, menu, dan informasi halaman untuk mesin pencari.', icon: Settings },
  { key: 'publish', label: 'Penerbitan', title: 'Penerbitan', description: 'Periksa perubahan draf sebelum menerbitkannya ke situs publik.', icon: ClipboardList }
] as const
type Tab = (typeof tabs)[number]['key']
const adminNavGroups: { label?: string; keys: Tab[] }[] = [
  { keys: ['overview'] },
  { label: 'Konten dan media', keys: ['pages', 'media', 'records'] },
  { label: 'Operasional', keys: ['intake', 'settings', 'publish'] },
]
const dateTimeWib = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const pageNames: Record<string, string> = {
  Home: 'Judul dan bagian Beranda', 'Hero Elias': 'Pengantar Beranda', About: 'Tentang DB', Programs: 'Halaman Program',
  Research: 'Riset', Tools: 'Panduan alat', Contact: 'Kontak', Insights: 'Halaman Newstrict',
  'Koleksi editorial': 'Teks bersama artikel', Foto: 'Keterangan foto lama'
}
const pageName = (group: string) => pageNames[group] ?? group
const pages: { label: string; path?: string; groups: string[]; media?: string[]; collections?: Collection[] }[] = [
  { label: 'Beranda', path: '/', groups: ['Hero Elias', 'Home'], media: ['hero-portrait', 'home-story'] },
  { label: 'Tentang DB', path: '/about', groups: ['About', 'Manifesto', 'Find Your Voice'], media: ['about-archive'] },
  { label: 'Alliance', path: '/alliance', groups: ['Alliance', 'Segmen Alliance', 'Discovery Sessions', 'Join Us', 'Formulir Alliance'], media: ['alliance-fieldwork'] },
  { label: 'Program', path: '/programs', groups: ['Programs', 'Detail Program'], media: ['programs-documentation'], collections: ['programs'] },
  { label: 'Alat', path: '/tools', groups: ['Tools', 'Find Your Path', 'Creator DNA', 'Quality Check', 'Information Diet'], collections: ['resources'] },
  { label: 'Newstrict', path: '/newstrict', groups: ['Insights', 'Koleksi editorial'], media: ['insights-editorial'], collections: ['articles', 'rubrics', 'authors', 'opportunities'] },
  { label: 'Riset', path: '/research', groups: ['Research'], media: ['research-fieldwork'], collections: ['publications', 'projects'] },
  { label: 'Jejaring Kreator', path: '/creator-network', groups: ['Direktori Kreator', 'Profil Kreator'], collections: ['creators'] },
  { label: 'Dukungan', path: '/support', groups: ['Support Us'] },
  { label: 'Kontak', path: '/contact', groups: ['Contact'] },
  { label: 'Ekosistem', path: '/ecosystem', groups: ['Ekosistem'] },
  { label: 'LEGACY', path: '/legacy', groups: ['LEGACY'] },
  { label: 'Our People', path: '/people', groups: ['Our People'] },
  { label: '100 Voices', path: '/100-voices', groups: ['100 Voices'] },
  { label: 'Teks bersama', groups: ['Navigasi', 'Footer', 'Umum'] },
  { label: 'Teks Lama', groups: [] },
]
const homeLinks = new Set([homeHero.kicker, homeHero.headline, homeHero.pathAction, homeHero.dnaAction,
  ...Object.values(homeSections), ...segments.flatMap(item => [item.title, item.description])])
const legacyKeys = new Set(['Draf pesan kontak', 'Unduhan draf dimulai. Data belum dikirim.', 'Email resmi menyusul.',
  'Kanal kemitraan menyusul.', 'Tautan akun resmi menyusul.', 'In Development',
  'Jadwal, persyaratan, mentor, mitra, biaya, pendanaan, dan kanal pendaftaran menunggu konfirmasi.'])
const parts = (name: string, initial: string) => {
  if (name === 'Hero Elias') return initial === heroDescription ? 'current' : 'legacy'
  if (name === 'Home') return homeLinks.has(initial) ? 'current' : 'legacy'
  return pages.some(page => page.groups.includes(name)) && !legacyKeys.has(initial) &&
    !/menyusul|simulasi|unduh draf|menunggu konfirmasi|contoh/i.test(initial) ? 'current' : 'legacy'
}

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
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !enabled || busy) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email') ?? '').trim()
    const password = String(fields.get('password') ?? '')
    setBusy(true)
    setMessage('')
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.status === 429
        ? 'Tunggu sebentar sebelum mencoba masuk lagi.'
        : 'Email atau kata sandi tidak cocok.')
    } catch {
      setMessage('Layanan masuk sedang tidak tersedia. Coba kembali.')
    } finally {
      setBusy(false)
    }
  }

  return <LoginPage enabled={supabase ? enabled : false} busy={busy} message={message} onSubmit={submit} />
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

function PageEditor({ snapshot, saved, update, page, setPage, onMedia, onCollection, onSeo, onPreview, onSettings }: {
  snapshot: CmsSnapshot; saved: CmsSnapshot; update: (snapshot: CmsSnapshot) => void;
  page: typeof pages[number]; setPage: (label: string) => void;
  onMedia: (slots: string[]) => void; onCollection: (key: Collection) => void; onSeo: (path: string) => void; onPreview: (path: string) => void; onSettings: (view: SettingsView) => void
}) {
  const legacy = page.label === 'Teks Lama'
  const groups = legacy ? Object.keys(cmsCatalog).filter(name => Object.keys(cmsCatalog[name]).some(initial => parts(name, initial) === 'legacy')) : page.groups
  const [selected, setSelected] = useState('')
  const group = groups.includes(selected) ? selected : groups[0] ?? ''
  const [query, setQuery] = useState('')
  const [all, setAll] = useState(false)
  const [limit, setLimit] = useState(12)
  const needle = query.trim().toLocaleLowerCase('id')
  const names = needle && all ? Object.keys(cmsCatalog) : [group]
  const fields = names.flatMap(name => Object.entries(cmsCatalog[name] ?? {}).flatMap(([initial, type]) => {
    if (parts(name, initial) !== (legacy ? 'legacy' : 'current')) return []
    const fallback = name === 'Hero Elias' && initial === heroDescription ? homeIntro : initial
    const value = snapshot.copy[name]?.[initial] ?? fallback
    return !needle || [pageName(name), initial, value, saved.copy[name]?.[initial]].join(' ').toLocaleLowerCase('id').includes(needle)
      ? [{ group: name, initial, type, value, fallback }] : []
  }))

  function edit(name: string, initial: string, value: string) {
    const copy = { ...snapshot.copy, [name]: { ...snapshot.copy[name], [initial]: value } }
    if (value === initial || name === 'Hero Elias' && initial === heroDescription && value === homeIntro) delete copy[name][initial]
    if (Object.keys(copy[name]).length === 0) delete copy[name]
    update({ ...snapshot, copy })
  }

  return <section className='admin-card'>
    <Select label='Halaman atau area situs' value={page.label} onChange={label => { setSelected(''); setQuery(''); setLimit(12); setPage(label) }}
      options={pages.map(item => ({ value: item.label, label: item.label }))} />
    <div className='admin-actions'>
      {page.path && <><a href={page.path} target='_blank' rel='noreferrer'>Lihat halaman</a>
        <button type='button' onClick={() => onSeo(page.path!)}>Edit SEO</button>
        <button type='button' onClick={() => onPreview(page.path!)}>Pratinjau draf</button></>}
      {(page.label === 'Beranda' || page.label === 'Teks bersama') && <button type='button' onClick={() => page.label === 'Beranda' ? setPage('Teks bersama') : onSettings('menu')}>{page.label === 'Beranda' ? 'Nama merek dan teks bersama' : 'Menu dan footer'}</button>}
      {(page.label === 'Alliance' || page.label === 'Kontak') && <button type='button' onClick={() => onSettings('contact')}>Kontak dan kanal resmi</button>}
      {page.media && <button type='button' onClick={() => onMedia(page.media!)}>Foto halaman</button>}
      {page.collections?.map(key => <button key={key} type='button' onClick={() => onCollection(key)}>{collections[key]}</button>)}
    </div>
    {legacy && <p className='admin-muted'>Isian historis. Sebagian teks ini sudah tidak tampil di situs.</p>}
    {!groups.length && <p className='admin-muted'>Isi halaman ini dikelola lewat kode. Metadata dapat diedit dari panel.</p>}
    {Boolean(groups.length) && <>
      <div className='admin-fields-grid'>
        {groups.length > 1 && <Select label='Bagian teks' value={group} onChange={value => { setSelected(value); setQuery(''); setLimit(12) }}
          options={groups.map(name => ({ value: name, label: pageName(name) }))} />}
        <Field type='search' label='Cari teks' placeholder='Judul atau potongan teks' value={query}
          onChange={value => { setQuery(value); setLimit(12) }} />
      </div>
      <Check label='Cari di semua kelompok teks' checked={all} onChange={value => { setAll(value); setLimit(12) }} />
    <div className='admin-section-heading'>
      <h2>{needle ? 'Hasil pencarian' : pageName(group)}</h2>
      <span className='admin-muted' role='status'>{fields.length} isian</span>
    </div>
    <div className='admin-copy-list'>
      {fields.slice(0, limit).map(({ group: name, initial, type, value, fallback }) => {
        const edited = value !== fallback
        const caption = initial.trim()
        const label = caption.length > 100 ? caption.slice(0, 100).trimEnd() + '…' : caption
        return <div className='admin-copy-item' key={JSON.stringify([name, initial])}>
          {needle && <p className='admin-muted admin-field-context'>{pageName(name)}</p>}
          <Field label={initial === heroDescription ? 'Pengantar hero' : type === 'link' ? 'Tautan · ' + label : label} value={value}
            multiline={type === 'text' && initial.length > 70}
            onChange={value => edit(name, initial, value)} />
          {edited && <button type='button' className='admin-text-button' onClick={() => edit(name, initial, fallback)}>Kembalikan teks awal</button>}
        </div>
      })}
      {fields.length === 0 && <p className='admin-empty'>Tidak ada isian yang cocok. Coba kata kunci lain.</p>}
    </div>
    {fields.length > limit && <button type='button' className='admin-fit' onClick={() => setLimit(limit + 12)}>Tampilkan lebih banyak</button>}
    </>}
  </section>
}

function Records({ snapshot, active, update, media, collection, setCollection, selected, setSelected }: {
  snapshot: CmsSnapshot; active: CmsSnapshot; update: (snapshot: CmsSnapshot) => void; media: MediaEditor
  collection: Collection; setCollection: (value: Collection) => void; selected: string; setSelected: (value: string) => void
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [limit, setLimit] = useState(30)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const rows = snapshot.collections[collection]
  const record = rows.find(item => selected === item.id)
  const index = rows.findIndex(item => selected === item.id)
  const apply = (next: CmsEntry[]) => update({ ...snapshot, collections: { ...snapshot.collections, [collection]: next } })
  const previous = new Map(active.collections[collection].map(item => [item.id, item]))
  const needle = query.trim().toLocaleLowerCase('id')
  const visible = new Set(visibleEntries(snapshot, collection).map(item => item.id))
  const editorial = collection === 'articles' || collection === 'publications'
  function statusOf(item: CmsEntry) {
    if (item.archived) return 'archived'
    if (item.editorialState === 'draft' || item.editorialState === 'review') return item.editorialState
    const old = previous.get(item.id)
    return old && JSON.stringify(old) === JSON.stringify(item) ? 'published' : 'ready'
  }
  const editorialStatuses = [
    { value: 'draft', label: 'Draf naskah' }, { value: 'review', label: 'Dalam peninjauan' },
    { value: 'ready', label: 'Siap terbit' }, { value: 'published', label: 'Sudah terbit' },
    { value: 'archived', label: 'Diarsipkan' }
  ]
  const filtered = rows.filter(item => (item.title + ' ' + item.slug).toLocaleLowerCase('id').includes(needle)
    && (!editorial || !filter || statusOf(item) === filter))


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
    <EntryEditor key={record.id} item={record} collection={collection} snapshot={snapshot} media={media}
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
      <Select label='Pilih koleksi' value={collection} onChange={value => { setCollection(value as Collection); setQuery(''); setFilter(''); setLimit(30) }}
        options={collectionKeys.map(key => ({ value: key, label: collections[key] }))} />
      <Field type='search' label='Cari entri' placeholder='Ketik nama atau judul' value={query}
        onChange={value => { setQuery(value); setLimit(30) }} />
    </div>
    {editorial && <Select label='Status naskah' value={filter} onChange={value => { setFilter(value); setLimit(30) }}
      options={[{ value: '', label: 'Semua status' }, ...editorialStatuses]} />}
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
        const label = item.archived ? (changed ? 'Arsip di draf' : 'Diarsipkan') : item.editorialState === 'review' ? 'Dalam peninjauan' : item.editorialState === 'draft' ? 'Draf naskah' : !visible.has(item.id) ? 'Ditahan dari situs' : !old ? 'Draf baru' : changed ? 'Ada perubahan' : 'Sudah terbit'
        return <li key={item.id}>
          <button type='button' className='admin-record-button' onClick={() => openRecord(item.id)}>
            <span><strong>{item.title || item.slug || 'Entri tanpa judul'}</strong>{item.title && item.slug && <small>{item.slug}</small>}</span>
            <span className='admin-badge' data-tone={!changed && visible.has(item.id) ? 'ok' : changed ? 'pending' : undefined}>{label}</span>
            <ChevronRight size={17} aria-hidden />
          </button>
        </li>
      })}
    </ul> : <p className='admin-empty'>{needle || filter ? 'Tidak ada entri yang cocok dengan filter.' : 'Koleksi ini masih kosong. Pilih Tambah entri untuk mulai.'}</p>}
    {filtered.length > limit && <button type='button' className='admin-fit' onClick={() => setLimit(limit + 30)}>Tampilkan lebih banyak</button>}
  </section>
}

type SettingsView = 'contact' | 'menu' | 'seo'
function SettingsPanel({ snapshot, update, media, view, setView, route, setRoute }: {
  snapshot: CmsSnapshot; update: (snapshot: CmsSnapshot) => void; media: MediaEditor;
  view: SettingsView; setView: (view: SettingsView) => void; route: string; setRoute: (route: string) => void
}) {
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
    <Select label='Bagian pengaturan' value={view} onChange={value => setView(value as SettingsView)}
      options={[{ value: 'contact', label: 'Kontak dan kanal resmi' }, { value: 'menu', label: 'Menu dan footer' },
        { value: 'seo', label: 'SEO halaman' }]} />
    {view === 'contact' && <section className='admin-card'>
      <h2>Kontak dan kanal resmi</h2>
      <div className='admin-fields-grid'>{([
        ['email', 'Email umum'], ['partnershipEmail', 'Email kemitraan'], ['registrationUrl', 'Tautan pendaftaran resmi'],
        ['sessionRequestUrl', 'Tautan permintaan sesi'], ['newsletterUrl', 'Tautan newsletter (HTTPS)']
      ] as const).map(([key, label]) => <Field label={label} key={key} value={contact[key] ?? ''}
        onChange={value => update({ ...snapshot, contact: { ...contact, [key]: value } })} />)}</div>
      {links('Media sosial', contact.social, social => update({ ...snapshot, contact: { ...contact, social } }))}
    </section>}
    {view === 'menu' && <section className='admin-card'>
      <h2>Menu situs</h2>
      <details className='admin-details'><summary>Menu utama</summary>
        {links('Tautan menu', snapshot.navigation, navigation => update({ ...snapshot, navigation }))}
      </details>
      <details className='admin-details'><summary>Menu bawah (footer)</summary>
        {links('Tautan footer', snapshot.footer, footer => update({ ...snapshot, footer }))}
      </details>
    </section>}
    {view === 'seo' && <section className='admin-card'>
      <h2>Metadata halaman</h2>
      <Select label='Pilih halaman' value={route} onChange={setRoute} options={paths.map(path => ({
        value: path, label: path === '/' ? 'Beranda' : resolveCmsRoute(snapshot, path)?.title || path
      }))} />
      <SeoFields value={snapshot.seo[route] ?? emptySeo} media={media}
        onChange={value => update({ ...snapshot, seo: { ...snapshot.seo, [route]: value } })} />
    </section>}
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
  for (const slot of new Set([...Object.keys(active.photos), ...Object.keys(snapshot.photos)])) {
    if (changed(snapshot.photos[slot], active.photos[slot])) groups.push('Foto · ' + (slotLabels[slot] ?? slot))
  }
  for (const path of new Set([...Object.keys(active.seo), ...Object.keys(snapshot.seo)])) {
    if (changed(snapshot.seo[path], active.seo[path])) groups.push('SEO · ' + (path === '/' ? 'Beranda' : resolveCmsRoute(snapshot, path)?.title ?? path))
  }
  for (const [key, label] of [
    ['navigation', 'Navigasi'], ['footer', 'Footer'], ['contact', 'Kontak']
  ] as const) if (changed(snapshot[key], active[key])) groups.push(label)
  return [...copy, ...groups]
}

function Workspace({ api, user, uploadLimitMb }: { api: AdminApi; user: string; uploadLimitMb: number }) {
  const [tab, setTab] = useState<Tab>('overview')
  const [pageLabel, setPageLabel] = useState('Beranda')
  const page = pages.find(item => item.label === pageLabel) ?? pages[0]
  const [settingsView, setSettingsView] = useState<SettingsView>('contact')
  const [seoRoute, setSeoRoute] = useState('/')
  const [collection, setCollection] = useState<Collection>('articles')
  const [selectedRecord, setSelectedRecord] = useState('')
  const [mediaView, setMediaView] = useState<'placements' | 'identity'>('placements')
  const [mediaFilter, setMediaFilter] = useState<string[]>([])
  const headingRef = useRef<HTMLHeadingElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const [saved, setSaved] = useState<Draft | null>(null)
  const [working, setWorking] = useState<CmsSnapshot | null>(null)
  const [active, setActive] = useState<CmsSnapshot | null>(null)
  const [images, setImages] = useState<Record<string, string>>({})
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
      api<{ releases: Release[] }>('releases'), api<{ images: Record<string, string> }>('media')
    ])
    setSaved(draft)
    if (!keepWorking) setWorking(draft.draft)
    setActive(published.snapshot)
    setReleases(history.releases)
    setImages(media.images)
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

  async function upload(file: File, apply: (placement: MediaPlacement) => void) {
    if (file.size > uploadLimitMb * 1024 * 1024) throw new Error('Ukuran foto maksimum ' + uploadLimitMb + ' MB.')
    const { asset, images: uploadedImages } = await api<{ asset: MediaAsset; images: Record<string, string> }>(
      'media?name=' + encodeURIComponent(file.name), { method: 'POST', body: file }
    )
    setImages(current => ({ ...current, ...uploadedImages }))
    apply({
      assetId: asset.id, width: asset.width, height: asset.height,
      alt: '', caption: '', credit: '', creditUrl: '', x: 50, y: 50
    })
    setStatus('Foto terpasang. Isi teks alternatif, lalu simpan draf.')
  }

  const media: MediaEditor = { images, upload: (file, apply) => void perform(() => upload(file, apply)) }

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
  const changes = working && active ? changeGroups(releaseContent(working, active), active) : []
  const ready = Boolean(working && saved && active)
  const section = tabs.find(item => item.key === tab)!
  const draftStatus = !ready ? 'Draf belum dimuat' : dirty ? 'Belum disimpan' : 'Draf tersimpan'
  const conflict = error instanceof AdminRequestError && error.status === 409
  const previewUrl = preview && '/admin/preview?' + new URLSearchParams({ path: preview.path, revision: String(preview.revision) })

  return <div className='admin-theme admin-shell'>
    <a className='admin-skip-link' href='#admin-workspace'>Langsung ke ruang kerja</a>
    <aside className='admin-sidebar'>
      <button type='button' className='admin-wordmark' disabled={busy} onClick={() => navigate('overview')}>
        <span className='admin-brand-mark' aria-hidden>DB</span>
        <span><strong>Distrik Berisik</strong><small>Panel admin</small></span>
      </button>
      <nav aria-label='Panel admin' className='admin-nav'>
        {adminNavGroups.map(({ label: groupLabel, keys }) => <div className='admin-nav-group' key={keys[0]}>
          {groupLabel && <span className='admin-nav-group-label'>{groupLabel}</span>}
          {keys.map(key => {
            const { label, icon: Icon } = tabs.find(tab => tab.key === key)!
            return <button type='button' key={key} disabled={busy} aria-current={key === tab ? 'page' : undefined}
              onClick={() => navigate(key)}><Icon size={18} aria-hidden />{label}</button>
          })}
        </div>)}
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
    <main className='admin-workspace' id='admin-workspace' tabIndex={-1}>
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
        {tab === 'overview' && <div className='admin-overview'>
          <section className='admin-overview-content'>
            <h2>Kelola konten</h2>
            <ul className='admin-shortcuts'>
              <li><button type='button' className='admin-shortcut' onClick={() => { setPageLabel('Beranda'); navigate('pages') }}>
                <FileText size={18} aria-hidden /><span><strong>Beranda</strong><small>Pengantar, grafis hero, dan direktori</small></span><ChevronRight size={16} aria-hidden />
              </button></li>
              <li><button type='button' className='admin-shortcut' onClick={() => { setCollection('articles'); setSelectedRecord(''); navigate('records') }}>
                <Layers size={18} aria-hidden /><span><strong>Artikel Newstrict</strong><small>Judul, isi, foto, dan informasi penerbitan</small></span><ChevronRight size={16} aria-hidden />
              </button></li>
              <li><button type='button' className='admin-shortcut' onClick={() => { setCollection('programs'); setSelectedRecord(''); navigate('records') }}>
                <Layers size={18} aria-hidden /><span><strong>Koleksi Program</strong><small>Daftar program, sampul, dan tautan pendaftaran</small></span><ChevronRight size={16} aria-hidden />
              </button></li>
              <li><button type='button' className='admin-shortcut' onClick={() => navigate('media')}>
                <Camera size={18} aria-hidden /><span><strong>Media situs</strong><small>Foto halaman, favicon, dan logo masuk</small></span><ChevronRight size={16} aria-hidden />
              </button></li>
            </ul>
          </section>
          <section className='admin-overview-status'>
            <div>
              <h2>Status penerbitan</h2>
              <span className='admin-badge' data-tone={dirty || changes.length ? 'pending' : 'ok'}>
                {dirty ? 'Draf belum disimpan' : changes.length ? 'Draf siap ditinjau' : 'Draf dan situs publik sama'}
              </span>
              <p className='admin-overview-count'>{changes.length ? changes.length + ' bagian berbeda dari situs publik' : 'Tidak ada perubahan untuk diterbitkan'}</p>
              {pending?.scheduledAt
                ? <p className='admin-muted'>Terbit terjadwal pada {dateTimeWib.format(new Date(pending.scheduledAt))} WIB.</p>
                : latest?.publishedAt && <p className='admin-muted'>Terakhir terbit {dateTimeWib.format(new Date(latest.publishedAt))} WIB.</p>}
            </div>
            <button type='button' className='admin-text-button' onClick={() => navigate('publish')}>Buka penerbitan <ArrowRight size={16} aria-hidden /></button>
          </section>
        </div>}
        {tab === 'pages' && <PageEditor page={page} setPage={setPageLabel} snapshot={working} saved={saved.draft} update={setWorking}
          onMedia={slots => { setMediaFilter(slots); setMediaView('placements'); navigate('media') }}
          onCollection={key => { setCollection(key); setSelectedRecord(''); navigate('records') }}
          onSeo={path => { setSeoRoute(path); setSettingsView('seo'); navigate('settings') }}
          onSettings={view => { setSettingsView(view); navigate('settings') }}
          onPreview={path => { setPreviewPath(path); navigate('publish'); void perform(async () => {
            const draft = await save(); setPreview({ path, revision: draft.revision })
          }) }} />}
        {tab === 'records' && <Records snapshot={working} active={active} update={setWorking} media={media}
          collection={collection} setCollection={setCollection} selected={selectedRecord} setSelected={setSelectedRecord} />}
        {tab === 'intake' && <AdminIntake api={api} />}
        {tab === 'settings' && <SettingsPanel snapshot={working} update={setWorking} media={media} view={settingsView} setView={setSettingsView} route={seoRoute} setRoute={setSeoRoute} />}
        {tab === 'media' && <div className='admin-stack'>
          <div className='admin-switcher' role='group' aria-label='Tampilan foto'>
            <button type='button' aria-pressed={mediaView === 'placements'} onClick={() => { setMediaFilter([]); setMediaView('placements') }}>Foto halaman</button>
            <button type='button' aria-pressed={mediaView === 'identity'} onClick={() => setMediaView('identity')}>Identitas situs</button>
          </div>
          <section className='admin-card'>
            <h2>{mediaView === 'identity' ? 'Identitas situs' : 'Foto pada halaman situs'}</h2>
            {mediaView === 'placements' && <p className='admin-muted'>Foto utama artikel, sampul buku program, dan potret dikelola di Koleksi.</p>}
            <p className='admin-muted'>Pilih lokasi, lalu unggah langsung. JPEG, PNG, atau WebP hingga {uploadLimitMb} MB.</p>
            <MediaSlots snapshot={working} onChange={setWorking} media={media}
              slots={mediaView === 'identity' ? ['favicon', 'admin-login-logo'] : mediaFilter} />
          </section>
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
            <p className='admin-muted'>Perubahan di atas akan diterbitkan bersama. Naskah yang masih draf atau dalam peninjauan tetap di ruang kerja.</p>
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
                if (window.confirm('Terbitkan seluruh perubahan yang ditampilkan pada tinjauan?')) void perform(() => publish())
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
      {ready && tab !== 'intake' && <footer className='admin-savebar'>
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
