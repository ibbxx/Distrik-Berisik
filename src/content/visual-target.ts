import type { CmsSnapshot, Collection, MediaPlacement } from './cms.ts'
import { cmsText } from './cms.ts'
import { getSiteList, writeSiteList, type SiteListField, type SiteListKey } from './site-lists.ts'
export type VisualTarget = { kind: 'block'; collection: Collection; id: string; index: number; item?: number } | { kind: 'copy'; group: string; initial: string } | { kind: 'photo'; slot: string } | { kind: 'entry'; collection: Collection; id: string; field: 'title' | 'description' | 'image' | 'bookCover' } | { kind: 'list-item'; list: SiteListKey; id: string; field: SiteListField }
export function readTarget(snapshot: CmsSnapshot, target: VisualTarget): string | MediaPlacement | null {
  if (target.kind === 'copy') return cmsText(snapshot, target.group, target.initial)
  if (target.kind === 'photo') return snapshot.photos[target.slot] ?? null
  if (target.kind === 'list-item') return getSiteList(snapshot, target.list).find(item => item.id === target.id)?.[target.field] ?? ''
  const entry = snapshot.collections[target.collection].find(entry => entry.id === target.id)
  if (target.kind === 'block') { const block = entry?.blocks[target.index]; return block && ('text' in block ? block.text : block.type === 'photo' ? block.image : block.type === 'list' ? block.items[target.item ?? 0] ?? '' : '') || '' }
  return target.field === 'bookCover' ? entry?.program?.bookCover ?? null : entry?.[target.field] ?? null
}
export function writeTarget(snapshot: CmsSnapshot, target: VisualTarget, value: string | MediaPlacement | null): CmsSnapshot {
  if (target.kind === 'copy') return typeof value === 'string' ? { ...snapshot, copy: { ...snapshot.copy, [target.group]: { ...snapshot.copy[target.group], [target.initial]: value } } } : snapshot
  if (target.kind === 'photo') return typeof value !== 'string' ? { ...snapshot, photos: { ...snapshot.photos, [target.slot]: value } } : snapshot
  if (target.kind === 'list-item') return typeof value === 'string' ? writeSiteList(snapshot, target.list,
    getSiteList(snapshot, target.list).map(item => item.id === target.id ? { ...item, [target.field]: value } : item)) : snapshot
  return { ...snapshot, collections: { ...snapshot.collections, [target.collection]: snapshot.collections[target.collection].map(entry => {
    if (entry.id !== target.id) return entry
    if (target.kind === 'block' && value === null && entry.blocks[target.index]?.type === 'photo') return { ...entry, blocks: entry.blocks.filter((_, index) => index !== target.index) }
    if (target.kind === 'block') return { ...entry, blocks: entry.blocks.map((block, index) => index !== target.index ? block : 'text' in block && typeof value === 'string' ? { ...block, text: value } : block.type === 'photo' && value && typeof value !== 'string' ? { ...block, image: value } : block.type === 'list' && typeof value === 'string' ? { ...block, items: block.items.map((item, index) => index === (target.item ?? 0) ? value : item) } : block) }
    if (target.field === 'bookCover') return entry.program && typeof value !== 'string' ? { ...entry, program: { ...entry.program, bookCover: value } } : entry
    if (target.field === 'image') return typeof value !== 'string' ? { ...entry, image: value } : entry
    return typeof value === 'string' ? { ...entry, [target.field]: value } : entry
  }) } }
}
