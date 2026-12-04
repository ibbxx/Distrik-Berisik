import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import test from 'node:test'
import sharp from 'sharp'
import { cmsPublicPaths, newEntry, resolveCmsRoute, seedCms } from '../src/content/cms.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'
import { supabaseCmsServices } from '../server/cms-http.ts'
import { validatePublication } from '../server/cms-store.ts'

test('seed CMS mempertahankan rute lama, alias, dan profil placeholder', () => {
  assert(cmsSchema.safeParse(seedCms).success)
  assert.doesNotThrow(() => validatePublication(seedCms, []))
  assert.equal(cmsPublicPaths(seedCms).length, 33)
  assert.equal(resolveCmsRoute(seedCms, '/membership').path, '/alliance')
  assert.equal(resolveCmsRoute(seedCms, '/creator-network/explainer').title, 'Profil Explainer')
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
