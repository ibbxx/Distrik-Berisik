import test from 'node:test'
import assert from 'node:assert/strict'
import { newEntry, seedCms } from '../src/content/cms.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'
import { writeTarget } from '../src/content/visual-target.ts'
import { replaceContentPhotos } from '../server/temporary-cms-photo.ts'

test('foto sementara mengganti penempatan konten dan setiap slot bisa dilepas sendiri', () => {
  const snapshot = structuredClone(seedCms)
  const image = { assetId: '00000000-0000-4000-8000-000000000001', alt: 'Ilustrasi sementara', caption: '', credit: '', creditUrl: '', x: 50, y: 50 }
  const oldImage = { ...image, assetId: '00000000-0000-4000-8000-000000000002' }
  snapshot.photos['hero-portrait'] = oldImage
  snapshot.photos.favicon = oldImage
  snapshot.lists = { executive: [{ id: 'anggota-baru', title: 'Anggota baru' }] }
  snapshot.collections.articles = [{ ...newEntry('article', 'artikel'), title: 'Artikel', blocks: [
    { type: 'paragraph', text: 'Naskah' }, { type: 'photo', image: oldImage }
  ] }]

  const { draft, replacements } = replaceContentPhotos(snapshot, image)
  assert(cmsSchema.safeParse(draft).success)
  assert(replacements > 34)
  assert.equal(snapshot.photos['hero-portrait'].assetId, oldImage.assetId)
  assert.deepEqual(draft.photos['hero-portrait'], image)
  assert.deepEqual(draft.photos['people-anggota-baru'], image)
  assert.deepEqual(draft.photos.favicon, oldImage)
  assert.deepEqual(draft.collections.articles[0].blocks, [
    { type: 'paragraph', text: 'Naskah' }, { type: 'photo', image }
  ])
  assert.deepEqual(draft.collections.programs[0].program.bookCover, image)
  assert.equal(replaceContentPhotos(draft, image).replacements, 0)
  const removed = writeTarget(draft, { kind: 'photo', slot: 'hero-portrait' }, null)
  assert.equal(removed.photos['hero-portrait'], null)
  assert.deepEqual(removed.photos['home-story'], image)
})
