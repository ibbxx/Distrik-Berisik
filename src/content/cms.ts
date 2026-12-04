import type { CmsEntry, CmsSnapshot, MediaPlacement } from './cms-schema.ts'
export type { CmsEntry, CmsSnapshot, MediaPlacement, MediaAsset, CmsBlock } from './cms-schema.ts'
import { creators, normalizePath, overview, pageMetadata, programs, sitePages } from './site.ts'
import { proposedProjects, rubrics } from './blueprint.ts'
import { photoSlots } from './editorial.ts'

export const collections = {
  articles: 'Artikel Insights', rubrics: 'Rubrik', authors: 'Penulis', programs: 'Program',
  publications: 'Publikasi riset', projects: 'Proyek riset', creators: 'Profil kreator',
  opportunities: 'Peluang', resources: 'Materi panduan'
} as const

export type Collection = keyof typeof collections
export const collectionKeys = Object.keys(collections) as Collection[]
export const photoVariantLimitKb = 400
export const mediaSlots = { 'hero-portrait': { ratio: '≈ 1:1', placeholder: 'Foto utama Elias' }, ...photoSlots }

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
  articles: '/insights/', publications: '/research/publikasi/', programs: '/programs/', creators: '/creator-network/'
} as const
type RoutedCollection = keyof typeof entryBases
export const routedCollections = Object.keys(entryBases) as RoutedCollection[]

function legacyId(collection: Collection, key: string) {
  return collection + ':' + key
}
const asSlug = (key: string) => key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const seedCms: CmsSnapshot = {
  schemaVersion: 1, copy: {}, photos: {}, seo: {},
  navigation: overview.map(item => ({ path: item.path, label: item.title })),
  footer: sitePages.map(item => ({ path: item.path, label: item.title })),
  contact: { email: '', partnershipEmail: '', registrationUrl: '', sessionRequestUrl: '', social: [] },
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

export function visibleEntries(snapshot: CmsSnapshot, collection: Collection) {
  return snapshot.collections[collection].filter(item => !item.archived)
}

const fixedRoutes = pageMetadata.filter(page => !routedCollections.some(key => page.path.startsWith(entryBases[key])))

export function resolveCmsRoute(snapshot: CmsSnapshot, pathname: string) {
  const path = normalizePath(pathname)
  const fixed = fixedRoutes.find(page => page.path === path)
  if (fixed) return { ...fixed, seo: snapshot.seo[path] ?? emptySeo, language: 'id' as const }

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

export function cmsPublicPaths(snapshot: CmsSnapshot) {
  return [
    ...fixedRoutes.map(page => page.path).filter(path => normalizePath(path) === path),
    ...routedCollections.flatMap(key => visibleEntries(snapshot, key).map(item => entryBases[key] + item.slug))
  ]
}

export function cmsMedia(snapshot: CmsSnapshot) {
  const images = [...Object.values(snapshot.photos), ...Object.values(snapshot.seo).map(value => value.image)]
  for (const key of collectionKeys) {
    for (const entry of visibleEntries(snapshot, key)) {
      images.push(entry.image, entry.seo.image)
      for (const item of entry.blocks) if (item.type === 'photo') images.push(item.image)
    }
  }
  return images.filter((item): item is MediaPlacement => item !== null)
}

export function cmsText(snapshot: CmsSnapshot, group: string, initial: string) {
  return snapshot.copy[group]?.[initial] ?? initial
}
