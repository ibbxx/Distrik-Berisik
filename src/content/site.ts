import {
  allianceTitle, findPath, heroDescription, insightsTitle, joinPath, manifestoTitle, programsTitle,
  researchQuestion, segments, sessionPath, supportRoutes, supportTitle, toolsOverview, toolsTitle
} from './blueprint.ts'
import type { EditorialImage } from './editorial.ts'
import { districtPages, featuredPrograms } from './district.ts'

export const BRAND = 'Distrik Berisik'
export const HERO = 'Where Creators Meet Journalism.'
export const MISSION = 'EVERYONE DESERVES GOOD INFORMATION.'
export const SOLIDARITY = 'INDEPENDENT VOICES. COLLECTIVE STRENGTH.'
export const POSITIONING = 'Empowering Creators. Advancing Journalism.'
export const PURPOSE = 'Building a Healthier Information Ecosystem.'
export const VALUES = 'BERAKAR. BERPIKIR. BERGERAK.'
export const FOOTER_MOTTO = 'Berisi. Berisik. Berdampak.'
export const PENDING = 'Informasi resmi menyusul.'

export const roles = [
  {
    name: 'Investigator',
    tagline: 'Discover the Truth.',
    coverLines: ['INCN', 'Investi-', 'gator'],
    description: 'Mencari fakta, mengumpulkan bukti, dan mengungkap informasi baru.',
    characteristics: 'Teliti, tekun menelusuri sumber, dan terbiasa menguji bukti sebelum menarik kesimpulan.',
    contribution: 'Membuka fakta yang sebelumnya luput dari perhatian publik.'
  },
  {
    name: 'Explainer',
    tagline: 'Make Sense of the World.',
    coverLines: ['INCN', 'Ex-', 'plainer'],
    description: 'Menerjemahkan persoalan kompleks menjadi pengetahuan yang mudah dipahami.',
    characteristics: 'Mampu menyusun konteks, memilih contoh yang relevan, dan menjelaskan istilah dengan bahasa yang jernih.',
    contribution: 'Membantu publik memahami persoalan, asal-usulnya, dan dampaknya.'
  },
  {
    name: 'Commentator',
    tagline: 'Offer Perspectives.',
    coverLines: ['INCN', 'Com-', 'menta-', 'tor'],
    description: 'Menafsirkan isu publik dengan konteks dan sudut pandang berbasis fakta.',
    characteristics: 'Kritis, terbuka terhadap sudut pandang lain, dan bisa menjelaskan dasar sebuah penilaian.',
    contribution: 'Memperkaya percakapan publik dengan argumen yang bisa diperiksa.'
  }
] as const

export type Role = (typeof roles)[number]['name']

export const benefits = [
  { title: 'Education', description: 'Pelatihan, mentoring, dan pengembangan kompetensi.' },
  { title: 'Knowledge', description: 'Riset, referensi, dan diskusi lintas disiplin.' },
  { title: 'Protection', description: 'Edukasi hukum, keamanan digital, dan rujukan bantuan.' },
  { title: 'Professional Network', description: 'Jejaring kreator, jurnalis, akademisi, dan praktisi.' },
  { title: 'Recognition', description: 'Apresiasi dan kurasi karya berkualitas.' },
  { title: 'Opportunities', description: 'Informasi hibah, fellowship, exchange, dan kolaborasi.' }
]

export const purpose = [
  { title: 'Latar belakang', description: 'Informasi tidak lagi hanya datang dari ruang redaksi. Kreator dengan kamera, mikrofon, pengetahuan, dan komunitasnya juga ikut membentuk cara publik memahami Indonesia.' },
  { title: 'Tantangan', description: 'Ketika informasi beredar cepat dan datang dari banyak sumber, verifikasi, konteks, dan pertanggungjawaban menjadi semakin penting.' },
  { title: 'Visi', description: 'Ekosistem informasi Indonesia yang membantu setiap orang mengakses informasi berkualitas.' },
  { title: 'Misi', description: 'Memperkuat kualitas informasi publik melalui pendidikan, pengetahuan, jejaring, dan pemberdayaan news creator.' }
]

export const values = [
  { title: 'Berakar', description: 'Mulai dari realitas Indonesia, dengarkan komunitas, dan pahami konteks setempat.' },
  { title: 'Berpikir', description: 'Uji bukti, periksa konteks, dan pertanggungjawabkan kesimpulan.' },
  { title: 'Bergerak', description: 'Berkarya secara independen dan berkolaborasi untuk kepentingan publik.' }
]

interface Program {
  slug: string
  title: string
  short: string
  summary: string
  background?: string
  objectives?: string
  activities: readonly string[]
  outcomes?: string
  participants?: string
  duration?: string
  applicationUrl?: string
  proposed?: boolean
  inDevelopment?: boolean
}

export const programs: readonly Program[] = [
  {
    slug: 'cjdp',
    title: 'Creator Journalism Development Program (CJDP)',
    short: 'Strengthen Your Craft.',
    summary: featuredPrograms[0].description,
    background: 'Kreator informasi ikut membentuk percakapan publik dan perlu membangun keterampilan untuk mengolah temuan menjadi karya.',
    objectives: 'Mengembangkan talenta kreator melalui pembelajaran, mentoring, dan praktik produksi karya.',
    duration: 'Empat minggu (usulan).',
    activities: ['Foundations', 'Verify', 'Tell the Story', 'Publish & Review'],
    outcomes: 'Empat karya dalam rancangan program.',
    proposed: true
  },
  {
    slug: 'media-exchange',
    title: 'Creator Media Exchange',
    short: 'Beyond Borders. Beyond Perspectives.',
    summary: featuredPrograms[2].description,
    background: 'Program ini mempertemukan kreator, jurnalis, dan organisasi media untuk belajar dari praktik lintas lingkungan.',
    objectives: 'Membuka ruang pertukaran, inovasi format, dan kolaborasi jurnalistik.',
    duration: '7–14 hari (usulan).',
    activities: ['Media immersion', 'Dialogue', 'Knowledge exchange', 'Innovation', 'Collaborative journalism'],
    proposed: true
  },
  {
    slug: 'm-score',
    title: 'M-Score',
    short: 'In Development',
    summary: 'Definisi, metode, peserta, dan output M-Score menunggu konfirmasi.',
    activities: [],
    inDevelopment: true
  },
  {
    slug: 'fellowship',
    title: 'Distrik Berisik Fellowship',
    short: 'Developing Excellence',
    summary: featuredPrograms[1].description,
    background: 'Isu publik membutuhkan riset yang mendalam dan dialog yang mempertemukan berbagai disiplin.',
    objectives: 'Mendukung riset individual dan pengembangan proyek berkepentingan publik.',
    duration: 'Enam bulan',
    activities: ['Pendalaman intelektual', 'Riset individual', 'Dialog lintas disiplin', 'Pengembangan proyek'],
    outcomes: 'Proyek berkepentingan publik.',
    proposed: true
  }
]

interface Creator {
  slug: string
  name?: string
  role: Role
  location?: string
  field?: string
  photo?: EditorialImage
  bio?: string
}

// Fill these records with approved profiles when they become available.
export const creators: readonly Creator[] = [
  { slug: 'investigator', role: 'Investigator' },
  { slug: 'explainer', role: 'Explainer' },
  { slug: 'commentator', role: 'Commentator' }
]

export const contact: {
  email?: string
  partnershipEmail?: string
  social: readonly { label: string; href: string }[]
  registrationUrl?: string
  sessionRequestUrl?: string
} = { social: [] }

export const overview = [
  { path: '/about', title: 'About', description: manifestoTitle },
  { path: '/alliance', title: 'Alliance', description: allianceTitle },
  { path: '/programs', title: 'Programs', description: programsTitle },
  { path: '/tools', title: 'Tools', description: toolsTitle },
  { path: '/research', title: 'Research', description: researchQuestion },
  { path: '/insights', title: 'Insights', description: insightsTitle },
  { path: '/support', title: 'Support Us', description: supportTitle }
]

export const sitePages = [
  { path: '/', title: 'Home', description: heroDescription },
  ...overview,
  { path: joinPath, title: 'Join Us', description: 'Informasi keanggotaan individu dan institusi di Distrik Berisik.' },
  { path: '/contact', title: 'Contact', description: 'Informasi kontak, kemitraan, dan peluang kolaborasi Distrik Berisik.' }
]

const pages = [
  ...sitePages.filter(page => page.path !== '/insights'),
  ...Object.values(districtPages),
  { path: '/about/manifesto', title: 'Manifesto', description: manifestoTitle },
  ...segments,
  { path: sessionPath, title: 'Discovery Session', description: 'Kenali empat jenis sesi untuk individu dan institusi.' },
  ...toolsOverview,
  { path: '/research/beyond-attention', title: 'Beyond Attention', description: researchQuestion },
  ...supportRoutes,
  { path: '/find-your-voice', title: 'Find Your Voice', description: 'Investigator, Explainer, dan Commentator. Tiga peran untuk berkontribusi pada informasi publik.' },
  { path: '/creator-network', title: 'Indonesia News Creator Network', description: SOLIDARITY },
  ...programs.map(program => ({ path: '/programs/' + program.slug, title: program.title, description: program.summary })),
  ...creators.map(creator => ({
    path: '/creator-network/' + creator.slug,
    title: creator.name ?? 'Profil ' + creator.role,
    description: creator.bio ?? 'Profil kreator kategori ' + creator.role + ' di Indonesia News Creator Network.'
  }))
]

const aliases = new Map([
  ['/why-we-exist', '/about'],
  ['/membership', '/alliance'],
  ['/join', joinPath],
  ['/insights', '/newstrict'],
  ['/voices100', '/100-voices'],
  ['/tools/editorial-simulation', '/tools/quality-check']
])

export const pageMetadata = [
  ...pages,
  ...pages.flatMap(page => Array.from(aliases, ([path, target]) => target === page.path ? { ...page, path } : null)
    .filter(alias => alias !== null))
]

export const missingPage = { title: 'Halaman tidak ditemukan', description: 'Halaman Distrik Berisik yang Anda cari tidak tersedia.' }

export const documentTitle = (title: string) => title === 'Home' ? BRAND : title + ' — ' + BRAND

export const normalizePath = (path: string) => {
  const normalized = path.replace(/\/+$/, '') || '/'
  if (normalized.startsWith('/insights/')) return '/newstrict/' + normalized.slice('/insights/'.length)
  return aliases.get(normalized) ?? normalized
}

export const navigation = (path: string) => {
  const links = overview.map(page => ({
    label: page.title,
    href: page.path,
    active: path === page.path || path.startsWith(page.path + '/')
  }))

  return {
    brand: { name: BRAND, href: '/' },
    navCta: { label: 'Join Us', href: joinPath, active: path === joinPath },
    navShortcut: { label: findPath.title, href: findPath.path, active: path === findPath.path },
    navLinks: { left: links.slice(0, 4), right: links.slice(4) }
  }
}
