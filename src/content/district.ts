export const districtPages = {
  ecosystem: { path: '/ecosystem', title: 'Ekosistem', description: 'Empat pilar yang saling terhubung. Bukan empat proyek terpisah, melainkan satu ekosistem.' },
  newstrict: { path: '/newstrict', title: 'Newstrict', description: 'Ruang editorial DB untuk perspektif, verifikasi, dan cerita yang layak dipikirkan lebih jauh.' },
  legacy: { path: '/legacy', title: 'LEGACY', description: 'Unit layanan editorial dan kolaborasi profesional untuk membantu ide, cerita, dan pengetahuan menghasilkan nilai jangka panjang.' },
  people: { path: '/people', title: 'Our People', description: 'Sebuah institusi dibangun oleh orang-orang yang menjalankannya, memperkuat arah pemikirannya, dan membentuk komunitas yang tumbuh bersamanya.' },
  voices100: { path: '/100-voices', title: 'Towards 100 Voices', description: '100 Voices adalah visi untuk mempertemukan kreator, jurnalis, dan penggerak media yang berkomitmen pada informasi publik yang lebih baik.' },
}

export const districtNavigation = [
  { path: '/', label: 'Beranda' },
  { path: '/ecosystem', label: 'Ekosistem' },
  { path: '/newstrict', label: 'Newstrict' },
  { path: '/programs', label: 'Program' },
  { path: '/tools', label: 'Tools' },
  { path: '/legacy', label: 'LEGACY' },
  { path: '/people', label: 'Our People' },
  { path: '/about', label: 'Tentang DB' },
]

export const districtFooter = [
  { path: '/newstrict', label: 'Newstrict' },
  { path: '/programs', label: 'Programs' },
  { path: '/alliance', label: 'Alliance' },
  { path: '/legacy', label: 'LEGACY' },
  { path: '/people', label: 'Our People' },
  { path: '/100-voices', label: '100 Voices' },
  { path: '/about', label: 'About' },
]

export const districtAnchors = new Map([
  ['/ecosystem', '#ecosystem'], ['/newstrict', '#newstrict'], ['/programs', '#programs'],
  ['/tools', '#tools'], ['/alliance', '#alliance'], ['/research', '#research'], ['/legacy', '#legacy'],
  ['/about', '#about'], ['/people', '#people'], ['/100-voices', '#voices100'],
])

const legacyHomeLinks = new Map([
  ...Array.from(districtAnchors, ([path, anchor]) => [anchor, path] as const),
  ['#home', '/'],
  ['#intro', '/about/manifesto'],
  ['#books', '/programs#books'],
])

export const districtHomeDestination = (hash: string) => legacyHomeLinks.get(hash)

export const landingSections = {
  ecosystem: 'halls', newstrict: 'exhibition', programs: 'learn', tools: 'visit',
  alliance: 'support', research: 'field', legacy: 'lates', people: 'our-people',
  about: 'district-about', support: 'support', contact: 'contact', sessions: 'session-request',
} as const

export const landingAnchors = new Map<string, string>([
  ['/ecosystem', landingSections.ecosystem], ['/newstrict', landingSections.newstrict], ['/programs', landingSections.programs],
  ['/tools', landingSections.tools], ['/alliance', landingSections.alliance], ['/research', landingSections.research],
  ['/legacy', landingSections.legacy], ['/people', landingSections.people], ['/100-voices', 'founding-voices'],
  ['/about', landingSections.about], ['/support', landingSections.support], ['/contact', landingSections.contact],
  ['/alliance/discovery-session', landingSections.sessions],
])

export const ecosystemPillars = [
  { title: 'Alliance', description: 'Professional network. Independent voices, collective strength.', path: '/alliance' },
  { title: 'Academy', description: 'Pengembangan keahlian, etika, dan kapasitas creator journalism.', path: '/programs' },
  { title: 'Research & Insights', description: 'Knowledge, evidence, and ideas for healthier information.', path: '/research' },
  { title: 'Collaboration', description: 'Creators, journalists, media, and organizations working together.', path: '/legacy' },
]

export const legacyServices = [
  { title: 'Editorial Studio', description: 'Riset, pengembangan cerita, strategi editorial, dan produksi berbasis substansi.' },
  { title: 'Media & Brand Collaboration', description: 'Proyek bersama institusi, organisasi media, dan mitra yang relevan.' },
  { title: 'Knowledge & Training', description: 'Workshop, penguatan tim, pelatihan storytelling, dan literasi informasi.' },
]

export const legacyPolicy = 'LEGACY masih dalam tahap pengembangan konsep. Layanan komersial harus dipisahkan secara jelas dari keputusan dan independensi editorial Newstrict.'

export const featuredPrograms = [
  { slug: 'cjdp', label: 'CJDP', heading: 'Creator Journalism Development Program.',
    description: 'CJDP berfokus pada riset, verifikasi, penceritaan, dan peninjauan karya untuk kreator informasi.',
    details: ['4 minggu · usulan', 'Pembelajaran editorial', 'Pilot dalam perancangan'], action: 'Explore CJDP' },
  { slug: 'fellowship', label: 'DB Fellowship', heading: 'Make room for deeper growth.',
    description: 'DB Fellowship berfokus pada pengembangan intelektual, kepemimpinan, dan karya untuk kepentingan publik.',
    details: ['6 bulan · konsep', 'Kepemimpinan', 'Belum dibuka'], action: 'Explore Fellowship' },
  { slug: 'media-exchange', label: 'Creator Media Exchange', heading: 'New places. New perspectives.',
    description: 'Creator Media Exchange berfokus pada pembelajaran lintas media dan budaya melalui pertukaran praktik jurnalistik.',
    details: ['7–14 hari · konsep', 'Pertukaran internasional', 'Kemitraan menunggu konfirmasi'], action: 'Explore CMX' },
]

export const peopleGroups = [
  { id: 'executive', title: 'Executive Team', description: 'Tim yang memimpin dan menjalankan strategi, program, operasional, serta hubungan ekosistem DB.',
    overview: 'Founder, program & research, creative & digital, ecosystem & relations; pengembangan bisnis sebagai fungsi tahap berikutnya.', action: 'Explore the team' },
  { id: 'advisory', title: 'Advisory Council', description: 'Kelompok penasihat pilihan yang memberi pandangan strategis, pengetahuan, dan akses jaringan.',
    overview: '5–7 figur pilihan yang membantu menjaga standar, memperluas wawasan, dan memperkuat kemampuan organisasi.', action: 'Explore advisors' },
  { id: 'founding', title: 'Founding Council', description: 'Angkatan perintis kreator, jurnalis, dan media builders yang ikut membangun aliansi.',
    overview: '24 kursi perintis: 10 kreator, 8 jurnalis, dan 6 new media builders. Keanggotaan belum dibuka secara resmi.', action: 'Explore founding cohort' },
] as const

export const foundingGroups = [
  { prefix: 'CR', label: 'Creators', role: 'Creator', count: 10, focus: 'Public-interest creator / storytelling / audience growth' },
  { prefix: 'JR', label: 'Journalists', role: 'Journalist', count: 8, focus: 'Reporting / editing / verification / editorial craft' },
  { prefix: 'NM', label: 'Media Builders', role: 'Media Builder', count: 6, focus: 'Founders / editors / independent media builders' },
] as const

export const foundingSeats = foundingGroups.flatMap(group => Array.from({ length: group.count }, (_, index) => ({
  ...group, code: group.prefix + String(index + 1).padStart(2, '0'),
})))

export const executiveTeam = [
  { title: 'Rian Fahardhi', role: 'Founder & CEO', description: 'Memimpin arah institusi, pengembangan ekosistem creator journalism, serta jembatan antara kreator, jurnalis, dan media.' },
  { title: 'Head of Programs & Research', role: 'Posisi direncanakan', description: 'CJDP, riset, kurikulum, dan evaluasi dampak.' },
  { title: 'Head of Creative & Digital', role: 'Posisi direncanakan', description: 'Produk editorial, desain, produksi, dan distribusi.' },
  { title: 'Head of Ecosystem & Relations', role: 'Posisi direncanakan', description: 'Creator relations, aliansi, dan kemitraan komunitas.' },
  { title: 'Head of Business Development', role: 'Fungsi tahap berikutnya', description: 'Strategi pendanaan dan kemitraan komersial dengan batas editorial yang jelas.' },
]

export const advisorySeats = [
  { title: 'Journalism & Integrity', description: 'Standar jurnalistik, etika, dan kredibilitas.' },
  { title: 'Media & Industry', description: 'Industri media, kepemimpinan, dan keberlanjutan.' },
  { title: 'Research & Education', description: 'Riset, pendidikan, dan perilaku informasi.' },
  { title: 'Technology & Platforms', description: 'Produk digital, algoritma, dan masa depan distribusi.' },
  { title: 'Institutions & Partnerships', description: 'Organisasi, tata kelola, dan kolaborasi strategis.' },
]

export const districtCopyGroups: Record<string, string> = {
  '/ecosystem': 'Ekosistem', '/legacy': 'LEGACY', '/people': 'Our People', '/100-voices': '100 Voices'
}

export const peopleText = {
  teamTitle: 'Tim Distrik Berisik',
  teamDescription: 'Tim Distrik Berisik mengembangkan program, riset, dan jejaring untuk memperkuat praktik informasi publik.',
  governanceTitle: 'Kolaborasi dan tata kelola',
  governanceDescription: 'Keputusan editorial berada di tangan redaksi. Distrik Berisik membangun kerja sama dengan kreator, jurnalis, dan organisasi media dengan menghormati independensi editorial.'
}

export const legacyIndependence = 'Kerja sama LEGACY mengikuti kebutuhan proyek. Keputusan editorial Newstrict berada di tangan tim redaksi.'

export const groupCards = {
  executive: { label: '01 / Delivery', stat: 'Leadership & Operations' },
  advisory: { label: '02 / Guidance', stat: '5–7 Advisors / Proposed' },
  founding: { label: '03 / Community', stat: '24 Founding Seats / Proposed' }
}

export const executiveCards = [
  { label: 'Founder & CEO', photo: '', status: 'Lihat profil', body: 'Founder & CEO Distrik Berisik. Memimpin arah institusi, pengembangan ekosistem creator journalism, serta jembatan antara kreator, jurnalis, dan media.', note: '' },
  { label: 'Think / Programs & Research', photo: 'women/22', status: 'Posisi belum terisi', body: 'Fungsi inti untuk CJDP, riset, kurikulum, dan evaluasi dampak.', note: '' },
  { label: 'Create / Creative & Digital', photo: 'men/11', status: 'Posisi belum terisi', body: 'Memimpin produk editorial, desain, produksi, dan distribusi digital.', note: '' },
  { label: 'Connect / Ecosystem & Relations', photo: 'women/15', status: 'Posisi belum terisi', body: 'Mengelola creator relations, aliansi, dan relasi komunitas.', note: '' },
  { label: 'Grow / Future Function', photo: 'men/36', status: 'Usulan posisi', body: 'Fungsi tahap berikutnya untuk pendanaan dan kemitraan, dengan batas editorial yang jelas.', note: '' }
]

export const seatRoles = { CR: 'Creator', JR: 'Journalist', NM: 'New Media Builder' }
export const seatCategories = { CR: 'creator', JR: 'journalist', NM: 'media' }
export const advisoryMandates = [
  'Kursi ini ideal untuk figur senior yang menjaga kualitas, etika, dan kredibilitas.',
  'Fokus pada industri media, kepemimpinan, dan keberlanjutan organisasi.',
  'Membawa perspektif riset, pendidikan, dan perilaku informasi.',
  'Menyumbang wawasan tentang produk digital, algoritma, dan distribusi.',
  'Memperkuat tata kelola, organisasi, dan kolaborasi strategis.'
]


export const districtNames = ['Newsroom', 'Library', 'Lab', 'Academy', 'Plaza', 'Studio', 'Forum', 'Gateway', 'Town Hall']
