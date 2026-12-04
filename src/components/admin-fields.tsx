import { useId } from 'react'
import type { ReactNode } from 'react'
import { emptySeo, mediaSlots, newEntry } from '@/content/cms'
import type { CmsBlock, CmsEntry, CmsSnapshot, Collection, MediaAsset, MediaPlacement } from '@/content/cms'

export type Library = { assets: MediaAsset[]; images: Record<string, string> }

export function Field({ label, value, onChange, type = 'text', multiline = false, placeholder, readOnly = false }: {
  label: string; value: string; onChange: (value: string) => void
  type?: string; multiline?: boolean; placeholder?: string; readOnly?: boolean
}) {
  return <label className='admin-field'>
    <span>{label}</span>
    {multiline
      ? <textarea rows={3} value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)} />
      : <input type={type} value={value} readOnly={readOnly} placeholder={placeholder} onChange={event => onChange(event.target.value)} />}
  </label>
}

export function Select({ label, value, onChange, options }: {
  label: string; value: string; onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  const id = useId()
  return <div className='admin-field'><label htmlFor={id}>{label}</label>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
    </select>
  </div>
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className='admin-check'><input type='checkbox' checked={checked} onChange={event => onChange(event.target.checked)} />{label}</label>
}

function move<T>(rows: T[], index: number, to: number) {
  const next = [...rows]
  const [item] = next.splice(index, 1)
  next.splice(to, 0, item)
  return next
}

export function ListEditor<T>({ title, rows, onChange, empty, render }: {
  title: string; rows: T[]; onChange: (rows: T[]) => void; empty: () => T
  render: (value: T, set: (value: T) => void) => ReactNode
}) {
  return <section className='admin-subsection'>
    <h3>{title}</h3>
    {rows.map((value, index) => <div className='admin-row-editor' key={index}>
      {render(value, replacement => onChange(rows.map((row, position) => position === index ? replacement : row)))}
      <div className='admin-actions'>
        <button type='button' onClick={() => onChange(move(rows, index, index - 1))} disabled={index === 0} aria-label={'Naikkan ' + title + ' ' + (index + 1)}>Naik</button>
        <button type='button' onClick={() => onChange(move(rows, index, index + 1))} disabled={index === rows.length - 1} aria-label={'Turunkan ' + title + ' ' + (index + 1)}>Turun</button>
        <button type='button' className='admin-danger' onClick={() => onChange(rows.filter((_, position) => position !== index))} aria-label={'Lepas ' + title + ' ' + (index + 1)}>Lepas</button>
      </div>
    </div>)}
    <button type='button' onClick={() => onChange([...rows, empty()])}>Tambah {title.toLowerCase()}</button>
  </section>
}

export function ImageField({ label, value, onChange, library, ratio = '16 / 9' }: {
  label: string; value: MediaPlacement | null; onChange: (value: MediaPlacement | null) => void
  library: Library; ratio?: string
}) {
  const source = value ? library.images[value.assetId] : undefined
  return <section className='admin-subsection admin-image-field'>
    <Select label={label} value={value?.assetId ?? ''} onChange={id => {
      const asset = library.assets.find(item => item.id === id)
      onChange(asset ? {
        assetId: asset.id, alt: value?.alt ?? '', caption: value?.caption ?? '',
        credit: value?.credit ?? '', creditUrl: value?.creditUrl ?? '',
        x: value?.x ?? 50, y: value?.y ?? 50, width: asset.width, height: asset.height
      } : null)
    }} options={[{ value: '', label: 'Gunakan tampilan bawaan' }, ...library.assets.map(asset => ({ value: asset.id, label: asset.name }))]} />
    {!library.assets.length && !value && <p className='admin-muted'>Unggah foto di menu Foto agar tersedia untuk dipilih.</p>}
    {value && <>
      {source && <img className='admin-image-preview' src={source} alt={value.alt} loading='lazy'
        style={{ aspectRatio: ratio, objectPosition: value.x + '% ' + value.y + '%' }} />}
      <Field label='Teks alternatif' value={value.alt} onChange={alt => onChange({ ...value, alt })} />
      <Field label='Keterangan foto' value={value.caption} onChange={caption => onChange({ ...value, caption })} />
      <details className='admin-details'><summary>Kredit dan posisi foto</summary>
        <div className='admin-fields-grid'>
          <Field label='Kredit foto' value={value.credit} onChange={credit => onChange({ ...value, credit })} />
          <Field label='Tautan kredit' value={value.creditUrl} onChange={creditUrl => onChange({ ...value, creditUrl })} />
          <label className='admin-field'>Fokus kiri–kanan<input type='range' min={0} max={100} value={value.x} onChange={event => onChange({ ...value, x: event.target.valueAsNumber })} /></label>
          <label className='admin-field'>Fokus atas–bawah<input type='range' min={0} max={100} value={value.y} onChange={event => onChange({ ...value, y: event.target.valueAsNumber })} /></label>
        </div>
      </details>
    </>}
  </section>
}

export function SeoFields({ value, onChange, library }: {
  value: CmsEntry['seo']; onChange: (value: CmsEntry['seo']) => void; library: Library
}) {
  return <div className='admin-row-editor'>
    <Field label='Judul SEO' value={value.title} onChange={title => onChange({ ...value, title })} />
    <Field label='Deskripsi SEO' value={value.description} onChange={description => onChange({ ...value, description })} />
    <ImageField label='Gambar tautan' value={value.image} onChange={image => onChange({ ...value, image })} library={library} />
  </div>
}

const blockTypes = [
  { value: 'paragraph', label: 'Paragraf' }, { value: 'heading', label: 'Subjudul' },
  { value: 'quote', label: 'Kutipan' }, { value: 'list', label: 'Daftar' },
  { value: 'link', label: 'Tautan' }, { value: 'photo', label: 'Foto' }
]

function BlockEditor({ value, onChange, library }: { value: CmsBlock; onChange: (value: CmsBlock) => void; library: Library }) {
  return <>
    <Select label='Jenis blok' value={value.type} options={library.assets.length ? blockTypes : blockTypes.filter(item => item.value !== 'photo')} onChange={type => {
      switch (type) {
        case 'paragraph': case 'heading': case 'quote': onChange({ type, text: 'text' in value ? value.text : '' }); break
        case 'link': onChange({ type, text: 'text' in value ? value.text : '', href: '' }); break
        case 'list': onChange({ type, items: ['text' in value ? value.text : ''] }); break
        case 'photo': {
          const asset = library.assets[0]
          if (asset) onChange({ type, image: { assetId: asset.id, width: asset.width, height: asset.height, alt: '', caption: '', credit: '', creditUrl: '', x: 50, y: 50 } })
          break
        }
      }
    }} />
    {value.type === 'photo'
      ? <ImageField label='Foto dalam isi' value={value.image} onChange={image => image && onChange({ ...value, image })} library={library} />
      : value.type === 'list'
        ? <Field label='Satu item per baris' value={value.items.join('\n')} onChange={items => onChange({ ...value, items: items.split('\n') })} multiline />
        : <Field label='Teks blok' value={value.text} onChange={text => onChange({ ...value, text })} multiline />}
    {value.type === 'link' && <Field label='Alamat tautan' value={value.href} onChange={href => onChange({ ...value, href })} />}
  </>
}

export function createRecord(collection: Collection) {
  const record = newEntry(crypto.randomUUID())
  if (collection === 'programs') record.program = {
    short: '', background: '', objectives: '', outcomes: '', participants: '', duration: '', activities: [], inDevelopment: false, proposed: false
  }
  if (collection === 'creators') record.creator = { role: 'Investigator', location: '', field: '', consent: false, placeholder: false }
  return record
}

function recordOptions(snapshot: CmsSnapshot, collection: Collection, placeholder: string) {
  return [
    { value: '', label: placeholder },
    ...snapshot.collections[collection].filter(item => !item.archived).map(item => ({ value: item.id, label: item.title || item.slug }))
  ]
}

export function EntryEditor({ item, collection, snapshot, library, onChange, slugLocked }: {
  item: CmsEntry; collection: Collection; snapshot: CmsSnapshot; library: Library
  onChange: (item: CmsEntry) => void; slugLocked: boolean
}) {
  const article = collection === 'articles'
  const publication = article || collection === 'publications'
  const program = item.program
  const creator = item.creator

  function setTitle(title: string) {
    const asSlug = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').slice(0, 100).replace(/^-|-$/g, '')
    const slug = !slugLocked && (!item.slug || item.slug === asSlug(item.title)) ? asSlug(title) : item.slug
    onChange({ ...item, title, slug })
  }

  return <div className='admin-form-grid'>
    <div className='admin-fields-grid'>
      <Field label={collection === 'creators' || collection === 'authors' ? 'Nama' : 'Judul'} value={item.title} onChange={setTitle} />
      <Field label={slugLocked ? 'Alamat halaman (terkunci)' : 'Alamat halaman (slug)'} readOnly={slugLocked} value={item.slug} onChange={slug => onChange({ ...item, slug })} />
    </div>
    <Field label={collection === 'creators' ? 'Bio' : 'Ringkasan'} value={item.description} onChange={description => onChange({ ...item, description })} multiline />
    <Check label='Arsipkan dari situs publik' checked={item.archived} onChange={archived => onChange({ ...item, archived })} />
    {collection === 'rubrics' && <Field label='Contoh judul' value={item.sample} onChange={sample => onChange({ ...item, sample })} />}
    <ImageField label={collection === 'creators' ? 'Potret' : 'Foto utama'} value={item.image}
      onChange={image => onChange({ ...item, image })} library={library} ratio={collection === 'creators' ? '4 / 5' : '16 / 9'} />
    {creator && <>
      <Select label='Peran kreator' value={creator.role} options={['Investigator', 'Explainer', 'Commentator'].map(role => ({ value: role, label: role }))}
        onChange={role => onChange({ ...item, creator: { ...creator, role: role as typeof creator.role } })} />
      <Field label='Lokasi' value={creator.location} onChange={location => onChange({ ...item, creator: { ...creator, location } })} />
      <Field label='Bidang' value={creator.field} onChange={field => onChange({ ...item, creator: { ...creator, field } })} />
      <Check label='Persetujuan publikasi telah dicatat' checked={creator.consent} onChange={consent => onChange({ ...item, creator: { ...creator, consent, placeholder: consent ? false : creator.placeholder } })} />
    </>}
    {program && <>
      {([
        ['short', 'Subjudul program'], ['background', 'Latar belakang'], ['objectives', 'Tujuan'],
        ['outcomes', 'Output'], ['participants', 'Peserta'], ['duration', 'Durasi']
      ] as const).map(([key, label]) => <Field key={key} label={label} value={program[key]} onChange={value => onChange({ ...item, program: { ...program, [key]: value } })} />)}
      <Field label='Kegiatan, satu per baris' value={program.activities.join('\n')} multiline
        onChange={value => onChange({ ...item, program: { ...program, activities: value.split('\n').filter(Boolean) } })} />
      <Check label='Masih dikembangkan' checked={program.inDevelopment} onChange={inDevelopment => onChange({ ...item, program: { ...program, inDevelopment } })} />
      <Check label='Tandai kegiatan sebagai rancangan' checked={program.proposed} onChange={proposed => onChange({ ...item, program: { ...program, proposed } })} />
    </>}
    {(program || collection === 'opportunities' || collection === 'resources' || collection === 'projects') && (
      <Field label={program ? 'Tautan pendaftaran' : 'Tautan materi'} value={item.link} onChange={link => onChange({ ...item, link })} />
    )}
    {publication && <section className='admin-subsection'>
      <h3>Informasi penerbitan</h3>
      {(!snapshot.collections.authors.some(author => !author.archived) ||
        (article && !snapshot.collections.rubrics.some(rubric => !rubric.archived))) &&
        <p className='admin-muted'>Untuk menerbitkan, tambahkan penulis{article ? ' dan rubrik' : ''} di koleksi terkait.</p>}
      <div className='admin-fields-grid'>
      <Field label='Tanggal publikasi' type='date' value={item.date} onChange={date => onChange({ ...item, date })} />
      <Select label='Bahasa' value={item.language} onChange={language => onChange({ ...item, language: language === 'en' ? 'en' : 'id' })}
        options={[{ value: 'id', label: 'Indonesia' }, { value: 'en', label: 'Inggris' }]} />
      <Select label='Penulis' value={item.author} options={recordOptions(snapshot, 'authors', 'Pilih penulis')}
        onChange={author => onChange({ ...item, author })} />
      {article && <Select label='Rubrik' value={item.rubric} options={recordOptions(snapshot, 'rubrics', 'Pilih rubrik')}
        onChange={rubric => onChange({ ...item, rubric })} />}
      </div>
    </section>}
    {(publication || program || creator) && <ListEditor<CmsBlock> title='Blok isi' rows={item.blocks} onChange={blocks => onChange({ ...item, blocks })}
      empty={() => ({ type: 'paragraph', text: '' })} render={(value, set) => <BlockEditor value={value} onChange={set} library={library} />} />}
    {publication && <details className='admin-details'>
      <summary>Sumber, transparansi, dan artikel terkait</summary>
      <Field label='Keterangan transparansi atau konflik kepentingan' value={item.disclosure} onChange={disclosure => onChange({ ...item, disclosure })} multiline />
      <ListEditor title='Sumber' rows={item.sources} onChange={sources => onChange({ ...item, sources })} empty={() => ({ title: '', url: '' })}
        render={(row, set) => <div className='admin-fields-grid'>
          <Field label='Nama sumber' value={row.title} onChange={title => set({ ...row, title })} />
          <Field label='Tautan sumber' value={row.url} onChange={url => set({ ...row, url })} />
        </div>} />
      <ListEditor title='Koreksi' rows={item.corrections} onChange={corrections => onChange({ ...item, corrections })} empty={() => ({ date: '', note: '' })}
        render={(row, set) => <div className='admin-fields-grid'>
          <Field label='Tanggal koreksi' type='date' value={row.date} onChange={date => set({ ...row, date })} />
          <Field label='Isi koreksi' value={row.note} onChange={note => set({ ...row, note })} multiline />
        </div>} />
      <ListEditor title='Artikel terkait' rows={item.related} onChange={related => onChange({ ...item, related })} empty={() => ''}
        render={(id, set) => <Select label='Pilih artikel' value={id} onChange={set} options={recordOptions(snapshot, 'articles', 'Pilih artikel').filter(option => option.value !== item.id)} />} />
    </details>}
    {(publication || program || creator) && <details className='admin-details'><summary>SEO dan gambar berbagi</summary>
      <SeoFields value={item.seo ?? emptySeo} onChange={seo => onChange({ ...item, seo })} library={library} />
    </details>}
  </div>
}

const ratios = { 'hero-portrait': '1 / 1', landscape: '3 / 2', wide: '16 / 9', portrait: '4 / 5' }
const slotLabels: Record<string, string> = {
  'hero-portrait': 'Foto utama hero Elias', 'home-story': 'Dokumentasi Home', 'about-archive': 'Arsip About',
  'alliance-fieldwork': 'Kegiatan Alliance', 'programs-documentation': 'Dokumentasi program',
  'research-fieldwork': 'Dokumentasi Beyond Attention', 'insights-editorial': 'Foto Insights'
}

export function MediaSlots({ snapshot, onChange, library }: {
  snapshot: CmsSnapshot; onChange: (next: CmsSnapshot) => void; library: Library
}) {
  return <div className='admin-stack'>
    {Object.entries(mediaSlots).filter(([slot]) => slot !== 'creator-portrait').map(([slot, spec]) => (
      <details className='admin-details admin-slot' key={slot}>
        <summary><span>{slotLabels[slot]}</span><span className='admin-badge' data-tone={snapshot.photos[slot] ? 'ok' : undefined}>
          {snapshot.photos[slot] ? 'Foto dipilih' : 'Bawaan'}
        </span></summary>
      <ImageField label='Pilih dari pustaka foto' value={snapshot.photos[slot] ?? null}
        library={library} ratio={slot === 'hero-portrait' ? ratios['hero-portrait'] : ratios[spec.ratio as 'landscape' | 'wide' | 'portrait']}
        onChange={image => onChange({ ...snapshot, photos: { ...snapshot.photos, [slot]: image } })} />
      </details>
    ))}
  </div>
}
