import { districtHomeDestination } from '../src/content/district.ts'
import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import test from 'node:test'
import sharp from 'sharp'
import { cmsMedia, cmsPublicPaths, mediaUrl, newEntry, publicContact, publicMenus, releaseContent, resolveCmsRoute, retiredCmsDestination, seedCms } from '../src/content/cms.ts'
import { foundingSeats } from '../src/content/district.ts'
import { overview, sitePages } from '../src/content/site.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'
import { supabaseCmsServices } from '../server/cms-http.ts'
import { validatePublication } from '../server/cms-store.ts'
import { createCmsRequestHandler } from '../server/cms-server.ts'

test('gambar merek dan sampul dari rilis tersedia melalui server publik', async () => {
  const snapshot = structuredClone(seedCms)
  const image = () => ({ assetId: randomUUID(), alt: 'Gambar uji', caption: '', credit: '', creditUrl: '', x: 50, y: 50 })
  const favicon = snapshot.photos.favicon = image()
  const logo = snapshot.photos['admin-login-logo'] = image()
  const cover = snapshot.collections.programs[0].program.bookCover = image()
  const published = cmsSchema.parse(snapshot)
  assert.deepEqual(cmsMedia(published).map(item => item.assetId), [favicon.assetId, logo.assetId, cover.assetId])

  const handle = await createCmsRequestHandler({
    origin: 'http://localhost',
    template: '<html lang="id"><head><link rel="icon" type="image/png" href="/image.png" /></head><body></body></html>',
    store: { publicVersion: async () => ({ id: 'published', snapshot: published }) },
    services: { download: async () => new Blob(['image']) }
  })
  function get(url) {
    return new Promise(resolve => {
      let status
      handle({ url, method: 'GET', headers: {} }, {
        setHeader() {}, writeHead(code) { status = code }, end(body) { resolve({ status, body }) }
      })
    })
  }
  for (const path of cmsPublicPaths(published)) assert.equal((await get(path)).status, 200, path)
  assert.equal((await get('/tools/editorial-simulation')).status, 301)
  assert.equal((await get('/programs/m-score')).status, 302)
  assert.equal((await get('/creator-network/explainer')).status, 302)
  assert.doesNotMatch((await get('/sitemap.xml')).body, /m-score|editorial-simulation|creator-network\//)
  assert.doesNotMatch((await get('/')).body, /"slug":"(?:m-score|investigator|explainer|commentator)"/)
  assert((await get('/')).body.includes('href="' + mediaUrl(favicon.assetId, 480) + '"'))
  assert((await get('/admin')).body.includes('name="db-login-logo" content="' + mediaUrl(logo.assetId, 480) + '"'))
  assert.equal((await get(mediaUrl(cover.assetId))).status, 200)
  assert.equal((await get(mediaUrl(randomUUID()))).status, 404)
})

test('seed CMS mempertahankan alias dan menahan konten contoh', () => {
  assert(cmsSchema.safeParse(seedCms).success)
  assert.doesNotThrow(() => validatePublication(seedCms, []))
  const publicPaths = cmsPublicPaths(seedCms)
  assert.equal(new Set(publicPaths).size, publicPaths.length)
  for (const path of ['/ecosystem', '/newstrict', '/legacy', '/people', '/100-voices']) assert(publicPaths.includes(path))
  assert.equal(resolveCmsRoute(seedCms, '/insights').path, '/newstrict')
  assert.equal(resolveCmsRoute(seedCms, '/membership').path, '/alliance')
  assert.equal(resolveCmsRoute(seedCms, '/creator-network/explainer'), undefined)
  assert.equal(retiredCmsDestination(seedCms, '/creator-network/explainer'), '/creator-network')
  assert.equal(retiredCmsDestination(seedCms, '/programs/m-score'), '/programs')
  const withOldMenu = { ...seedCms, navigation: [...seedCms.navigation, { path: '/programs/m-score?ref=menu', label: 'M-Score' }] }
  assert(!publicMenus(withOldMenu).navigation.some(link => link.label === 'M-Score'))
  assert.equal(resolveCmsRoute(seedCms, '/tools/editorial-simulation').path, '/tools/quality-check')
  assert(!publicPaths.some(path => /editorial-simulation|m-score|creator-network\//.test(path)))
})

test('kontak publik melengkapi snapshot lama dan menjaga tautan CMS', () => {
  const legacy = { ...seedCms.contact, email: '', social: [] }
  const instagram = { path: 'https://www.instagram.com/distrik_berisik/', label: 'Instagram' }
  assert.equal(publicContact(legacy).email, 'berisikberdampak@gmail.com')
  assert.deepEqual(publicContact(legacy).social, [instagram])

  const configured = {
    ...legacy, email: 'editor@example.com',
    social: [{ path: instagram.path.slice(0, -1), label: 'Instagram resmi' }, { path: 'https://example.com/', label: 'Komunitas' }]
  }
  assert.deepEqual(publicContact(configured), configured)
})

test('navigasi mengikuti anchor referensi dan snapshot lama mendapat struktur yang sama', () => {
  const legacy = {
    ...seedCms,
    navigation: overview.map(item => ({ path: item.path, label: item.title })),
    footer: sitePages.map(item => ({ path: item.path, label: item.title })),
  }
  const menus = publicMenus(seedCms)
  assert.deepEqual(menus.navigation.map(item => item.path), ['/', '/ecosystem', '/newstrict', '/programs', '/tools', '/legacy', '/people', '/about'])
  assert.deepEqual(menus.footer.map(item => item.path), ['/newstrict', '/programs', '/alliance', '/legacy', '/people', '/100-voices', '/about'])
  assert.deepEqual(publicMenus(legacy), menus)
  assert.equal(districtHomeDestination('#people'), '/people')
  assert.equal(districtHomeDestination('#voices100'), '/100-voices')
  assert.equal(districtHomeDestination('#books'), '/programs#books')
  assert.equal(districtHomeDestination('#intro'), '/about/manifesto')
  assert.equal(districtHomeDestination('#unknown'), undefined)
  assert.deepEqual(publicMenus({ ...legacy, navigation: [{ path: '/#people', label: 'Tim DB' }] }).navigation,
    [{ path: '/people', label: 'Tim DB' }])
  assert.equal(foundingSeats.filter(seat => seat.prefix === 'JR').length, 8)
  assert.equal(new Set(foundingSeats.map(seat => seat.code)).size, 24)
})

test('tautan newsletter opsional dan hanya menerima alamat HTTPS', () => {
  assert.equal(cmsSchema.parse(seedCms).contact.newsletterUrl, undefined)
  const draft = structuredClone(seedCms)
  draft.contact.newsletterUrl = 'https://example.com/subscribe'
  const published = cmsSchema.parse(draft)
  assert.equal(publicContact(published.contact).newsletterUrl, draft.contact.newsletterUrl)
  draft.contact.newsletterUrl = 'http://example.com/subscribe'
  assert.equal(cmsSchema.safeParse(draft).success, false)
})

test('publikasi menolak tautan berbahaya, slug yang berubah dan profil tanpa persetujuan', () => {
  const draft = structuredClone(seedCms)
  draft.copy.Home = { '/about': 'javascript:alert(1)' }
  assert.equal(cmsSchema.safeParse(draft).success, false)
  delete draft.copy.Home

  const program = draft.collections.programs[0]
  const history = [{ collection: 'programs', id: program.id, slug: program.slug }]
  const original = program.slug
  program.slug = 'slug-baru'
  assert.throws(() => validatePublication(draft, history), { status: 422 })
  program.slug = original

  draft.collections.creators.push({
    ...newEntry(randomUUID(), 'kreator-baru'), title: 'Kreator baru',
    creator: { role: 'Investigator', location: '', field: '', placeholder: false, consent: false }
  })
  assert.throws(() => validatePublication(draft, history), { status: 422 })
  const creator = draft.collections.creators.at(-1)
  creator.creator.consent = true
  assert(cmsSchema.safeParse(draft).success)
  assert.doesNotThrow(() => validatePublication(draft, history))
})

test('artikel terbit memiliki rute langsung dan arsip menghilangkan rutenya', () => {
  const draft = structuredClone(seedCms)
  const author = { ...newEntry(randomUUID(), 'editor-qa'), title: 'Editor QA' }
  const article = {
    ...newEntry(randomUUID(), 'catatan-qa'), title: 'Catatan QA', author: author.id,
    date: '2026-12-03', rubric: draft.collections.rubrics[0].id,
    blocks: [{ type: 'paragraph', text: 'Konten uji.' }]
  }
  draft.collections.authors.push(author)
  draft.collections.articles.push(article)
  assert.doesNotThrow(() => validatePublication(draft, []))
  assert.equal(resolveCmsRoute(draft, '/insights/catatan-qa').title, 'Catatan QA')
  article.archived = true
  assert.equal(resolveCmsRoute(draft, '/insights/catatan-qa'), undefined)
})

test('unggahan foto menyimpan tiga versi WebP dengan ukuran maksimum 400 KB', async context => {
  const width = 1600
  const height = 1800
  const pixels = createHash('shake256', { outputLength: width * height * 3 }).update('dense photo').digest()
  const input = await sharp(pixels, { raw: { width, height, channels: 3 } }).jpeg({ quality: 96 }).toBuffer()
  const uploads = new Map()
  context.mock.method(globalThis, 'fetch', async (url, request) => {
    assert.equal(request.method, 'POST')
    uploads.set(new URL(url).pathname.split('/').at(-1), request.body)
    return Response.json({ Key: 'test' })
  })

  const services = supabaseCmsServices('https://example.test', 'test-publishable', 'test-secret')
  const asset = await services.upload(input, 'foto-uji.jpg')
  assert.deepEqual([...uploads.keys()].sort(), ['1600.webp', '480.webp', '960.webp'])
  for (const [name, bytes] of uploads) {
    assert(bytes.byteLength <= 400_000, name + ' melebihi batas')
    const metadata = await sharp(bytes).metadata()
    assert.equal(metadata.format, 'webp')
    assert(metadata.width <= Number.parseInt(name, 10))
    if (name === '1600.webp') {
      assert(metadata.width < width, 'Foto detail perlu diperkecil setelah kualitas diturunkan')
      assert.deepEqual([asset.width, asset.height], [metadata.width, metadata.height])
    }
  }
})

test('rilis mempertahankan naskah publik saat pembaruan masih ditinjau', () => {
  const published = structuredClone(seedCms)
  const original = { ...newEntry('live', 'liputan'), title: 'Liputan yang sudah terbit' }
  published.collections.articles = [original]
  const draft = structuredClone(published)
  draft.collections.articles = [
    { ...original, title: 'Pembaruan internal', editorialState: 'review' },
    { ...newEntry('draft', 'naskah-baru'), editorialState: 'draft' }
  ]
  assert.deepEqual(releaseContent(draft, published).collections.articles, [original])
  assert.equal(draft.collections.articles[0].title, 'Pembaruan internal')
  draft.collections.articles[0].editorialState = 'ready'
  assert.equal(releaseContent(draft, published).collections.articles[0].title, 'Pembaruan internal')
  draft.collections.articles[0].archived = true
  assert.equal(resolveCmsRoute(releaseContent(draft, published), '/newstrict/liputan'), undefined)
})
