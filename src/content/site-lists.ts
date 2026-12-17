import { publicationTypes, qualityCriteria, researchAreas, roadmaps, supportRoutes } from './blueprint.ts'
import { advisoryMandates, advisorySeats, districtNames, ecosystemPillars, executiveCards, executiveTeam, legacyServices } from './district.ts'
import { benefits, purpose, values } from './site.ts'
import type { CmsSnapshot } from './cms.ts'

export type SiteListItem = {
  id: string; title: string; description?: string; href?: string; action?: string
  role?: string; detail?: string; note?: string; status?: string
}
export type SiteListField = Exclude<keyof SiteListItem, 'id'>
export const siteListLimit = 50
export const siteListFieldLabels: Record<SiteListField, string> = {
  title: 'Judul atau teks item', description: 'Ringkasan', href: 'Alamat tautan', action: 'Label tombol',
  role: 'Peran', detail: 'Detail', note: 'Catatan', status: 'Status'
}
type ListDefinition = {
  label: string; page: string; paths: readonly string[]; group: string
  fields: readonly SiteListField[]; items: readonly SiteListItem[]
}

const text = ['title'] as const
const cards = ['title', 'description'] as const
const links = ['title', 'description', 'href'] as const
const rows = (items: readonly (string | { title: string; description?: string; path?: string })[]): SiteListItem[] =>
  items.map((item, index) => typeof item === 'string' ? { id: 'seed-' + index, title: item } :
    { id: 'seed-' + index, title: item.title, description: item.description, ...(item.path && { href: item.path }) })

export const roadmapLists = { media: 'roadmap-media', podcast: 'roadmap-podcast', reporting: 'roadmap-reporting', general: 'roadmap-general' } as const
export const supportLists = { '/support/funding': 'support-funding', '/support/partnership': 'support-partnership', '/support/resources': 'support-resources' } as const

export const siteLists = {
  tools: { label: 'Kartu alat', page: 'Alat', paths: ['/', '/tools'], group: 'Tools', fields: [...links, 'action'], items: [] },
  quality: { label: 'Kriteria editorial', page: 'Alat', paths: ['/', '/tools', '/tools/quality-check'], group: 'Quality Check', fields: cards, items: rows(qualityCriteria) },
  audience: { label: 'Teks berjalan', page: 'Beranda', paths: ['/'], group: 'Home', fields: text, items: rows(['Creators ', ' Journalists ', ' Media ', ' Ideas into impact ', ' Better information ', ' The district is for you']) },
  spaces: { label: 'Ruang ekosistem', page: 'Beranda', paths: ['/'], group: 'About', fields: text, items: rows(districtNames) },
  pillars: { label: 'Pilar ekosistem', page: 'Ekosistem', paths: ['/', '/ecosystem'], group: 'Ekosistem', fields: links, items: rows(ecosystemPillars) },
  legacy: { label: 'Layanan LEGACY', page: 'LEGACY', paths: ['/', '/legacy'], group: 'LEGACY', fields: cards, items: rows(legacyServices) },
  purpose: { label: 'Tujuan Distrik Berisik', page: 'Tentang DB', paths: ['/about'], group: 'About', fields: cards, items: rows(purpose) },
  values: { label: 'Nilai manifesto', page: 'Tentang DB', paths: ['/about/manifesto'], group: 'Manifesto', fields: cards, items: rows(values) },
  'alliance-benefits': { label: 'Manfaat keanggotaan', page: 'Alliance', paths: ['/alliance'], group: 'Alliance', fields: cards, items: rows(benefits) },
  'alliance-steps': { label: 'Langkah keanggotaan', page: 'Alliance', paths: ['/alliance'], group: 'Alliance', fields: text, items: rows([
    'Kenali jalur kreator, jurnalis, atau organisasi media.', 'Hubungi tim untuk mengetahui cara mengajukan aplikasi.', 'Setiap aplikasi ditinjau sebelum keanggotaan diberikan.'
  ]) },
  'alliance-services': { label: 'Layanan Alliance', page: 'Alliance', paths: ['/', '/alliance'], group: 'Alliance', fields: text, items: rows([
    'Creator relations & peer network', 'Editorial guidance & learning spaces', 'Knowledge and collaboration opportunities', 'A shared culture of public responsibility'
  ]) },
  pledge: { label: 'Butir komitmen informasi', page: 'Alat', paths: ['/tools'], group: 'Tools', fields: text, items: rows(['Question before concluding.', 'Verify before publishing.', 'Correct when wrong.']) },
  'roadmap-media': { label: 'Langkah roadmap Media', page: 'Alat', paths: ['/tools/find-your-path'], group: 'Find Your Path', fields: text, items: rows(roadmaps.media.steps) },
  'roadmap-podcast': { label: 'Langkah roadmap Podcast', page: 'Alat', paths: ['/tools/find-your-path'], group: 'Find Your Path', fields: text, items: rows(roadmaps.podcast.steps) },
  'roadmap-reporting': { label: 'Langkah roadmap peliputan', page: 'Alat', paths: ['/tools/find-your-path'], group: 'Find Your Path', fields: text, items: rows(roadmaps.reporting.steps) },
  'roadmap-general': { label: 'Langkah roadmap umum', page: 'Alat', paths: ['/tools/find-your-path'], group: 'Find Your Path', fields: text, items: rows(roadmaps.general.steps) },
  'research-areas': { label: 'Fokus riset', page: 'Riset', paths: ['/', '/research', '/research/beyond-attention'], group: 'Research', fields: cards, items: rows(researchAreas) },
  'publication-types': { label: 'Jenis publikasi', page: 'Riset', paths: ['/research/beyond-attention'], group: 'Research', fields: text, items: rows(publicationTypes) },
  'support-funding': { label: 'Persiapan pendanaan', page: 'Dukungan', paths: ['/support/funding'], group: 'Support Us', fields: text, items: rows(supportRoutes[0].details) },
  'support-partnership': { label: 'Persiapan kemitraan', page: 'Dukungan', paths: ['/support/partnership'], group: 'Support Us', fields: text, items: rows(supportRoutes[1].details) },
  'support-resources': { label: 'Persiapan dukungan sumber daya', page: 'Dukungan', paths: ['/support/resources'], group: 'Support Us', fields: text, items: rows(supportRoutes[2].details) },
  executive: { label: 'Executive Team', page: 'Our People', paths: ['/', '/people'], group: 'Our People', fields: [...cards, 'role', 'detail', 'note', 'status'], items: executiveTeam.map((item, index) => ({
    id: 'executive-' + index, title: item.title, description: item.description, role: executiveCards[index].label,
    detail: executiveCards[index].body, note: executiveCards[index].note, status: executiveCards[index].status
  })) },
  advisory: { label: 'Advisory Council', page: 'Our People', paths: ['/', '/people'], group: 'Our People', fields: [...cards, 'detail'], items: advisorySeats.map((item, index) => ({
    id: 'advisor-' + index, title: item.title, description: item.description, detail: advisoryMandates[index]
  })) }
} satisfies Record<string, ListDefinition>

export type SiteListKey = keyof typeof siteLists

export function isSiteListKey(key: string): key is SiteListKey {
  return Object.hasOwn(siteLists, key)
}

export function getSiteList(snapshot: CmsSnapshot, key: SiteListKey): readonly SiteListItem[] {
  const stored = snapshot.lists?.[key]
  const definition: ListDefinition = siteLists[key]
  const copy = snapshot.copy[definition.group]
  if (stored || !copy) return stored ?? definition.items
  return definition.items.map(item => {
    const result = { ...item }
    for (const field of definition.fields) {
      const original = item[field]
      if (original !== undefined && copy[original] !== undefined) result[field] = copy[original]
    }
    return result
  })
}

export function writeSiteList(snapshot: CmsSnapshot, key: SiteListKey, items: SiteListItem[]): CmsSnapshot {
  return { ...snapshot, lists: { ...snapshot.lists, [key]: items } }
}

export function qualityChecks(snapshot: CmsSnapshot, saved: unknown): Set<string> {
  if (!Array.isArray(saved)) return new Set()
  return new Set(getSiteList(snapshot, 'quality').filter(item => saved.includes(item.id) ||
    siteLists.quality.items.some(original => original.id === item.id && saved.includes(original.title))).map(item => item.id))
}
