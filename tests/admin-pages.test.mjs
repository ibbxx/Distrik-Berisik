import test from 'node:test'
import assert from 'node:assert/strict'
import { adminPageForPath, adminPages, pageDestinations, publicPageDirectory } from '../src/content/admin-pages.ts'
import { cmsCatalog } from '../src/content/cms-catalog.ts'
import { cmsPublicPaths, collectionKeys, mediaSlots, newEntry, seedCms, resolveCmsHref, resolveCmsRoute } from '../src/content/cms.ts'

test('kategori halaman hanya mengacu ke teks, lokasi foto, dan koleksi yang tersedia', () => {
  assert.equal(new Set(adminPages.map(page => page.label)).size, adminPages.length)
  for (const page of adminPages) {
    for (const group of page.groups) assert(cmsCatalog[group], `${page.label}: ${group}`)
    for (const slot of page.media ?? []) assert(mediaSlots[slot], `${page.label}: ${slot}`)
    for (const collection of page.collections ?? []) assert(collectionKeys.includes(collection))
  }
  const program = adminPages.find(page => page.label === 'Program')
  assert.deepEqual(program.media, ['programs-documentation'])
  assert.deepEqual(program.collections, ['programs'])
})

test('metadata halaman dan metadata program tersimpan pada lokasi terpisah', () => {
  const snapshot = structuredClone(seedCms)
  snapshot.seo['/programs'] = { title: 'Program pilihan', description: 'Daftar program', image: null }
  const program = snapshot.collections.programs.find(entry => !entry.archived)
  program.seo = { ...program.seo, title: 'Judul detail', description: 'Detail program' }
  assert.equal(resolveCmsRoute(snapshot, '/programs').seo.title, 'Program pilihan')
  assert.equal(resolveCmsRoute(snapshot, '/programs/' + program.slug).seo.title, 'Judul detail')
  assert.equal(seedCms.seo['/programs'], undefined)
})

test('seluruh jenis konten tetap dapat dikelola dari halaman terkait tanpa menu Koleksi', () => {
  const reachable = new Set(adminPages.flatMap(page => page.collections ?? []))
  for (const collection of collectionKeys) assert(reachable.has(collection), collection)
})

test('pemilih admin menjangkau semua rute tetap dan detail CMS yang tampil', () => {
  const routes = adminPages.flatMap(page => pageDestinations(seedCms, page))
  assert.deepEqual(routes.map(route => route.path).sort(), cmsPublicPaths(seedCms).sort())
  for (const route of routes) {
    assert(adminPageForPath(seedCms, route.path), route.path)
    for (const group of route.groups) assert(cmsCatalog[group], `${route.path} · ${group}`)
  }
  assert.equal(routes.find(route => route.path === '/programs/fellowship').collection, 'programs')
})

test('tautan lama, tautan relatif, dan fragmen tetap menuju halaman yang bisa disunting', () => {
  assert.equal(resolveCmsHref(seedCms, '/insights?mode=read#home'), '/newstrict?mode=read#home')
  assert.equal(resolveCmsHref(seedCms, '/?source=menu#books'), '/programs?source=menu#books')
  assert.equal(resolveCmsHref(seedCms, 'creator-dna?role=Creator#home', '/tools/find-your-path'), '/tools/creator-dna?role=Creator#home')
  assert.equal(resolveCmsHref(seedCms, '#home', '/about'), '/about#home')
  assert.equal(resolveCmsHref(seedCms, '/programs/alamat-yang-tidak-ada'), undefined)
  const draft = structuredClone(seedCms)
  draft.collections.programs.find(entry => entry.slug === 'fellowship').archived = true
  assert.equal(resolveCmsHref(draft, '/programs/fellowship'), '/programs')
  assert.equal(adminPageForPath(draft, '/programs/fellowship'), undefined)
})

test('direktori beranda memuat rute admin dan mengikuti konten yang dapat ditampilkan', () => {
  const snapshot = structuredClone(seedCms)
  const paths = (preview = false) => publicPageDirectory(snapshot, preview)
    .flatMap(({ main, children }) => [main, ...children].map(link => link.path))
  assert.deepEqual(paths().sort(), adminPages.flatMap(page => pageDestinations(snapshot, page)).map(route => route.path).sort())
  snapshot.collections.programs.find(entry => entry.slug === 'fellowship').archived = true
  snapshot.collections.articles.push({ ...newEntry('article', 'artikel-baru'), title: 'Artikel baru' })
  snapshot.collections.creators.push({ ...newEntry('creator', 'rani'), title: 'Rani', creator: { role: 'Investigator', consent: false, placeholder: false } })
  assert(paths().includes('/newstrict/artikel-baru'))
  assert(!paths().includes('/programs/fellowship'))
  assert(!paths(true).includes('/creator-network/rani'))
  assert(paths().includes('/creator-network/rani'), 'profil rilis tetap terdaftar setelah atribut persetujuan disembunyikan oleh server')
})
