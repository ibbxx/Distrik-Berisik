import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, ChevronRight, X } from 'lucide-react'
import { safeLink } from '@/content/safe-link'
import type { CmsSnapshot } from '@/content/cms'
import { getSiteList, siteListFieldLabels, siteListLimit, siteLists, writeSiteList, type SiteListItem, type SiteListKey } from '@/content/site-lists'
import { Field, ImageField, type MediaEditor } from './admin-fields'

export function VisualListEditor({ list, adding, snapshot, update, media, onClose }: {
  list: SiteListKey; adding: boolean; snapshot: CmsSnapshot; update: (value: CmsSnapshot) => void; media: MediaEditor; onClose: () => void
}) {
  const definition = siteLists[list]
  const items = getSiteList(snapshot, list)
  const full = items.length >= siteListLimit
  const [selected, setSelected] = useState<string | null>(adding && !full ? 'new' : null)
  const [draft, setDraft] = useState<SiteListItem>({ id: '', title: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const fields = useRef<HTMLDivElement>(null)
  const isNew = selected === 'new'
  const index = items.findIndex(row => row.id === selected)
  const item = isNew ? draft : items[index]
  const roster = list === 'executive' || list === 'advisory'
  const photoSlot = roster && item?.id ? 'people-' + item.id : undefined
  const save = (rows: SiteListItem[]) => update(writeSiteList(snapshot, list, rows))

  useEffect(() => {
    if (isNew) fields.current?.querySelector('input')?.focus()
    else heading.current?.focus()
  }, [selected, isNew])

  function select(id: string | null) {
    if (id === 'new') setDraft({ id: '', title: '' })
    setSelected(id)
    setError('')
    setNotice('')
  }

  function add() {
    if (!draft.title.trim() || (list === 'tools' && (!draft.description?.trim() || !draft.action?.trim() || !draft.href?.trim())) ||
      (draft.href && !safeLink(draft.href.trim()))) {
      setError(list === 'tools' ? 'Lengkapi judul, ringkasan, label tombol, dan tautan yang valid.' : 'Isi teks item dan periksa tautan.')
      return
    }
    const id = crypto.randomUUID()
    save([...items, { ...draft, id }])
    select(id)
    setNotice('Item ditambahkan ke pratinjau.')
  }

  function move(direction: number) {
    const next = [...items]
    const position = index + direction
    const item = next[index]
    next[index] = next[position]
    next[position] = item
    save(next)
  }

  function remove(id: string) {
    const next = writeSiteList(snapshot, list, items.filter(row => row.id !== id))
    if (roster) {
      next.photos = { ...next.photos }
      delete next.photos['people-' + id]
    }
    update(next)
    select(null)
    setNotice('Item dilepas dari daftar.')
  }

  return <div className='admin-list-panel'>
    <div className='admin-list-bar'>
      <button type='button' className='admin-text-button' onClick={item ? () => select(null) : onClose}>
        <ArrowLeft size={16} aria-hidden />{item ? 'Kembali ke daftar' : 'Kembali ke halaman'}
      </button>
      {item && <button type='button' className='admin-icon-button' aria-label='Tutup penyunting bagian' onClick={onClose}><X size={18} aria-hidden /></button>}
    </div>
    <div className='admin-list-heading'>
      {item && <p className='admin-muted'>{definition.label}</p>}
      <h2 ref={heading} tabIndex={-1}>{isNew ? 'Tambah item' : item ? 'Sunting item' : definition.label}</h2>
    </div>
    {notice && <p className='admin-muted' role='status'>{notice}</p>}
    {item ? <>
      <div ref={fields}>
        {definition.fields.map(field => <Field key={field} label={siteListFieldLabels[field]} value={item[field] ?? ''}
          multiline={['description', 'detail', 'note'].includes(field)} onChange={value => {
            if (isNew) setDraft(current => ({ ...current, [field]: value }))
            else save(items.map(row => row.id === item.id ? { ...row, [field]: value } : row))
          }} />)}
        {photoSlot && <ImageField compact label='Foto profil' value={snapshot.photos[photoSlot] ?? null} media={media}
          onChange={photo => update({ ...snapshot, photos: { ...snapshot.photos, [photoSlot]: photo } })} />}
      </div>
      {error && <p className='admin-danger' role='alert'>{error}</p>}
      {isNew ? <button className='admin-primary' type='button' disabled={full} onClick={add}>Tambahkan ke pratinjau</button> :
        <div className='admin-list-item-actions'>
          {items.length > 1 && <>
            <p className='admin-muted' role='status'>Posisi {index + 1} dari {items.length}</p>
            <div className='admin-actions'>
              <button type='button' disabled={index === 0} onClick={() => move(-1)}><ArrowUp size={16} aria-hidden />Naik</button>
              <button type='button' disabled={index === items.length - 1} onClick={() => move(1)}><ArrowDown size={16} aria-hidden />Turun</button>
            </div>
          </>}
          <button type='button' className='admin-text-button admin-danger' onClick={() => remove(item.id)}>Lepas dari daftar</button>
        </div>}
    </> : <>
      {full ? <p className='admin-muted'>Daftar mencapai batas {siteListLimit} item.</p> :
        <button type='button' className='admin-primary' onClick={() => select('new')}>Tambah item</button>}
      {items.length > 0 ? <ol className='admin-visual-list' role='list'>
        {items.map(row => <li key={row.id}>
          <button type='button' className='admin-list-row' onClick={() => select(row.id)}>
            <span>{row.title || 'Item tanpa judul'}</span><ChevronRight size={16} aria-hidden />
          </button>
        </li>)}
      </ol> : <p className='admin-muted'>Daftar ini masih kosong.</p>}
    </>}
  </div>
}
