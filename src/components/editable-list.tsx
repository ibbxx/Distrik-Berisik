import { useContext, type ReactNode } from 'react'
import { useCms } from '@/content/cms-context'
import type { Collection } from '@/content/cms'
import { collections } from '@/content/cms'
import { getSiteList, siteLists, type SiteListField, type SiteListItem, type SiteListKey } from '@/content/site-lists'
import { VisualEditing } from '@/content/visual-editing'

export function useSiteList(list: SiteListKey) {
  return getSiteList(useCms().snapshot, list)
}

export function ListText({ list, item, field = 'title' }: { list: SiteListKey; item: SiteListItem; field?: SiteListField }) {
  const editing = useContext(VisualEditing)
  const text = item[field]
  return editing ? <span data-edit-field={JSON.stringify({ kind: 'list-item', list, id: item.id, field })}>{text || 'Teks kosong'}</span> : <>{text}</>
}

export function ListControls({ list }: { list: SiteListKey }) {
  if (!useContext(VisualEditing)) return null
  const { label } = siteLists[list]
  return <div className='visual-list-controls'>
    <button type='button' className='visual-edit-options' data-add-list={list}>Tambah · {label}</button>
    <button type='button' className='visual-edit-options' data-manage-list={list}>Kelola · {label}</button>
  </div>
}

export function TextList({ list, className, ordered = false }: { list: SiteListKey; className?: string; ordered?: boolean }) {
  const items = useSiteList(list)
  const Tag = ordered ? 'ol' : 'ul'
  return <>
    {items.length > 0 && <Tag className={className}>{items.map(item => <li key={item.id}><ListText list={list} item={item} /></li>)}</Tag>}
    <ListControls list={list} />
  </>
}

export function CollectionControl({ collection, entryId, children }: { collection: Collection; entryId?: string; children?: ReactNode }) {
  if (!useContext(VisualEditing)) return null
  return <button type='button' className='visual-edit-options' data-manage-collection={collection} data-manage-entry={entryId}>{children ?? 'Kelola daftar · ' + collections[collection]}</button>
}
