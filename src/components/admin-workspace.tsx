import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, ChevronRight, ClipboardList, ExternalLink, FileText, Inbox, LayoutDashboard, Layers, LogOut, Save, Settings } from 'lucide-react'
import { cmsMedia, cmsMediaLocations, cmsPublicPaths, collectionKeys, collections, emptySeo, releaseContent, resolveCmsHref, resolveCmsRoute, visibleEntries } from '@/content/cms'
import type { CmsEntry, CmsSnapshot, Collection, MediaAsset, MediaPlacement } from '@/content/cms'
import { cmsCatalog } from '@/content/cms-catalog'
import { defaultCopy } from '@/content/copy-defaults'
import { Check, EntryEditor, Field, ListEditor, MediaSlots, Select, SeoFields, createRecord, slotLabels } from './admin-fields'
import type { MediaEditor } from './admin-fields'
import AdminIntake from './admin-intake'
import { heroDescription } from '@/content/blueprint'
import { homeIntro } from '@/content/home'
import { adminSection } from '@/content/admin-navigation'
import { releaseChanges } from '@/content/admin-release'
import { intakeEndpoint } from '@/lib/alliance-intake'
import { preparePhotoUpload } from '@/lib/prepare-photo-upload'
import { adminPageForPath, adminPages as pages, pageDestinations } from '@/content/admin-pages'
import { AdminRequestError, type AdminApi, type Draft } from './admin-api'
import './admin.css'

const VisualEditor = lazy(() => import('./visual-editor'))

type Release = { id: string; state: 'published' | 'scheduled' | 'cancelled'; scheduledAt: string | null; publishedAt: string | null; createdAt: string; note: string }
const tabs = [
  { key: 'pages', label: 'Halaman Situs', title: 'Halaman situs', description: 'Cari dan ubah teks atau tautan yang tampil di situs.', icon: FileText },
  { key: 'intake', label: 'Kotak Masuk', title: 'Kotak Masuk', description: 'Kelola kiriman dari formulir situs.', icon: Inbox },
  { key: 'settings', label: 'Pengaturan', title: 'Pengaturan situs', description: 'Atur kontak, menu, dan informasi halaman untuk mesin pencari.', icon: Settings },
  { key: 'publish', label: 'Penerbitan', title: 'Penerbitan', description: 'Periksa perubahan draf sebelum menerbitkannya ke situs publik.', icon: ClipboardList }
] as const
type Tab = (typeof tabs)[number]['key']
const adminNavGroups: { label?: string; keys: Tab[] }[] = [{ keys: ['pages', 'intake', 'settings'] }]
const readAdminTab = (): Tab => adminSection(window.location.search)
const readAdminPage = () => new URLSearchParams(window.location.search).get('page')
const sharedPage = pages.find(page => !page.path)!
const dateTimeWib = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const pageNames: Record<string, string> = {
  Home: 'Judul dan bagian Beranda', 'Hero Elias': 'Pengantar Beranda', About: 'Tentang DB', Programs: 'Halaman Program',
  Research: 'Riset', Tools: 'Panduan alat', Contact: 'Kontak', Insights: 'Halaman Newstrict',
  'Koleksi editorial': 'Teks bersama artikel', Foto: 'Keterangan foto lama'
}
const pageName = (group: string) => pageNames[group] ?? group

function PageEditor({ snapshot, saved, update, page, setPage, visualPath, setVisualPath, lastPage, media, active, publishedError, retryPublished, showIndex, busy, onPreview, onSettings }: {
  snapshot: CmsSnapshot; saved: CmsSnapshot; update: (snapshot: CmsSnapshot) => void;
  page: typeof pages[number]; setPage: (label: string, path?: string) => void;
  visualPath: string; setVisualPath: (path: string) => void; lastPage: { path: string } | null
  media: MediaEditor; active: CmsSnapshot | null; publishedError: string; retryPublished: () => void
  showIndex: boolean; busy: boolean; onPreview: (path: string) => void; onSettings: (view: SettingsView) => void
}) {
  const newstrict = page.path === '/newstrict'
  const [advanced, setAdvanced] = useState(newstrict && visualPath.split(/[?#]/, 1)[0] === '/newstrict')
  const [category, setCategory] = useState(newstrict ? 'records' : 'text')
  const [entryCollection, setEntryCollection] = useState<Collection>(page.collections?.[0] ?? 'programs')
  const [entryId, setEntryId] = useState('')
  const [pageQuery, setPageQuery] = useState('')
  const pathname = visualPath.split(/[?#]/, 1)[0]
  const owner = page
  const publicPath = active && resolveCmsRoute(active, pathname) ? visualPath : undefined
  const destinations = pageDestinations(snapshot, owner)
  const destination = destinations.find(item => item.path === pathname)
  const needsRecords = advanced && !showIndex && (category === 'records' || category === 'photos') && Boolean(owner.collections?.length)
  const groups = destination?.groups ?? owner.groups
  const entryRoute = destination && 'collection' in destination ? destination : undefined
  const seo = entryRoute ? snapshot.collections[entryRoute.collection].find(item => item.id === entryRoute.entryId)?.seo : snapshot.seo[pathname]
  function updateSeo(value: CmsEntry['seo']) {
    if (!entryRoute) return update({ ...snapshot, seo: { ...snapshot.seo, [pathname]: value } })
    const { collection, entryId } = entryRoute
    update({ ...snapshot, collections: { ...snapshot.collections,
      [collection]: snapshot.collections[collection].map(item => item.id === entryId ? { ...item, seo: value } : item)
    } })
  }
  function openPath(path: string) {
    const nextOwner = adminPageForPath(snapshot, path.split(/[?#]/, 1)[0])
    if (nextOwner && nextOwner !== owner) {
      setCategory('text')
      setEntryId('')
      setEntryCollection(nextOwner.collections?.[0] ?? 'programs')
    }
    setVisualPath(path)
  }
  function openCollection(collection: Collection, id = '') {
    const owner = pages.find(page => page.collections?.includes(collection))
    if (owner?.path && !destinations.some(route => route.path === owner.path)) setVisualPath(owner.path)
    setEntryCollection(collection)
    setEntryId(id)
    setCategory('records')
    setAdvanced(true)
  }
  const newstrictRecords = newstrict && advanced && category === 'records'
  const newstrictActions = newstrict && <div className='admin-actions admin-newstrict-actions' aria-label='Kelola Newstrict' role='group'>
    <button type='button' aria-pressed={newstrictRecords && entryCollection === 'articles'} onClick={() => openCollection('articles')}>Artikel</button>
    <button type='button' aria-pressed={!advanced} onClick={() => {
      if (pathname !== '/newstrict') openPath('/newstrict')
      setAdvanced(false)
    }}>Tampilan halaman</button>
    <details className='admin-newstrict-more'>
      <summary>Rubrik, penulis &amp; peluang</summary>
      <div className='admin-actions'>
        {(['rubrics', 'authors', 'opportunities'] as const).map(collection => <button key={collection} type='button'
          aria-pressed={newstrictRecords && entryCollection === collection} onClick={() => openCollection(collection)}>{collections[collection]}</button>)}
      </div>
    </details>
    {(!newstrictRecords || !entryId) && <button type='button' className='admin-primary admin-newstrict-write' disabled={busy || !active} onClick={() => {
      const item = createRecord('articles')
      update({ ...snapshot, collections: { ...snapshot.collections, articles: [...snapshot.collections.articles, item] } })
      openCollection('articles', item.id)
    }}>Tulis artikel</button>}
  </div>
  const routePicker = destinations.length > 1 && <Select label='Halaman atau subhalaman' value={pathname}
    onChange={openPath} options={destinations.map(item => ({ value: item.path, label: item.label }))} />
  const [selected, setSelected] = useState('')
  const group = groups.includes(selected) ? selected : ''
  const [query, setQuery] = useState('')
  const [all, setAll] = useState(false)
  const [limit, setLimit] = useState(6)
  const needle = query.trim().toLocaleLowerCase('id')
  const names = all ? Object.keys(cmsCatalog) : group ? [group] : groups
  const fields = names.flatMap(name => Object.entries(cmsCatalog[name] ?? {}).flatMap(([initial, type]) => {
    const fallback = defaultCopy(name === 'Hero Elias' && initial === heroDescription ? homeIntro : initial)
    const value = snapshot.copy[name]?.[initial] ?? fallback
    return !needle || [pageName(name), initial, value, saved.copy[name]?.[initial]].join(' ').toLocaleLowerCase('id').includes(needle)
      ? [{ group: name, initial, type, value, fallback }] : []
  }))

  function edit(name: string, initial: string, value: string) {
    const copy = { ...snapshot.copy, [name]: { ...snapshot.copy[name], [initial]: value } }
    if (value === defaultCopy(name === 'Hero Elias' && initial === heroDescription ? homeIntro : initial)) delete copy[name][initial]
    if (Object.keys(copy[name]).length === 0) delete copy[name]
    update({ ...snapshot, copy })
  }

  if (showIndex) {
    const query = pageQuery.trim().toLocaleLowerCase('id')
    const matches = pages.flatMap(item => [
      { label: item.label, owner: item.label, path: item.path },
      ...pageDestinations(snapshot, item).filter(route => route.path !== item.path).map(route => ({
        label: route.label, owner: item.label, path: route.path
      }))
    ])
    const exact = matches.some(item => item.label.toLocaleLowerCase('id') === query || item.path === query)
    const results = matches.filter(item => {
      if (!query) return item.owner === item.label
      const label = item.label.toLocaleLowerCase('id')
      return exact ? label === query || item.path === query : label.includes(query) || Boolean(query.startsWith('/') && item.path?.includes(query))
    })
    const recent = lastPage && matches.find(item => item.path === lastPage.path.split(/[?#]/, 1)[0])
    return <section className='admin-page-index' aria-label='Direktori halaman'>
      <Field type='search' label='Cari halaman atau subhalaman' value={pageQuery} onChange={setPageQuery} />
      {!query && recent && <button type='button' className='admin-fit' onClick={() => setPage(recent.owner, lastPage?.path)}>
        Lanjutkan · {recent.label}
      </button>}
      <div className='admin-page-cards'>{results.map(item =>
        <button type='button' key={item.path ?? item.label} onClick={() => setPage(item.owner, item.path)}>
          <span><strong>{item.label}</strong>{item.path && <small>{item.owner === item.label ? item.path : item.owner + ' · ' + item.path}</small>}</span>
          <ChevronRight size={17} aria-hidden />
        </button>)}</div>
      {!results.length && <p className='admin-empty' role='status'>Tidak ada halaman yang cocok.</p>}
    </section>
  }

  if (newstrictRecords) return <>
    <div className='admin-actions'>
      <button type='button' onClick={() => setPage('')}>← Semua halaman</button>
      {publicPath && <a href='/newstrict' target='_blank' rel='noreferrer'>Lihat Newstrict <ExternalLink size={15} aria-hidden /></a>}
    </div>
    {newstrictActions}
    {active ? <Records key={entryCollection} snapshot={snapshot} active={active} update={update} media={media}
      collection={entryCollection} setCollection={setEntryCollection} selected={entryId} setSelected={setEntryId} allowedCollections={[entryCollection]} hideCreate={entryCollection === 'articles'} />
      : <PublishingLoad error={publishedError} retry={retryPublished} />}
  </>

  if (!advanced && page.path) return <>
    <div className='admin-actions'>
      <button type='button' onClick={() => setPage('')}>← Semua halaman</button>
      {publicPath && <a href={publicPath} target='_blank' rel='noreferrer'>Lihat halaman publik <ExternalLink size={15} aria-hidden /></a>}
      {!newstrict && owner.collections?.length ? <button type='button' onClick={() => {
        if (entryRoute) {
          setEntryCollection(entryRoute.collection)
          setEntryId(entryRoute.entryId)
        }
        setCategory('records')
        setAdvanced(true)
      }}>{owner.label === 'Program' ? 'Kelola daftar program' : 'Kelola daftar konten'}</button> : null}
    </div>
    {newstrictActions}
    {(!newstrict || pathname !== '/newstrict') && routePicker}
    <Suspense fallback={<p role='status'>Memuat editor visual…</p>}>
      <VisualEditor disabled={busy} snapshot={snapshot} update={update} media={media} path={visualPath} onPath={openPath} onAdvanced={() => setAdvanced(true)} onMenu={() => onSettings('menu')} onCollection={openCollection} />
    </Suspense></>

  return <section className='admin-card'>
    <button type='button' className='admin-text-button' onClick={() => setPage('')}>← Semua halaman</button>
    <h2>{destination?.label ?? owner.label}</h2>
    {routePicker}
    {owner.path && <button type='button' onClick={() => setAdvanced(false)}>Kembali ke editor visual</button>}
    <div className='admin-actions'>
      {publicPath && <a href={publicPath} target='_blank' rel='noreferrer'>Lihat halaman publik</a>}
      {owner.path && <button type='button' onClick={() => onPreview(visualPath)}>Pratinjau draf</button>}
      {(owner.label === 'Beranda' || owner.label === 'Teks bersama') && <button type='button' onClick={() => owner.label === 'Beranda' ? setPage('Teks bersama') : onSettings('menu')}>{owner.label === 'Beranda' ? 'Nama merek dan teks bersama' : 'Menu dan footer'}</button>}
      {(owner.label === 'Alliance' || owner.label === 'Kontak') && <button type='button' onClick={() => onSettings('contact')}>Kontak dan kanal resmi</button>}

    </div>
    <div className='admin-switcher admin-page-categories' role='group' aria-label='Kategori pengaturan halaman'>
      {[{ key: 'text', label: 'Teks halaman' },
        ...((owner.media?.length || owner.collections?.length) ? [{ key: 'photos', label: 'Foto & visual' }] : []),
        ...(owner.collections?.length ? [{ key: 'records', label: owner.label === 'Program' ? 'Daftar program' : 'Daftar konten' }] : []),
        ...(owner.path ? [{ key: 'seo', label: 'Hasil pencarian' }] : [])].map(item => <button key={item.key} type='button' aria-pressed={category === item.key} onClick={() => { setCategory(item.key); setEntryId('') }}>{item.label}</button>)}
    </div>
    {category === 'photos' && <div className='admin-stack'>
      {owner.media?.map(slot => <section key={slot}><h3>{slotLabels[slot] ?? slot}</h3><p className='admin-muted'>Lokasi di {owner.label}{slot.startsWith('people-') ? ' · digunakan di Beranda dan Our People' : ''}</p><MediaSlots snapshot={snapshot} onChange={update} media={media} slots={[slot]} /></section>)}
      {owner.collections?.length && <p className='admin-muted'>Pilih entri untuk mengatur foto utamanya atau menambahkan foto melalui bagian Isi. Sampul buku dikelola di entri program.</p>}
    </div>}
    {needsRecords && (active ? <Records key={category} snapshot={snapshot} active={active} update={update} media={media}
      collection={entryCollection} setCollection={setEntryCollection} selected={entryId} setSelected={setEntryId} allowedCollections={owner.collections} initialSection={category === 'photos' ? 'photos' : undefined} /> :
      <PublishingLoad error={publishedError} retry={retryPublished} />)}
    {category === 'seo' && owner.path && <div className='admin-stack'>
      <h3>Tampilan di hasil pencarian</h3>
      <Field label='Judul di hasil pencarian' value={seo?.title ?? ''} onChange={title => updateSeo({ ...emptySeo, ...seo, title })} />
      <Field label='Deskripsi di hasil pencarian' multiline value={seo?.description ?? ''} onChange={description => updateSeo({ ...emptySeo, ...seo, description })} />
    </div>}
    {category === 'text' && <>

    {!groups.length && <p className='admin-muted'>Belum ada isian teks untuk bagian ini.</p>}
    {Boolean(groups.length) && <>
      <div className='admin-fields-grid'>
        {groups.length > 1 && <div className='admin-switcher' role='group' aria-label='Bagian teks'>
          {[{ value: '', label: 'Semua bagian halaman' }, ...groups.map(name => ({ value: name, label: pageName(name) }))].map(item => <button key={item.value} type='button' aria-pressed={group === item.value} onClick={() => { setSelected(item.value); setQuery(''); setLimit(6) }}>{item.label}</button>)}
        </div>}
        <Field type='search' label='Cari teks' placeholder='Judul atau potongan teks' value={query}
          onChange={value => { setQuery(value); setLimit(6) }} />
      </div>
      <Check label='Cari juga di halaman lain' checked={all} onChange={value => { setAll(value); setLimit(6) }} />
    <div className='admin-section-heading'>
      <h2>{needle ? 'Hasil pencarian' : (group ? pageName(group) : 'Teks halaman')}</h2>
      <span className='admin-muted' role='status'>{fields.length} isian</span>
    </div>
    <div className='admin-copy-list'>
      {fields.slice(0, limit).map(({ group: name, initial, type, value, fallback }) => {
        const edited = value !== fallback
        const caption = initial.trim()
        const label = caption.length > 100 ? caption.slice(0, 100).trimEnd() + '…' : caption
        return <div className='admin-copy-item' key={JSON.stringify([name, initial])}>
          <p className='admin-muted admin-field-context'>{pageName(name)}</p>
          <Field label={initial === heroDescription ? 'Pengantar hero' : type === 'link' ? 'Tautan · ' + label : label} value={value}
            multiline={type === 'text' && initial.length > 70}
            onChange={value => edit(name, initial, value)} />
          {edited && <button type='button' className='admin-text-button' onClick={() => edit(name, initial, fallback)}>Kembalikan teks awal</button>}
        </div>
      })}
      {fields.length === 0 && <p className='admin-empty'>Tidak ada isian yang cocok. Coba kata kunci lain.</p>}
    </div>
    {fields.length > limit && <button type='button' className='admin-fit' onClick={() => setLimit(limit + 6)}>Tampilkan lebih banyak</button>}
    </>}
    </>}
  </section>
}

function Records({ snapshot, active, update, media, collection, setCollection, selected, setSelected, allowedCollections, initialSection, hideCreate }: {
  snapshot: CmsSnapshot; active: CmsSnapshot; update: (snapshot: CmsSnapshot) => void; media: MediaEditor
  initialSection?: 'photos'; allowedCollections?: Collection[]; collection: Collection; setCollection: (value: Collection) => void; selected: string; setSelected: (value: string) => void
  hideCreate?: boolean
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
      initialSection={initialSection} slugLocked={previous.has(record.id)}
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
    {(!hideCreate || rows.length > 0) && <div className='admin-fields-grid'>
      {allowedCollections?.length !== 1 && <Select label='Pilih koleksi' value={collection} onChange={value => { setCollection(value as Collection); setQuery(''); setFilter(''); setLimit(30) }}
        options={(allowedCollections ?? collectionKeys).map(key => ({ value: key, label: collections[key] }))} />}
      <Field type='search' label={hideCreate ? 'Cari artikel' : 'Cari entri'} placeholder={hideCreate ? undefined : 'Ketik nama atau judul'} value={query}
        onChange={value => { setQuery(value); setLimit(30) }} />
      {editorial && <Select label='Status naskah' value={filter} onChange={value => { setFilter(value); setLimit(30) }}
        options={[{ value: '', label: 'Semua status' }, ...editorialStatuses]} />}
    </div>}
    <div className='admin-section-heading'>
      <div><h2 ref={titleRef} tabIndex={-1}>{hideCreate ? 'Artikel Newstrict' : collections[collection]}</h2><p className='admin-muted' role='status'>{filtered.length} {hideCreate ? 'artikel' : 'entri'}</p></div>
      {!hideCreate && <button type='button' className='admin-primary' onClick={() => {
        const item = createRecord(collection)
        apply([...rows, item]); setQuery(''); setLimit(Math.max(limit, rows.length + 1)); openRecord(item.id)
      }}>Tambah entri</button>}
    </div>
    {filtered.length > 0 ? <ul className='admin-record-list'>
      {filtered.slice(0, limit).map(item => {
        const old = previous.get(item.id)
        const changed = JSON.stringify(old) !== JSON.stringify(item)
        const label = item.archived ? (changed ? 'Arsip di draf' : 'Diarsipkan') : item.editorialState === 'review' ? 'Dalam peninjauan' : item.editorialState === 'draft' ? 'Draf naskah' : !visible.has(item.id) ? 'Ditahan dari situs' : editorial && changed ? 'Siap terbit' : !old ? 'Draf baru' : changed ? 'Ada perubahan' : 'Sudah terbit'
        return <li key={item.id}>
          <button type='button' className='admin-record-button' onClick={() => openRecord(item.id)}>
            <span><strong>{item.title || item.slug || 'Entri tanpa judul'}</strong>{item.title && item.slug && <small>{item.slug}</small>}</span>
            <span className='admin-badge' data-tone={!changed && visible.has(item.id) ? 'ok' : changed ? 'pending' : undefined}>{label}</span>
            <ChevronRight size={17} aria-hidden />
          </button>
        </li>
      })}
    </ul> : <p className='admin-empty'>{needle || filter ? 'Tidak ada entri yang cocok dengan filter.' : hideCreate ? 'Belum ada artikel. Pilih Tulis artikel untuk mulai.' : 'Koleksi ini masih kosong. Pilih Tambah entri untuk mulai.'}</p>}
    {filtered.length > limit && <button type='button' className='admin-fit' onClick={() => setLimit(limit + 30)}>Tampilkan lebih banyak</button>}
  </section>
}

function IntakeChannels({ contact, api }: { contact: CmsSnapshot['contact']; api: AdminApi }) {
  const [mode, setMode] = useState<'loading' | 'active' | 'inactive' | 'unknown'>('loading')
  const [queue, setQueue] = useState<'checking' | 'connected' | 'unavailable'>('checking')

  useEffect(() => {
    const controller = new AbortController()
    fetch(intakeEndpoint, { cache: 'no-store', signal: controller.signal }).then(async response => {
      if (response.status === 404) return 'inactive'
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return 'unknown'
      return (await response.json()).mode === 'live' ? 'active' : 'inactive'
    }).then(value => { if (!controller.signal.aborted) setMode(value) })
      .catch(() => { if (!controller.signal.aborted) setMode('unknown') })
    api<{ connected: boolean }>('intake/status', { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) setQueue(result.connected ? 'connected' : 'unavailable') })
      .catch(() => { if (!controller.signal.aborted) setQueue('unavailable') })
    return () => controller.abort()
  }, [api])

  const destination = mode === 'active' ? 'Aktif' : mode === 'inactive' ? 'Nonaktif'
    : mode === 'loading' ? 'Memeriksa formulir…' : 'Status formulir belum dapat dikonfirmasi'
  return <details className='admin-details'>
    <summary>Tujuan formulir dan tombol</summary>
    <dl className='admin-intake-detail'>
      <div><dt>Penerimaan formulir situs</dt><dd>{destination}</dd></div>
      <div><dt>Koneksi antrean admin</dt><dd>{queue === 'connected' ? 'Terhubung' : queue === 'checking' ? 'Memeriksa koneksi…' : 'Belum terhubung'}</dd></div>
      <div><dt>Newsletter</dt><dd>{contact.newsletterUrl ? 'Permintaan masuk ke Kotak Masuk' : 'Tombol newsletter belum ditampilkan'}</dd></div>
    </dl>
  </details>
}

type SettingsView = 'contact' | 'menu' | 'identity'
function SettingsPanel({ snapshot, update, media, view, setView, api }: {
  snapshot: CmsSnapshot; update: (snapshot: CmsSnapshot) => void; media: MediaEditor;
  view: SettingsView; setView: (view: SettingsView) => void; api: AdminApi
}) {
  const contact = snapshot.contact
  const links = (title: string, rows: CmsSnapshot['navigation'], onChange: (rows: CmsSnapshot['navigation']) => void) => (
    <ListEditor title={title} rows={rows} onChange={onChange} empty={() => ({ label: '', path: '' })}
      render={(item, set) => <div className='admin-fields-grid'>
        <Field label='Label' value={item.label} onChange={label => set({ ...item, label })} />
        <Field label='Tautan' value={item.path} onChange={path => set({ ...item, path })} />
      </div>} />
  )
  return <div className='admin-stack'>
    <div className='admin-switcher' role='group' aria-label='Bagian pengaturan'>
      {([{ key: 'contact', label: 'Kontak dan kanal resmi' }, { key: 'menu', label: 'Menu dan footer' }, { key: 'identity', label: 'Identitas situs' }] as const).map(item => <button type='button' key={item.key} aria-pressed={view === item.key} onClick={() => setView(item.key)}>{item.label}</button>)}
    </div>
    {view === 'identity' && <section className='admin-card'><h2>Identitas situs</h2><MediaSlots snapshot={snapshot} onChange={update} media={media} slots={['favicon', 'admin-login-logo']} /></section>}
    {view === 'contact' && <section className='admin-card'>
      <h2>Kontak dan kanal resmi</h2>
      <div className='admin-fields-grid'>{([
        ['email', 'Email umum'], ['partnershipEmail', 'Email kemitraan'], ['newsletterUrl', 'Tautan referensi newsletter (HTTPS)']
      ] as const).map(([key, label]) => <Field label={label} key={key} value={contact[key] ?? ''}
        onChange={value => update({ ...snapshot, contact: { ...contact, [key]: value } })} />)}</div>
      {links('Media sosial', contact.social, social => update({ ...snapshot, contact: { ...contact, social } }))}
      <IntakeChannels contact={contact} api={api} />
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

  </div>
}

function PublishingLoad({ error, retry }: { error: string; retry: () => void }) {
  return error ? <div role='alert' className='admin-notice' data-error='true'>
    <span>{error}</span><button type='button' onClick={retry}>Coba muat lagi</button>
  </div> : <p role='status'>Memuat data penerbitan…</p>
}

export function Workspace({ api, user, uploadLimitMb, onSignOut }: { api: AdminApi; user: string; uploadLimitMb: number; onSignOut?: () => void }) {
  const [tab, setTab] = useState<Tab>(readAdminTab)
  const [publishingView, setPublishingView] = useState<'review' | 'preview' | 'history'>('review')
  const [editorDestination, setEditorDestination] = useState(readAdminPage)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [lastPage, setLastPage] = useState<{ path: string } | null>(null)
  const [cmsOpened, setCmsOpened] = useState(tab !== 'intake')
  const [settingsView, setSettingsView] = useState<SettingsView>(() => new URLSearchParams(window.location.search).get('section') === 'media' ? 'identity' : 'contact')
  const uploadedIds = useRef(new Set<string>())
  const headingRef = useRef<HTMLHeadingElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const [saved, setSaved] = useState<Draft | null>(null)
  const [working, setWorking] = useState<CmsSnapshot | null>(null)
  const editorPath = working && editorDestination?.startsWith('/') ? resolveCmsHref(working, editorDestination) : undefined
  const page = editorDestination === 'teks-bersama' ? sharedPage :
    working && editorPath ? adminPageForPath(working, editorPath.split(/[?#]/, 1)[0]) : undefined
  const [active, setActive] = useState<CmsSnapshot | null>(null)
  const [images, setImages] = useState<Record<string, string>>({})
  const [releases, setReleases] = useState<Release[] | null>(null)
  const [publishedError, setPublishedError] = useState('')
  const [historyError, setHistoryError] = useState('')
  const [publishingRefresh, setPublishingRefresh] = useState(0)
  const [mediaError, setMediaError] = useState('')
  const [mediaRefresh, setMediaRefresh] = useState(0)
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
  const [altRepairs, setAltRepairs] = useState<number[]>([])
  const dirty = Boolean(saved && working !== saved.draft)

  const reload = useCallback(async (signal?: AbortSignal) => {
    const draft = await api<Draft>('draft', { signal })
    if (signal?.aborted) return
    setSaved(draft)
    setWorking(draft.draft)
    setAltRepairs([])
    setMediaRefresh(current => current + 1)
  }, [api])

  useEffect(() => { if (tab !== 'intake') setCmsOpened(true) }, [tab])
  useEffect(() => {
    if (!cmsOpened) return
    const controller = new AbortController()
    void reload(controller.signal).catch(error => { if (!controller.signal.aborted) setError(error) })
    return () => controller.abort()
  }, [cmsOpened, reload])

  const draftReady = Boolean(saved)
  const releaseId = saved?.releaseId
  const reviewing = tab === 'publish' && publishingView === 'review'
  const showingHistory = tab === 'publish' && publishingView === 'history'
  const needsPublished = draftReady && tab !== 'intake'
  const needsHistory = draftReady && (reviewing || showingHistory)
  const refreshPublishing = () => setPublishingRefresh(current => current + 1)

  useEffect(() => {
    if (!draftReady) return
    const controller = new AbortController()
    setMediaError('')
    api<{ images: Record<string, string> }>('media?scope=draft', { signal: controller.signal })
      .then(({ images }) => { if (!controller.signal.aborted) setImages(current => ({ ...current, ...images })) })
      .catch(error => { if (!controller.signal.aborted) setMediaError(error.message) })
    return () => controller.abort()
  }, [api, draftReady, mediaRefresh])

  useEffect(() => {
    if (!needsPublished) return
    const controller = new AbortController()
    setPublishedError('')
    setActive(null)
    api<{ snapshot: CmsSnapshot }>('published', { signal: controller.signal })
      .then(({ snapshot }) => { if (!controller.signal.aborted) setActive(snapshot) })
      .catch(error => { if (!controller.signal.aborted) setPublishedError(error.message) })
    return () => controller.abort()
  }, [api, needsPublished, publishingRefresh, releaseId])

  useEffect(() => {
    if (!needsHistory) return
    const controller = new AbortController()
    setHistoryError('')
    setReleases(null)
    api<{ releases: Release[] }>('releases', { signal: controller.signal })
      .then(({ releases }) => { if (!controller.signal.aborted) setReleases(releases) })
      .catch(error => { if (!controller.signal.aborted) setHistoryError(error.message) })
    return () => controller.abort()
  }, [api, needsHistory, publishingRefresh, releaseId])
  useEffect(() => { if (error && tab !== 'intake') errorRef.current?.focus() }, [error, tab])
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
    if (!dirty && !uploadedIds.current.size) return saved
    const next = await api<Draft>('draft', { method: 'PUT', body: JSON.stringify({ revision: saved.revision, snapshot: working }) })
    setSaved(next); setWorking(next.draft)
    const used = new Set(cmsMedia(next.draft).map(image => image.assetId))
    for (const id of uploadedIds.current) {
      if (!used.has(id)) {
        try { await api('media/' + id, { method: 'DELETE' }) } catch (error) {
          if (!(error instanceof AdminRequestError && error.status === 404)) { next.cleanupWarning = 'Draf tersimpan, tetapi ada foto yang gagal dibersihkan. Coba simpan kembali.'; continue }
        }
      }
      uploadedIds.current.delete(id)
    }
    setStatus(next.cleanupWarning || 'Draf tersimpan. Foto yang dilepas dari situs publik akan dihapus permanen setelah diterbitkan.')
    return next
  }

  async function publish(restoreId?: string, immediate = false) {
    if (!immediate && !releases) throw new Error('Riwayat penerbitan belum dimuat.')
    if (!immediate && !cancelSchedule && releases?.some(release => release.state === 'scheduled')) throw new Error('Masih ada penerbitan terjadwal. Selesaikan atau batalkan jadwal tersebut sebelum menerbitkan perubahan.')
    const next = await save()
    if (immediate) {
      const published = active ?? (await api<{ snapshot: CmsSnapshot }>('published')).snapshot
      const liveImages = new Set(cmsMedia(releaseContent(next.draft, published)))
      const repairs = cmsMedia(next.draft).flatMap((image, index) => liveImages.has(image) && !image.alt.trim() ? [index] : [])
      setAltRepairs(repairs)
      if (repairs.length) {
        setStatus('Isi deskripsi foto, lalu klik Simpan & Tayangkan.')
        return
      }
    }
    if (immediate && active && !releaseChanges(next.draft, active).length) {
      setStatus(next.cleanupWarning || 'Perubahan tersimpan di ruang kerja.')
      return
    }
    const date = !immediate && publishMode === 'schedule' && !restoreId ? new Date(scheduledAt + ':00+07:00') : null
    if (date && (!scheduledAt || Number.isNaN(date.getTime()) || date.getTime() <= Date.now())) {
      throw new Error('Pilih jadwal terbit setelah waktu sekarang (WIB).')
    }
    const published = await api<{ cleanupWarning?: string }>('publish', { method: 'POST', body: JSON.stringify({
      releaseId: next.releaseId, revision: next.revision, scheduledAt: date?.toISOString() ?? null,
      note: immediate ? '' : note, cancelSchedule: !immediate && cancelSchedule, restoreId
    }) })
    await reload()
    refreshPublishing()
    setCancelSchedule(false); setNote(''); setScheduledAt(''); setPublishMode('now')
    setStatus(published.cleanupWarning || (restoreId ? 'Versi lama terbit kembali.' : date ? 'Penerbitan dijadwalkan.' : 'Perubahan sudah terbit.'))
  }

  async function upload(file: File, apply: (placement: MediaPlacement) => void) {
    setStatus('Mengunggah foto…')
    const body = await preparePhotoUpload(file, uploadLimitMb)
    const { asset, images: uploadedImages } = await api<{
      asset: MediaAsset & Pick<MediaPlacement, 'variantWidths'> & { largestBytes?: number }; images: Record<string, string>
    }>(
      'media?name=' + encodeURIComponent(file.name), { method: 'POST', body }
    )
    uploadedIds.current.add(asset.id)
    setImages(current => ({ ...current, ...uploadedImages }))
    apply({
      assetId: asset.id, width: asset.width, height: asset.height, variantWidths: asset.variantWidths,
      alt: '', caption: '', credit: '', creditUrl: '', x: 50, y: 50
    })
    setStatus('Foto ditambahkan. Isi deskripsi foto sebelum menayangkan.')
  }

  const media: MediaEditor = {
    images, error: mediaError, retry: () => setMediaRefresh(current => current + 1),
    upload: (file, apply) => void perform(() => upload(file, apply))
  }

  useEffect(() => {
    const followHistory = () => { setTab(readAdminTab()); setEditorDestination(readAdminPage()) }
    window.addEventListener('popstate', followHistory)
    return () => window.removeEventListener('popstate', followHistory)
  }, [])

  function navigate(next: Tab) {
    if (next === tab) return
    const url = new URL(window.location.href)
    url.searchParams.set('section', next)
    window.history.pushState(null, '', url)
    setTab(next)
    window.scrollTo(0, 0)
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }))
  }

  function selectPage(label: string, path = pages.find(item => item.label === label)?.path) {
    selectEditorPath(path ?? (label === sharedPage.label ? 'teks-bersama' : null))
  }

  function selectEditorPath(path: string | null) {
    if (path === editorDestination) return
    const url = new URL(window.location.href)
    if (path) url.searchParams.set('page', path)
    else url.searchParams.delete('page')
    window.history.pushState(null, '', url)
    setEditorDestination(path)
    if (path?.startsWith('/')) setLastPage({ path })
  }

  const pending = releases?.find(release => release.state === 'scheduled')
  const paths = tab === 'publish' && publishingView === 'preview' && working ? cmsPublicPaths(working) : ['/']
  const selectedPath = paths.includes(previewPath.split(/[?#]/, 1)[0]) ? previewPath : '/'
  const changes = useMemo(() => reviewing && working && active ? releaseChanges(working, active) : [], [reviewing, working, active])
  const changeSections = new Map<string, typeof changes>()
  for (const change of changes) {
    const section = change.section === 'Foto' ? change.section : pageName(change.section)
    const rows = changeSections.get(section)
    if (rows) rows.push(change)
    else changeSections.set(section, [change])
  }
  const ready = Boolean(working && saved)
  const unpublished = useMemo(() => Boolean(saved && active && releaseChanges(saved.draft, active).length), [saved, active])
  const section = tabs.find(item => item.key === tab)!
  const draftStatus = !ready ? 'Draf belum dimuat' : dirty ? 'Belum disimpan' : unpublished ? 'Perubahan siap tayang' : 'Tersimpan'
  const conflict = error instanceof AdminRequestError && error.status === 409
  const previewUrl = preview && '/admin/preview?' + new URLSearchParams({ path: preview.path, revision: String(preview.revision) })

  return <div className='admin-theme admin-shell' data-sidebar-open={sidebarOpen} data-section={tab}>
    <a className='admin-skip-link' href='#admin-workspace'>Langsung ke ruang kerja</a>
    <aside id='admin-sidebar' className='admin-sidebar'>
      <button type='button' className='admin-sidebar-toggle' aria-controls='admin-sidebar-content' aria-expanded={sidebarOpen}
        aria-label={sidebarOpen ? 'Sembunyikan menu' : 'Tampilkan menu'} title={sidebarOpen ? 'Sembunyikan menu' : 'Tampilkan menu'}
        onClick={() => setSidebarOpen(open => !open)}>
        {sidebarOpen ? <ArrowLeft size={18} aria-hidden /> : <ArrowRight size={18} aria-hidden />}
      </button>
      <div id='admin-sidebar-content' className='admin-sidebar-content' hidden={!sidebarOpen}>
        <button type='button' className='admin-wordmark' disabled={busy} onClick={() => { selectPage(''); navigate('pages') }}>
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
              if (!dirty || window.confirm('Keluar dan lepaskan isian yang belum disimpan?')) onSignOut?.()
            }}><LogOut size={16} aria-hidden />Keluar</button>
          </div>
        </div>
      </div>
    </aside>
    <main className='admin-workspace' id='admin-workspace' tabIndex={-1}>
      <header className='admin-heading'>
        <h1 ref={headingRef} tabIndex={-1}>{tab === 'pages' && page?.path === '/newstrict' ? 'Newstrict' : section.title}</h1>
        {!(tab === 'pages' && page?.path === '/newstrict') && <p>{section.description}</p>}
        {tab === 'publish' && <button type='button' className='admin-text-button' onClick={() => navigate('pages')}>← Kembali ke halaman</button>}
      </header>
      {tab !== 'intake' && (error || status) && <div className='admin-notice' ref={errorRef} tabIndex={-1} data-error={Boolean(error)} role={error ? 'alert' : 'status'}>
        <span>{error?.message || status}</span>
        {error && (!ready || conflict) && <button type='button' disabled={busy} onClick={() => {
          if (!dirty || window.confirm('Muat draf terbaru dan lepaskan isian lokal?')) void perform(reload)
        }}>{ready ? 'Muat draf terbaru' : 'Coba muat lagi'}</button>}
      </div>}
      {tab !== 'intake' && working && altRepairs.length > 0 && <fieldset className='admin-card admin-stack' disabled={busy}>
        <legend>Deskripsi foto yang perlu diisi</legend>
        {cmsMediaLocations(working).map(({ label, image }, index) => altRepairs.includes(index) && <label className='admin-field' key={index}>
          {label}
          {images[image.assetId] && <img className='admin-image-preview' src={images[image.assetId]} alt='' />}
          <input autoFocus={index === altRepairs[0]} value={image.alt} placeholder='Deskripsikan isi foto' onChange={event => {
            const next = structuredClone(working)
            cmsMediaLocations(next)[index].image.alt = event.target.value
            setWorking(next)
          }} />
        </label>)}
        <button type='button' className='admin-fit' onClick={() => setAltRepairs([])}>Kembali ke editor</button>
      </fieldset>}
      {tab === 'intake' ? <AdminIntake api={api} /> : !working || !saved ? !error && <p className='admin-empty' role='status'>Memuat ruang kerja…</p> : <fieldset className='admin-work-fieldset' hidden={altRepairs.length > 0} disabled={busy}>
        <legend className='admin-visually-hidden'>{section.title}</legend>
        {tab === 'pages' && editorDestination && !page && <p className='admin-notice' role='status'>Halaman ini tidak tersedia di draf. Pilih halaman lain dari direktori.</p>}
        {tab === 'pages' && <PageEditor key={page?.path === '/newstrict' ? 'newstrict' : page?.path ? 'page' : page ? 'shared' : 'index'} showIndex={!page} busy={busy} media={media} active={active} page={page ?? pages[0]} setPage={selectPage} visualPath={editorPath ?? '/'} setVisualPath={selectEditorPath} lastPage={lastPage} snapshot={working} saved={saved.draft} update={setWorking}
          publishedError={publishedError} retryPublished={refreshPublishing}
          onSettings={view => { setSettingsView(view); navigate('settings') }}
          onPreview={path => { setPreviewPath(path); setPublishingView('preview'); navigate('publish'); void perform(async () => {
            const draft = await save(); setPreview({ path, revision: draft.revision })
          }) }} />}
        {tab === 'settings' && <SettingsPanel snapshot={working} update={setWorking} media={media} view={settingsView} setView={setSettingsView} api={api} />}
        {tab === 'publish' && <div className='admin-switcher admin-section-tabs' role='group' aria-label='Bagian penerbitan'>
          {([{ key: 'review', label: 'Tinjau dan terbitkan' }, { key: 'preview', label: 'Pratinjau' }, { key: 'history', label: 'Riwayat' }] as const).map(item =>
            <button type='button' key={item.key} aria-pressed={publishingView === item.key} onClick={() => setPublishingView(item.key)}>{item.label}</button>)}
        </div>}
        {reviewing && (!active || !releases) && <PublishingLoad error={publishedError || historyError} retry={refreshPublishing} />}
        {reviewing && active && releases && <div className='admin-stack'>
          <section className='admin-card'>
            <h2>Perubahan pada draf</h2>
            {changes.length ? <div className='admin-stack'>
              <p className='admin-muted'>{changes.length} perubahan siap terbit dari draf situs.</p>
              {Array.from(changeSections, ([label, rows], index) => <details className='admin-details' key={label} open={index === 0}>
                <summary>{label} · {rows.length} perubahan</summary>
                <ul className='admin-change-list'>{rows.map((item, position) => <li key={position}>
                  <strong>{item.label}</strong>
                  {(item.before !== undefined || item.after !== undefined) && <div className='admin-release-diff'>
                    <span>Sebelum: {item.before?.slice(0, 260) || 'Kosong'}{item.before && item.before.length > 260 ? '…' : ''}</span>
                    <span>Sesudah: {item.after?.slice(0, 260) || 'Kosong'}{item.after && item.after.length > 260 ? '…' : ''}</span>
                  </div>}
                </li>)}</ul>
              </details>)}
            </div> : <p className='admin-empty'>Belum ada perubahan untuk diterbitkan.</p>}
          </section>
          <section className='admin-card'>
            <h2>Terbitkan perubahan</h2>
            <p className='admin-muted'>Semua perubahan siap terbit dalam draf situs akan diterbitkan bersama. Naskah yang masih draf atau dalam peninjauan tetap di ruang kerja.</p>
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
        </div>}
        {tab === 'publish' && publishingView === 'preview' && <div className='admin-stack'>
          <section className='admin-card'>
            <h2>Pratinjau draf</h2>
            <div className='admin-fields-grid'>
              <Select label='Halaman' value={selectedPath.split(/[?#]/, 1)[0]} onChange={setPreviewPath} options={paths.map(path => ({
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

        </div>}
        {showingHistory && !releases && <PublishingLoad error={historyError} retry={refreshPublishing} />}
        {showingHistory && releases && <div className='admin-stack'>
          <section className='admin-card'>
            <h2>Riwayat penerbitan</h2>
            <p className='admin-muted'>Foto yang sudah dihapus permanen tidak ikut kembali saat versi lama dipulihkan.</p>
            <ul className='admin-history'>
              {releases.map(item => <li key={item.id}>
                <div><strong>{item.id === saved.releaseId ? 'Versi aktif' : item.state === 'scheduled' ? 'Dijadwalkan' : item.state === 'cancelled' ? 'Dibatalkan' : 'Terbit'}</strong>
                  <p>{dateTimeWib.format(new Date(item.publishedAt ?? item.scheduledAt ?? item.createdAt))} WIB</p>
                  {item.note && <p>{item.note}</p>}
                </div>
                {item.state === 'scheduled' && <button type='button' onClick={() => void perform(async () => {
                  await api('schedule/' + item.id, { method: 'DELETE' }); refreshPublishing(); setStatus('Jadwal dibatalkan.')
                })}>Batalkan jadwal</button>}
                {item.state === 'published' && item.id !== saved.releaseId && <button type='button' disabled={Boolean(pending && !cancelSchedule)}
                  onClick={() => { if (window.confirm('Terbitkan kembali versi ini? Draf saat ini tetap tersimpan.')) void perform(() => publish(item.id)) }}>Pulihkan versi</button>}
              </li>)}
            </ul>
          </section>
        </div>}
      </fieldset>}
      {ready && tab !== 'intake' && <footer className='admin-savebar'>
        <div className='admin-draft-status' role='status' data-dirty={dirty}>
          {!dirty && <CheckCircle2 size={16} aria-hidden />}{busy ? 'Memproses…' : draftStatus}
          <small>{!busy && (dirty || unpublished) && 'Perubahan siap tayang langsung tampil di situs publik saat disimpan.'}</small>
        </div>
        <div className='admin-actions'>
          {tab !== 'publish' && <button type='button' disabled={busy} onClick={() => { setPublishingView('history'); navigate('publish') }}>Riwayat</button>}
          <button type='button' className='admin-primary' disabled={busy || (!dirty && !unpublished)} onClick={() => void perform(() => publish(undefined, true))}>
            <Save size={16} aria-hidden />Simpan &amp; Tayangkan
          </button>
        </div>
      </footer>}
    </main>
  </div>
}
