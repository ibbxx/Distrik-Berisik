import type { CmsEntry, CmsSnapshot, MediaPlacement } from './cms-schema.ts'
export type { CmsEntry, CmsSnapshot, MediaPlacement, MediaAsset, CmsBlock } from './cms-schema.ts'
import { creators, normalizePath, overview, pageMetadata, programs, sitePages } from './site.ts'
import { proposedProjects, rubrics } from './blueprint.ts'
import { photoSlots } from './editorial.ts'
import { defaultCopy } from './copy-defaults.ts'
import { foundingSeats, executiveTeam, advisorySeats, districtHomeDestination, districtFooter, districtNavigation } from './district.ts'

export const collections = {
  articles: 'Artikel Insights', rubrics: 'Rubrik', authors: 'Penulis', programs: 'Program',
  publications: 'Publikasi riset', projects: 'Proyek riset', creators: 'Profil kreator',
  opportunities: 'Peluang', resources: 'Materi panduan'
} as const

export type Collection = keyof typeof collections
export const collectionKeys = Object.keys(collections) as Collection[]
export const photoWidths = [480, 960, 1600] as const
export const homePhotoSizes = '(max-width: 400px) calc(100vw - 40px), (max-width: 800px) min(90vw, 560px), min(37vw, 520px)'
export const peopleMediaSlots = Object.fromEntries([
  ...executiveTeam.map((item, index) => ['people-executive-' + index, { ratio: 'portrait', placeholder: item.title }]),
  ...advisorySeats.map((item, index) => ['people-advisor-' + index, { ratio: 'portrait', placeholder: 'Penasihat ' + (index + 1) }]),
  ...foundingSeats.map(seat => ['people-founding-' + seat.code, { ratio: 'portrait', placeholder: seat.code }]),
] as [string, { ratio: string; placeholder: string }][])
export const mediaSlots = {
  ...peopleMediaSlots,
  'hero-portrait': { ratio: 'square', placeholder: 'Grafis hero beranda' },
  ...photoSlots,
  favicon: { ratio: 'square', placeholder: 'Ikon tab browser' },
  'admin-login-logo': { ratio: 'square', placeholder: 'Logo layar masuk admin' },
}

export const slotLabels: Record<string, string> = {
  'hero-portrait': 'Grafis hero beranda', 'home-story': 'Dokumentasi beranda', 'about-archive': 'Arsip About',
  'alliance-fieldwork': 'Kegiatan Alliance', 'programs-documentation': 'Dokumentasi program',
  'research-fieldwork': 'Dokumentasi Beyond Attention', 'insights-editorial': 'Foto Newstrict', favicon: 'Favicon (ikon tab)', 'admin-login-logo': 'Logo layar masuk admin'
}

export function mediaUrl(assetId: string, width: 480 | 960 | 1600 = 960) {
  return '/media/' + assetId + '/' + width + '.webp'
}

export function photoSrcSet(placement: MediaPlacement) {
  const candidates = new Map<number, string>()
  for (const [index, size] of photoWidths.entries()) {
    const width = placement.variantWidths?.[index] ?? size
    if (!candidates.has(width)) candidates.set(width, mediaUrl(placement.assetId, size))
  }
  return [...candidates].sort(([a], [b]) => a - b).map(([width, url]) => url + ' ' + width + 'w').join(', ')
}

export const emptySeo = { title: '', description: '', image: null }
export function newEntry(id: string, initialSlug = ''): CmsEntry {
  return {
    id, slug: initialSlug, title: '', description: '', archived: false, seo: { ...emptySeo }, image: null,
    blocks: [], date: '', language: 'id', link: '', author: '', rubric: '', related: [], sources: [],
    disclosure: '', corrections: [], sample: ''
  }
}

export const entryBases = {
  articles: '/newstrict/', publications: '/research/publikasi/', programs: '/programs/', creators: '/creator-network/'
} as const
type RoutedCollection = keyof typeof entryBases
export const routedCollections = Object.keys(entryBases) as RoutedCollection[]

function legacyId(collection: Collection, key: string) {
  return collection + ':' + key
}
const asSlug = (key: string) => key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const seedCms: CmsSnapshot = {
  schemaVersion: 1, copy: {}, photos: {}, seo: {},
  navigation: districtNavigation,
  footer: districtFooter,
  contact: {
    email: 'berisikberdampak@gmail.com', partnershipEmail: '', registrationUrl: '', sessionRequestUrl: '',
    social: [{ path: 'https://www.instagram.com/distrik_berisik/', label: 'Instagram' }]
  },
  collections: {
    articles: [], publications: [], authors: [], opportunities: [], resources: [],
    programs: programs.map(program => ({
      ...newEntry(legacyId('programs', program.slug), program.slug), title: program.title, description: program.summary,
      link: program.applicationUrl ?? '',
      program: {
        short: program.short, background: program.background ?? '', objectives: program.objectives ?? '',
        outcomes: program.outcomes ?? '', participants: program.participants ?? '', duration: program.duration ?? '',
        activities: [...program.activities], inDevelopment: Boolean(program.inDevelopment), proposed: Boolean(program.proposed)
      }
    })),
    creators: creators.map(profile => ({
      ...newEntry(legacyId('creators', profile.slug), profile.slug), title: profile.name ?? '', description: profile.bio ?? '',
      creator: { role: profile.role, location: profile.location ?? '', field: profile.field ?? '', consent: false, placeholder: true }
    })),
    rubrics: rubrics.map(item => ({
      ...newEntry(legacyId('rubrics', asSlug(item.title)), asSlug(item.title)), title: item.title, description: item.description, sample: item.sample
    })),
    projects: proposedProjects.map(title => ({
      ...newEntry(legacyId('projects', asSlug(title)), asSlug(title)), title
    }))
  }
}

export function publicContact(contact: CmsSnapshot['contact']): CmsSnapshot['contact'] {
  return { ...contact, email: contact.email || seedCms.contact.email }
}

const oldNavigation = overview.map(item => ({ path: item.path, label: item.title }))
const oldFooter = sitePages.map(item => ({ path: item.path, label: item.title }))

export function publicMenus(snapshot: CmsSnapshot) {
  function menu(configured: CmsSnapshot['navigation'], legacy: typeof oldNavigation, defaults: typeof districtNavigation) {
    const unchanged = configured.length === legacy.length && configured.every((link, index) =>
      link.path === legacy[index].path && link.label === legacy[index].label)
    return (unchanged ? defaults : configured).flatMap(link => {
      if (!link.path.startsWith('/') && !link.path.startsWith('#')) return [link]
      if (retiredCmsDestination(snapshot, link.path.split(/[?#]/, 1)[0])) return []
      const path = resolveCmsHref(snapshot, link.path.startsWith('#') ? '/' + link.path : link.path)
      return path ? [{ ...link, path }] : []
    })
  }

  return {
    navigation: menu(snapshot.navigation, oldNavigation, districtNavigation),
    footer: menu(snapshot.footer, oldFooter, districtFooter),
  }
}

export function visibleEntries(snapshot: CmsSnapshot, collection: Collection) {
  return snapshot.collections[collection].filter(item => !item.archived &&
    (collection !== 'creators' || Boolean(item.title && item.creator && !item.creator.placeholder)) &&
    (collection !== 'programs' || !item.program?.inDevelopment) &&
    (collection !== 'projects' || Boolean(item.description || item.link)))
}

// Keep the last published copy online while an editor prepares an update.
export function releaseContent(draft: CmsSnapshot, published: CmsSnapshot): CmsSnapshot {
  const collections = { ...draft.collections }
  for (const key of ['articles', 'publications'] as const) {
    const previous = new Map(visibleEntries(published, key).map(item => [item.id, item]))
    collections[key] = draft.collections[key].flatMap(item => {
      if (item.archived || !item.editorialState || item.editorialState === 'ready') return [item]
      const live = previous.get(item.id)
      return live ? [live] : []
    })
  }
  return { ...draft, collections }
}

const fixedRoutes = pageMetadata.filter(page => normalizePath(page.path) === page.path &&
  !routedCollections.some(key => page.path.startsWith(entryBases[key])))

export function cmsEntryRoutes(snapshot: CmsSnapshot, collection: RoutedCollection) {
  return visibleEntries(snapshot, collection).map(entry => ({ path: entryBases[collection] + entry.slug, entry }))
}

export function resolveCmsRoute(snapshot: CmsSnapshot, pathname: string) {
  const path = normalizePath(pathname)
  const fixed = fixedRoutes.find(page => page.path === path)
  if (fixed) return { ...fixed, seo: snapshot.seo[path] ?? (path === '/newstrict' ? snapshot.seo['/insights'] : undefined) ?? emptySeo, language: 'id' as const }

  for (const collection of routedCollections) {
    const entry = visibleEntries(snapshot, collection).find(item => entryBases[collection] + item.slug === path)
    if (entry) {
      const seed = pageMetadata.find(page => page.path === path)
      return {
        path, title: entry.title || seed?.title || entry.slug, description: entry.description || seed?.description || '',
        seo: entry.seo, language: entry.language
      }
    }
  }
}

export function retiredCmsDestination(snapshot: CmsSnapshot, path: string) {
  path = normalizePath(path)
  if (resolveCmsRoute(snapshot, path)) return undefined
  if (path === '/programs/m-score') return '/programs'
  if (creators.some(profile => path === '/creator-network/' + profile.slug)) return '/creator-network'
  for (const collection of routedCollections) {
    const base = entryBases[collection]
    if (snapshot.collections[collection].some(entry => base + entry.slug === path &&
      (entry.archived || collection === 'programs' && entry.program?.inDevelopment) &&
      (collection !== 'creators' || entry.creator?.consent))) {
      return collection === 'publications' ? '/research' : base.slice(0, -1)
    }
  }
}

export function resolveCmsHref(snapshot: CmsSnapshot, href: string, from = '/') {
  const origin = 'https://site.invalid'
  let url: URL
  try { url = new URL(href, new URL(from, origin)) } catch { return undefined }
  if (url.origin !== origin) return undefined
  const legacy = !href.startsWith('#') && url.pathname === '/' && districtHomeDestination(url.hash)
  const destination = legacy ? new URL(legacy, origin) : url
  const route = resolveCmsRoute(snapshot, destination.pathname)
  if (route) return route.path + url.search + destination.hash
  const parent = retiredCmsDestination(snapshot, destination.pathname)
  if (parent) return parent + url.search
}

export function cmsPublicPaths(snapshot: CmsSnapshot) {
  return [
    ...fixedRoutes.map(page => page.path),
    ...routedCollections.flatMap(key => cmsEntryRoutes(snapshot, key).map(({ path }) => path))
  ]
}

export function cmsMediaLocations(snapshot: CmsSnapshot, includeArchived = false) {
  const images: { label: string; image: MediaPlacement }[] = []
  function add(label: string, image?: MediaPlacement | null) {
    if (image) images.push({ label, image })
  }
  for (const [slot, image] of Object.entries(snapshot.photos)) add(slotLabels[slot] ?? slot, image)
  for (const [path, seo] of Object.entries(snapshot.seo)) add('Foto SEO halaman ' + path, seo.image)
  for (const key of collectionKeys) {
    for (const entry of snapshot.collections[key]) {
      if (entry.archived && !includeArchived) continue
      const name = entry.title || entry.slug
      add('Foto utama ' + name, entry.image)
      add('Foto SEO ' + name, entry.seo.image)
      add('Sampul buku ' + name, entry.program?.bookCover)
      entry.blocks.forEach((block, index) => {
        if (block.type === 'photo') add('Blok isi ' + (index + 1) + ' di ' + name, block.image)
      })
    }
  }
  return images
}

export function cmsMedia(snapshot: CmsSnapshot, includeArchived = false) {
  return cmsMediaLocations(snapshot, includeArchived).map(({ image }) => image)
}

export function cmsText(snapshot: CmsSnapshot, group: string, initial: string) {
  return snapshot.copy[group]?.[initial] ?? defaultCopy(initial)
}
