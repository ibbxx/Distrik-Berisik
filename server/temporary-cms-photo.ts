import { adminPages } from '../src/content/admin-pages.ts'
import { collectionKeys, visibleEntries, type CmsSnapshot, type MediaPlacement } from '../src/content/cms.ts'
import { getSiteList } from '../src/content/site-lists.ts'

export function replaceContentPhotos(snapshot: CmsSnapshot, image: MediaPlacement) {
  const draft = structuredClone(snapshot)
  const slots = new Set(adminPages.flatMap(page => page.media ?? []).filter(slot => !slot.startsWith('people-') || slot.startsWith('people-founding-')))
  for (const group of ['executive', 'advisory'] as const) {
    for (const member of getSiteList(draft, group)) slots.add('people-' + member.id)
  }

  let replacements = 0
  const place = (previous?: MediaPlacement | null) => {
    if (previous?.assetId === image.assetId) return previous
    replacements++
    return { ...image }
  }

  for (const slot of slots) draft.photos[slot] = place(draft.photos[slot])
  for (const seo of Object.values(draft.seo)) {
    if (seo.image) seo.image = place(seo.image)
  }
  for (const key of collectionKeys) {
    for (const entry of visibleEntries(draft, key)) {
      if (key === 'creators' && !entry.creator?.consent) continue
      if (entry.image || ['articles', 'creators', 'programs', 'projects', 'publications', 'rubrics'].includes(key)) entry.image = place(entry.image)
      if (entry.program && key === 'programs') entry.program.bookCover = place(entry.program.bookCover)
      if (entry.seo.image) entry.seo.image = place(entry.seo.image)
      for (const block of entry.blocks) {
        if (block.type === 'photo') block.image = place(block.image)
      }
    }
  }
  return { draft, replacements }
}
