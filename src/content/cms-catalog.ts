import { visualCopy } from './visual-copy.ts'
import { mapCopy, simulationDecisions } from './cms-presentation.ts'
import { copyCatalog } from './cms-copy.ts'
import { photoSlots } from './editorial.ts'
import { PROGRAM_BOOKS, NETWORK_BOOKS, homeHero, homeSections } from './home.ts'
import { districtNames, districtPages, ecosystemPillars, legacyServices, legacyIndependence, legacyPolicy, peopleText, peopleGroups, executiveTeam, advisorySeats, foundingGroups, groupCards, executiveCards, seatRoles, advisoryMandates } from './district.ts'
import { dnaQuestions } from './creator-dna.ts'
import { legacyJourney, legacyPaths } from './legacy.ts'
import * as blueprint from './blueprint.ts'
import * as site from './site.ts'

const sharedGroups: Record<string, unknown> = {
  'Hero Elias': [
    'Distrik', 'Berisik', blueprint.chapter, 'Where Creators', 'Meet Journalism.', blueprint.heroDescription,
    blueprint.findPath.title, 'Explore the Alliance', '/alliance', blueprint.findPath.path,
    'Pria mengenakan jaket hitam dan dasi merah', 'Buka', 'Tutup', 'Tutup dan lihat berikutnya', 'Alliance',
    blueprint.allianceTitle, 'DB', 'Individual & institutional membership', 'Catatan', 'Filter Indonesia News Creator Network',
    'Creator, Journalist, dan Media. Tiga jalur untuk belajar dan berkembang bersama.',
    'Keanggotaan individu dan institusi. Setiap aplikasi ditinjau oleh tim.', PROGRAM_BOOKS, NETWORK_BOOKS, site.benefits
  ],
  Navigasi: [site.BRAND, 'Join Us', blueprint.findPath.title, blueprint.joinPath, blueprint.findPath.path],
  Footer: [site.BRAND, site.HERO, site.FOOTER_MOTTO],
  Home: [homeHero.kicker, homeHero.headline, homeHero.pathAction, homeHero.dnaAction, homeSections, blueprint.segments, blueprint.toolsTitle, blueprint.toolsOverview, site.overview, 'Mulai sebagai ', '#visit', '#halls', '/about/manifesto', '/newstrict', '/programs#books', '#session-request', '/alliance', '/research', '#our-people', '/support', '/support/partnership', 'Creators', 'Journalists', 'Media', 'Berkarya dengan substansi. Bertumbuh tanpa kehilangan tanggung jawab.', 'Perluas kemampuan bercerita, distribusi, dan koneksi dengan audiens baru.', 'Menemukan talenta, memperbarui cara bekerja, dan mengembangkan kolaborasi.'],
  Ekosistem: [districtPages.ecosystem, ecosystemPillars],
  LEGACY: [districtPages.legacy, legacyServices, legacyIndependence, legacyPolicy, legacyJourney, legacyPaths, 'Stories have value. Impact takes work.', 'Susun brief proyek', 'Ide proyek', 'Ubah brief', 'Kirim ke tim LEGACY',
    'Ingin menjadi mitra pendukung?', 'Tawarkan sumber daya atau kemitraan untuk mendukung proyek LEGACY.'],
  'Our People': [districtPages.people, peopleText, peopleGroups, executiveTeam, advisorySeats, foundingGroups, groupCards, executiveCards, seatRoles, advisoryMandates, 'Overview', 'One mission / Three groups', 'Different roles. Shared purpose.', 'The builders / 01', 'Executive Team.', 'Selected experience / 02', 'Advisory Council.', 'The inaugural class / 03', 'Founding Council.', 'All 24'],
  '100 Voices': [districtPages.voices100, seatRoles, 'Dari angkatan perintis lintas profesi menuju 100 suara yang berkomitmen pada informasi lebih baik. Founding Council adalah inti penggerak; Founding Members memperluas jaringan serta dampaknya.'],
  About: [districtNames, blueprint.manifestoTitle, site.POSITIONING, site.PURPOSE, site.purpose],
  Manifesto: [blueprint.manifestoTitle, site.MISSION, site.VALUES, site.values, site.SOLIDARITY],
  'Find Your Voice': site.roles,
  Alliance: [blueprint.allianceTitle, blueprint.segments, site.benefits],
  'Segmen Alliance': [blueprint.segments, blueprint.findPath.title, 'Tantangan', 'Manfaat', 'Lihat panduan terkait', ...site.pageMetadata.map(page => page.title)],
  'Discovery Sessions': [blueprint.sessions, blueprint.findPath.title],
  Programs: [blueprint.programsTitle, site.POSITIONING],
  'Detail Program': [site.PENDING, 'Programs'],
  Tools: [blueprint.toolsTitle, blueprint.toolsOverview, 'Materi panduan', 'Hasil yang Anda dapat'],
  'Find Your Path': [
    blueprint.findPath.title, blueprint.pathQuestions, blueprint.pathChoiceHelp, blueprint.pathRecommendations, blueprint.roadmaps, blueprint.sessions,
    'Pilihan Anda', 'Rencana tiga langkah', 'Langkah roadmap', 'Saran sesi', 'Kebutuhan utama', 'Saran awal', 'Buat rencana lengkap di Find Your Path',
    'Let’s Get You Started.', 'Let’s Grow Together.', 'Find Your Path · Distrik Berisik', 'Rekomendasi: ', 'Sesi: '
  ],
  'Creator DNA': [dnaQuestions, site.roles, 'Setiap jawaban menambah satu poin ke salah satu peran. Hasil akhir menunjukkan peran dengan poin tertinggi dan persentase ketiganya.', 'Gunakan hasil untuk refleksi atas pilihan saat ini. Seleksi anggota berjalan melalui peninjauan aplikasi.', 'Creator DNA · Distrik Berisik'],
  'Quality Check': [blueprint.qualityCriteria, 'Centang kriteria yang sudah Anda periksa. Unduhan mencatat semua kriteria yang sudah dicentang maupun yang masih terbuka.', 'Checklist completed. Lakukan pemeriksaan editorial terakhir sebelum publikasi.', 'Quality Check · Distrik Berisik'],
  'Information Diet': ['Geser waktu layar dan porsi konsumsi informasi untuk melihat perubahan perkiraan jam dan hari per tahun.'],
  'Simulasi Editorial': [blueprint.editorialSimulation, simulationDecisions],
  Research: [blueprint.researchQuestion, blueprint.researchAreas, blueprint.publicationTypes, 'Publikasi riset'],
  Insights: [districtPages.newstrict, blueprint.insightsTitle, blueprint.editorialFormats, 'Artikel terbaru', 'Peluang'],
  'Koleksi editorial': [
    'Cari artikel', 'Rubrik', 'Semua rubrik', 'Belum ada artikel yang cocok.', 'Sebelumnya', 'Berikutnya',
    'Home', 'Insights', 'Research', 'Publikasi riset', 'menit baca', 'Diperbarui', 'Transparansi',
    'Sumber', 'Riwayat koreksi', 'Artikel terkait', 'Foto sedang tidak tersedia'
  ],
  'Support Us': [blueprint.supportTitle, blueprint.supportRoutes],
  'Direktori Kreator': ['Jejaring kreator informasi dari berbagai bidang dan wilayah di Indonesia.', site.SOLIDARITY, site.roles, 'Profil ', 'Data menyusul', 'Lihat profil', 'Lokasi menyusul', 'Bidang menyusul', ' profil ditampilkan.'],
  'Profil Kreator': [site.PENDING, site.roles, 'Profil ', 'Data profil kreator ini menyusul.'],
  'Join Us': ['Kenali keanggotaan individu dan institusi di Alliance.', 'Discover', 'Apply', 'Review', 'Connect', 'Onboard', 'Develop', 'Contribute'],
  Contact: ['Draf pesan kontak', 'Unduhan draf dimulai. Data belum dikirim.', 'Dukung Distrik Berisik'],
  'Formulir Alliance': [
    blueprint.pathQuestions, blueprint.sessions, 'Buka formulir resmi', 'Tanya tentang sesi', 'Hubungi tim', 'Tanya tentang keanggotaan', 'Draf permintaan sesi', 'Draf pendaftaran anggota',
    'Unduhan draf dimulai.', 'Unduhan draf dimulai. Data belum dikirim.', 'Mencatat kiriman…',
    'Kiriman belum dapat dikonfirmasi. Coba lagi.', 'Kiriman belum dapat dikonfirmasi. Coba lagi dengan isian yang sama.',
    'Menunggu peninjauan', 'Sedang ditinjau', 'Ditutup'
  ],
  Umum: [site.missingPage, site.overview, 'Breadcrumb', 'Home'],
  Foto: Object.values(photoSlots).map(slot => slot.placeholder)
}

export const cmsCatalog = Object.fromEntries(
  [...new Set([...Object.keys(copyCatalog), ...Object.keys(sharedGroups), ...Object.keys(visualCopy)])].map(group => {
    const fields = { ...copyCatalog[group] }
    mapCopy([sharedGroups[group], visualCopy[group]], value => {
      if (value && /\p{L}/u.test(value)) fields[value] ??= /^(\/[^/]|#)/.test(value) ? 'link' : 'text'
      return value
    })
    return [group, fields]
  })
)
