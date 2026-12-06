import { mapCopy, simulationDecisions } from './cms-presentation.ts'
import { copyCatalog } from './cms-copy.ts'
import { photoSlots } from './editorial.ts'
import { PROGRAM_BOOKS, NETWORK_BOOKS, homeHero, homeSections } from './home.ts'
import { districtPages, ecosystemPillars, legacyServices, legacyIndependence, peopleText } from './district.ts'
import { dnaQuestions } from './creator-dna.ts'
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
  Home: [homeHero.kicker, homeHero.headline, homeHero.pathAction, homeHero.dnaAction, homeSections, blueprint.segments, blueprint.toolsTitle, blueprint.toolsOverview, site.overview, 'Mulai sebagai '],
  Ekosistem: [districtPages.ecosystem, ecosystemPillars],
  LEGACY: [districtPages.legacy, legacyServices, legacyIndependence, 'Stories have value. Impact takes work.'],
  'Our People': [districtPages.people, peopleText],
  '100 Voices': [districtPages.voices100],
  About: [blueprint.manifestoTitle, site.POSITIONING, site.PURPOSE, site.purpose],
  Manifesto: [blueprint.manifestoTitle, site.MISSION, site.VALUES, site.values, site.SOLIDARITY],
  'Find Your Voice': site.roles,
  Alliance: [blueprint.allianceTitle, blueprint.segments, site.benefits],
  'Segmen Alliance': [blueprint.segments, blueprint.findPath.title, 'Tantangan', 'Manfaat', 'Lihat panduan terkait', ...site.pageMetadata.map(page => page.title)],
  'Discovery Sessions': [blueprint.sessions, blueprint.findPath.title],
  Programs: [blueprint.programsTitle, site.POSITIONING],
  'Detail Program': [site.PENDING, 'Programs'],
  Tools: [blueprint.toolsTitle, blueprint.toolsOverview, 'Materi panduan'],
  'Find Your Path': [
    blueprint.findPath.title, blueprint.pathQuestions, blueprint.pathRecommendations, blueprint.roadmaps, blueprint.sessions,
    'Let’s Get You Started.', 'Let’s Grow Together.', 'Find Your Path · Distrik Berisik', 'Rekomendasi: ', 'Sesi: '
  ],
  'Creator DNA': [dnaQuestions, site.roles, 'Gunakan hasil untuk refleksi atas pilihan saat ini. Seleksi anggota berjalan melalui peninjauan aplikasi.', 'Creator DNA · Distrik Berisik'],
  'Quality Check': [blueprint.qualityCriteria, 'Checklist completed. Lakukan pemeriksaan editorial terakhir sebelum publikasi.', 'Quality Check · Distrik Berisik'],
  'Simulasi Editorial': [blueprint.editorialSimulation, simulationDecisions],
  Research: [blueprint.researchQuestion, blueprint.researchAreas, blueprint.publicationTypes, 'Publikasi riset'],
  Insights: [blueprint.insightsTitle, blueprint.editorialFormats, 'Artikel terbaru', 'Peluang'],
  'Koleksi editorial': [
    'Cari artikel', 'Rubrik', 'Semua rubrik', 'Belum ada artikel yang cocok.', 'Sebelumnya', 'Berikutnya',
    'Home', 'Insights', 'Research', 'Publikasi riset', 'menit baca', 'Diperbarui', 'Transparansi',
    'Sumber', 'Riwayat koreksi', 'Artikel terkait', 'Foto sedang tidak tersedia'
  ],
  'Support Us': [blueprint.supportTitle, blueprint.supportRoutes],
  'Direktori Kreator': [site.SOLIDARITY, site.roles, 'Profil ', 'Data menyusul', 'Lihat profil', 'Lokasi menyusul', 'Bidang menyusul', ' profil ditampilkan.'],
  'Profil Kreator': [site.PENDING, site.roles, 'Profil ', 'Data profil kreator ini menyusul.'],
  'Join Us': ['Discover', 'Apply', 'Review', 'Connect', 'Onboard', 'Develop', 'Contribute'],
  Contact: ['Draf pesan kontak', 'Unduhan draf dimulai. Data belum dikirim.'],
  'Formulir Alliance': [
    blueprint.pathQuestions, blueprint.sessions, 'Draf permintaan sesi', 'Draf pendaftaran anggota',
    'Unduhan draf dimulai.', 'Unduhan draf dimulai. Data belum dikirim.', 'Mencatat kiriman…',
    'Kiriman belum dapat dikonfirmasi. Coba lagi.', 'Kiriman belum dapat dikonfirmasi. Coba lagi dengan isian yang sama.',
    'Menunggu peninjauan', 'Sedang ditinjau', 'Ditutup'
  ],
  Umum: [site.missingPage, site.overview, 'Breadcrumb', 'Home'],
  Foto: Object.values(photoSlots).map(slot => slot.placeholder)
}

export const cmsCatalog = Object.fromEntries(
  [...new Set([...Object.keys(copyCatalog), ...Object.keys(sharedGroups)])].map(group => {
    const fields = { ...copyCatalog[group] }
    mapCopy(sharedGroups[group], value => {
      if (value && /\p{L}/u.test(value)) fields[value] ??= /^(\/[^/]|#)/.test(value) ? 'link' : 'text'
      return value
    })
    return [group, fields]
  })
)
