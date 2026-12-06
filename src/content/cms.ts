import type { CmsEntry, CmsSnapshot, MediaPlacement } from './cms-schema.ts'
export type { CmsEntry, CmsSnapshot, MediaPlacement, MediaAsset, CmsBlock } from './cms-schema.ts'
import { creators, normalizePath, overview, pageMetadata, programs, sitePages } from './site.ts'
import { proposedProjects, rubrics } from './blueprint.ts'
import { photoSlots } from './editorial.ts'
import { districtHomeDestination, districtFooter, districtNavigation } from './district.ts'

export const collections = {
  articles: 'Artikel Insights', rubrics: 'Rubrik', authors: 'Penulis', programs: 'Program',
  publications: 'Publikasi riset', projects: 'Proyek riset', creators: 'Profil kreator',
  opportunities: 'Peluang', resources: 'Materi panduan'
} as const

export type Collection = keyof typeof collections
export const collectionKeys = Object.keys(collections) as Collection[]
export const photoVariantLimitKb = 400
export const mediaSlots = {
  'hero-portrait': { ratio: 'square', placeholder: 'Grafis hero beranda' },
  ...photoSlots,
  favicon: { ratio: 'square', placeholder: 'Ikon tab browser' },
  'admin-login-logo': { ratio: 'square', placeholder: 'Logo layar masuk admin' },
}

export function mediaUrl(assetId: string, width: 480 | 960 | 1600 = 960) {
  return '/media/' + assetId + '/' + width + '.webp'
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
  const defaults = seedCms.contact
  const defaultSocials = defaults.social.filter(item => !contact.social.some(link =>
    link.path.replace(/\/$/, '') === item.path.replace(/\/$/, '')
  ))
  return { ...contact, email: contact.email || defaults.email, social: [...contact.social, ...defaultSocials] }
}

const oldNavigation = overview.map(item => ({ path: item.path, label: item.title }))
const oldFooter = sitePages.map(item => ({ path: item.path, label: item.title }))

export function publicMenus(snapshot: CmsSnapshot) {
  function menu(configured: CmsSnapshot['navigation'], legacy: typeof oldNavigation, defaults: typeof districtNavigation) {
    const unchanged = configured.length === legacy.length && configured.every((link, index) =>
      link.path === legacy[index].path && link.label === legacy[index].label)
    return (unchanged ? defaults : configured).map(link => {
      const hash = link.path.startsWith('/#') ? link.path.slice(1) : link.path
      if (hash.startsWith('#')) return { ...link, path: districtHomeDestination(hash) ?? '/' + hash }
      const path = link.path.startsWith('/') ? normalizePath(link.path) : link.path
      return { ...link, path }
    }).filter(link => !retiredCmsDestination(snapshot, link.path.split(/[?#]/, 1)[0]))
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

const fixedRoutes = pageMetadata.filter(page => !routedCollections.some(key => page.path.startsWith(entryBases[key])))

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
  if (resolveCmsRoute(snapshot, path)) return undefined
  if (path === '/programs/m-score') return '/programs'
  if (creators.some(profile => path === '/creator-network/' + profile.slug)) return '/creator-network'
}

export function cmsPublicPaths(snapshot: CmsSnapshot) {
  return [
    ...fixedRoutes.map(page => page.path).filter(path => normalizePath(path) === path),
    ...routedCollections.flatMap(key => visibleEntries(snapshot, key).map(item => entryBases[key] + item.slug))
  ]
}

export function cmsMedia(snapshot: CmsSnapshot) {
  const images = [...Object.values(snapshot.photos), ...Object.values(snapshot.seo).map(value => value.image)]
  for (const key of collectionKeys) {
    for (const entry of snapshot.collections[key].filter(item => !item.archived)) {
      images.push(entry.image, entry.seo.image, entry.program?.bookCover ?? null)
      for (const item of entry.blocks) if (item.type === 'photo') images.push(item.image)
    }
  }
  return images.filter((item): item is MediaPlacement => item !== null)
}

export function cmsText(snapshot: CmsSnapshot, group: string, initial: string) {
  return snapshot.copy[group]?.[initial] ?? initial
}
