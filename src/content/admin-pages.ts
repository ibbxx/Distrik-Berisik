import { cmsEntryRoutes, cmsPublicPaths, peopleMediaSlots, routedCollections } from './cms.ts'
import type { CmsSnapshot, Collection } from './cms.ts'

export const adminPages: { label: string; path?: string; groups: string[]; media?: string[]; collections?: Collection[] }[] = [
  { label: 'Beranda', path: '/', groups: ['Hero Elias', 'Home'], media: ['hero-portrait', 'home-story'] },
  { label: 'Tentang DB', path: '/about', groups: ['About', 'Manifesto', 'Find Your Voice'], media: ['about-archive'] },
  { label: 'Alliance', path: '/alliance', groups: ['Alliance', 'Segmen Alliance', 'Discovery Sessions', 'Join Us', 'Formulir Alliance'], media: ['alliance-fieldwork'] },
  { label: 'Program', path: '/programs', groups: ['Programs', 'Detail Program'], media: ['programs-documentation'], collections: ['programs'] },
  { label: 'Alat', path: '/tools', groups: ['Tools', 'Find Your Path', 'Creator DNA', 'Quality Check', 'Information Diet'], collections: ['resources'] },
  { label: 'Newstrict', path: '/newstrict', groups: ['Insights', 'Koleksi editorial'], media: ['insights-editorial'], collections: ['articles', 'rubrics', 'authors', 'opportunities'] },
  { label: 'Riset', path: '/research', groups: ['Research'], media: ['research-fieldwork'], collections: ['publications', 'projects'] },
  { label: 'Jejaring Kreator', path: '/creator-network', groups: ['Direktori Kreator', 'Profil Kreator'], collections: ['creators'] },
  { label: 'Dukungan', path: '/support', groups: ['Support Us', 'Formulir Alliance'] },
  { label: 'Kontak', path: '/contact', groups: ['Contact'] },
  { label: 'Ekosistem', path: '/ecosystem', groups: ['Ekosistem'] },
  { label: 'LEGACY', path: '/legacy', groups: ['LEGACY', 'Formulir Alliance'] },
  { label: 'Our People', path: '/people', groups: ['Our People'], media: Object.keys(peopleMediaSlots) },
  { label: '100 Voices', path: '/100-voices', groups: ['100 Voices', 'Our People'] },
  { label: 'Teks bersama', groups: ['Navigasi', 'Footer', 'Umum'] },
]

const subpages = [
  { parent: '/about', path: '/about/manifesto', label: 'Manifesto', groups: ['Manifesto'] },
  { parent: '/about', path: '/find-your-voice', label: 'Find Your Voice', groups: ['Find Your Voice'] },
  { parent: '/alliance', path: '/alliance/creators', label: 'Alliance untuk kreator', groups: ['Segmen Alliance'] },
  { parent: '/alliance', path: '/alliance/journalists', label: 'Alliance untuk jurnalis', groups: ['Segmen Alliance'] },
  { parent: '/alliance', path: '/alliance/media', label: 'Alliance untuk media', groups: ['Segmen Alliance'] },
  { parent: '/alliance', path: '/alliance/apply', label: 'Keanggotaan Alliance', groups: ['Join Us', 'Formulir Alliance'] },
  { parent: '/alliance', path: '/alliance/discovery-session', label: 'Discovery Sessions', groups: ['Discovery Sessions', 'Formulir Alliance'] },
  { parent: '/tools', path: '/tools/find-your-path', label: 'Find Your Path', groups: ['Find Your Path'] },
  { parent: '/tools', path: '/tools/creator-dna', label: 'Creator DNA', groups: ['Creator DNA'] },
  { parent: '/tools', path: '/tools/quality-check', label: 'Quality Check', groups: ['Quality Check'] },
  { parent: '/tools', path: '/tools/information-diet', label: 'Information Diet', groups: ['Information Diet'] },
  { parent: '/research', path: '/research/beyond-attention', label: 'Beyond Attention', groups: ['Research'] },
  { parent: '/support', path: '/support/funding', label: 'Pendanaan', groups: ['Support Us', 'Formulir Alliance'] },
  { parent: '/support', path: '/support/partnership', label: 'Kemitraan', groups: ['Support Us', 'Formulir Alliance'] },
  { parent: '/support', path: '/support/resources', label: 'Sumber daya', groups: ['Support Us', 'Formulir Alliance'] },
]

export function pageDestinations(snapshot: CmsSnapshot, page: typeof adminPages[number], publishedSnapshot = false) {
  if (!page.path) return []
  return [
    { path: page.path, label: page.label, groups: page.groups },
    ...subpages.filter(item => item.parent === page.path),
    ...routedCollections.filter(collection => page.collections?.includes(collection)).flatMap(collection =>
      cmsEntryRoutes(snapshot, collection).filter(({ entry }) => collection !== 'creators' || publishedSnapshot || entry.creator?.consent).map(({ path, entry }) => ({
        path, label: entry.title || entry.slug, groups: page.groups,
        collection, entryId: entry.id
      }))
    ),
  ]
}

export function publicPageDirectory(snapshot: CmsSnapshot, preview: boolean) {
  const publishedPaths = new Set(cmsPublicPaths(snapshot))
  return adminPages.flatMap(page => {
    // The server has already filtered consent and stripped the flag from public snapshots.
    const [main, ...children] = pageDestinations(snapshot, page, !preview)
    return main && publishedPaths.has(main.path)
      ? [{ main, children: children.filter(route => publishedPaths.has(route.path)) }]
      : []
  })
}

export function adminPageForPath(snapshot: CmsSnapshot, pathname: string) {
  return adminPages.find(page => pageDestinations(snapshot, page).some(route => route.path === pathname))
}
