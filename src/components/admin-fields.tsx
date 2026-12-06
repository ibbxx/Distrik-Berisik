import { ImagePlus, RefreshCw, X } from 'lucide-react'
import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { emptySeo, entryBases, mediaSlots, newEntry } from '@/content/cms'
import { PROGRAM_BOOKS } from '@/content/home'
import type { CmsBlock, CmsEntry, CmsSnapshot, Collection, MediaPlacement } from '@/content/cms'

export type MediaEditor = {
  images: Record<string, string>
  upload: (file: File, apply: (placement: MediaPlacement) => void) => void
}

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

export function ImageField({ label, value, onChange, media, ratio = '16 / 9', removable = true }: {
  label: string; value: MediaPlacement | null; onChange: (value: MediaPlacement | null) => void
  media: MediaEditor; ratio?: string; removable?: boolean
}) {
  const source = value ? media.images[value.assetId] : undefined
  const UploadIcon = value ? RefreshCw : ImagePlus
  const uploadLabel = (value ? 'Ganti ' : 'Unggah ') + label.toLocaleLowerCase('id')
  const removeLabel = 'Lepas ' + label.toLocaleLowerCase('id')
  return <section className='admin-subsection admin-image-field'>
    <div className='admin-actions'>
      <h4 className='admin-image-label'>{label}</h4>
      <label className='admin-upload admin-icon-button' title={uploadLabel}>
        <UploadIcon size={18} aria-hidden />
        <input className='admin-visually-hidden' type='file' aria-label={uploadLabel} accept='image/jpeg,image/png,image/webp' onChange={event => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file) media.upload(file, onChange)
        }} />
      </label>
      {value && removable && <button type='button' className='admin-icon-button' aria-label={removeLabel}
        title={removeLabel} onClick={() => onChange(null)}><X size={18} aria-hidden /></button>}
    </div>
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

export function SeoFields({ value, onChange, media }: {
  value: CmsEntry['seo']; onChange: (value: CmsEntry['seo']) => void; media: MediaEditor
}) {
  return <div className='admin-row-editor'>
    <Field label='Judul SEO' value={value.title} onChange={title => onChange({ ...value, title })} />
    <Field label='Deskripsi SEO' value={value.description} onChange={description => onChange({ ...value, description })} />
    <ImageField label='Gambar tautan' value={value.image} onChange={image => onChange({ ...value, image })} media={media} />
  </div>
}

const blockTypes = [
  { value: 'paragraph', label: 'Paragraf' }, { value: 'heading', label: 'Subjudul' },
  { value: 'quote', label: 'Kutipan' }, { value: 'list', label: 'Daftar' },
  { value: 'link', label: 'Tautan' }, { value: 'photo', label: 'Foto' }
]

function BlockEditor({ value, onChange, media }: { value: CmsBlock; onChange: (value: CmsBlock) => void; media: MediaEditor }) {
  const [pendingPhoto, setPendingPhoto] = useState<CmsBlock | null>(null)
  const pickingPhoto = pendingPhoto === value
  return <>
    <Select label='Jenis blok' value={pickingPhoto ? 'photo' : value.type} options={blockTypes} onChange={type => {
      setPendingPhoto(type === 'photo' && value.type !== 'photo' ? value : null)
      switch (type) {
        case 'paragraph': case 'heading': case 'quote': onChange({ type, text: 'text' in value ? value.text : '' }); break
        case 'link': onChange({ type, text: 'text' in value ? value.text : '', href: '' }); break
        case 'list': onChange({ type, items: ['text' in value ? value.text : ''] }); break
        case 'photo': break
      }
    }} />
    {pickingPhoto || value.type === 'photo'
      ? <ImageField label='Foto dalam isi' value={value.type === 'photo' ? value.image : null}
        onChange={image => {
          if (image) { setPendingPhoto(null); onChange({ type: 'photo', image }) }
        }} media={media} removable={false} />
      : value.type === 'list'
        ? <Field label='Satu item per baris' value={value.items.join('\n')} onChange={items => onChange({ ...value, items: items.split('\n') })} multiline />
        : <Field label='Teks blok' value={value.text} onChange={text => onChange({ ...value, text })} multiline />}
    {!pickingPhoto && value.type === 'link' && <Field label='Alamat tautan' value={value.href} onChange={href => onChange({ ...value, href })} />}
  </>
}

export function createRecord(collection: Collection) {
  const record = newEntry(crypto.randomUUID())
  if (collection === 'articles' || collection === 'publications') record.editorialState = 'draft'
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

export function EntryEditor({ item, collection, snapshot, media, onChange, slugLocked }: {
  item: CmsEntry; collection: Collection; snapshot: CmsSnapshot; media: MediaEditor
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
    <details name='entry-editor' className='admin-details admin-entry-details' open>
      <summary>Informasi utama</summary>
      <div className='admin-entry-main'>
    <div className='admin-fields-grid'>
      <Field label={collection === 'creators' || collection === 'authors' ? 'Nama' : 'Judul'} value={item.title} onChange={setTitle} />
      <Field label={slugLocked ? 'Alamat halaman (terkunci)' : 'Alamat halaman (slug)'} readOnly={slugLocked} value={item.slug} onChange={slug => onChange({ ...item, slug })} />
    </div>
    <Field label={collection === 'creators' ? 'Bio' : 'Ringkasan'} value={item.description} onChange={description => onChange({ ...item, description })} multiline />
    <Check label='Arsipkan dari situs publik' checked={item.archived} onChange={archived => onChange({ ...item, archived })} />
    {collection === 'rubrics' && <Field label='Contoh judul' value={item.sample} onChange={sample => onChange({ ...item, sample })} />}
      </div>
    </details>
    <details name='entry-editor' className='admin-details admin-entry-details'>
      <summary>Foto dan sampul</summary>
    <ImageField label={collection === 'creators' ? 'Potret' : 'Foto utama'} value={item.image}
      onChange={image => onChange({ ...item, image })} media={media} ratio={collection === 'creators' ? '4 / 5' : '16 / 9'} />
    {program && PROGRAM_BOOKS.some(book => book.href === entryBases.programs + item.slug) && (
        <ImageField label='Ilustrasi sampul buku Program' value={program.bookCover ?? null} media={media} ratio='72 / 100'
          onChange={bookCover => onChange({ ...item, program: { ...program, bookCover } })} />
      )}
    </details>
    {(creator || program || ['opportunities', 'resources', 'projects'].includes(collection)) && <details name='entry-editor' className='admin-details admin-entry-details'>
      <summary>Detail entri</summary>
      <div className='admin-entry-main'>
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
    </div></details>}
    {publication && <details name='entry-editor' className='admin-details admin-entry-details'>
      <summary>Informasi penerbitan</summary>
      <Select label='Status naskah' value={item.editorialState ?? 'ready'}
        options={[{ value: 'draft', label: 'Draf' }, { value: 'review', label: 'Dalam peninjauan' }, { value: 'ready', label: 'Siap terbit' }]}
        onChange={value => onChange({ ...item, editorialState: value as CmsEntry['editorialState'] })} />
      <p className='admin-muted'>Naskah siap terbit ikut rilis situs. Selama draf atau peninjauan, versi terbit sebelumnya tetap tampil.</p>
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
    </details>}
    {(publication || program || creator) && <details name='entry-editor' className='admin-details admin-entry-details'><summary>Isi</summary><ListEditor<CmsBlock> title='Blok isi' rows={item.blocks} onChange={blocks => onChange({ ...item, blocks })}
      empty={() => ({ type: 'paragraph', text: '' })} render={(value, set) => <BlockEditor value={value} onChange={set} media={media} />} /></details>}
    {publication && <details name='entry-editor' className='admin-details'>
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
    {(publication || program || creator) && <details name='entry-editor' className='admin-details'><summary>SEO dan gambar berbagi</summary>
      <SeoFields value={item.seo ?? emptySeo} onChange={seo => onChange({ ...item, seo })} media={media} />
    </details>}
  </div>
}

const ratios = { square: '1 / 1', landscape: '3 / 2', wide: '16 / 9', portrait: '4 / 5' }
export const slotLabels: Record<string, string> = {
  'hero-portrait': 'Grafis hero beranda', 'home-story': 'Dokumentasi beranda', 'about-archive': 'Arsip About',
  'alliance-fieldwork': 'Kegiatan Alliance', 'programs-documentation': 'Dokumentasi program',
  'research-fieldwork': 'Dokumentasi Beyond Attention', 'insights-editorial': 'Foto Newstrict', favicon: 'Favicon (ikon tab)', 'admin-login-logo': 'Logo layar masuk admin'
}

export function MediaSlots({ snapshot, onChange, media, slots }: {
  snapshot: CmsSnapshot; onChange: (next: CmsSnapshot) => void; media: MediaEditor; slots: string[]
}) {
  return <div className='admin-stack'>
    {Object.entries(mediaSlots).filter(([slot]) => slots.length ? slots.includes(slot) : !['creator-portrait', 'favicon', 'admin-login-logo'].includes(slot)).map(([slot, spec]) => (
      <details className='admin-details admin-slot' key={slot}>
        <summary><span>{slotLabels[slot]}</span><span className='admin-badge' data-tone={snapshot.photos[slot] ? 'ok' : undefined}>
          {snapshot.photos[slot] ? 'Foto dipilih' : 'Bawaan'}
        </span></summary>
      <ImageField label={slotLabels[slot] ?? slot} value={snapshot.photos[slot] ?? null}
        media={media} ratio={ratios[spec.ratio as keyof typeof ratios]}
        onChange={image => onChange({ ...snapshot, photos: { ...snapshot.photos, [slot]: image } })} />
      </details>
    ))}
  </div>
}
