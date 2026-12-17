import assert from 'node:assert/strict'
import test from 'node:test'
import { randomUUID } from 'node:crypto'
import { withoutMedia } from '../src/content/media-cleanup.ts'
import { seedCms, cmsMedia } from '../src/content/cms.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'

test('hapus foto dari snapshot dan blok riwayat tanpa menghapus teks atau foto lain', () => {
  const snapshot = structuredClone(seedCms)
  const image = { assetId: randomUUID(), alt: 'Foto uji', caption: '', credit: '', creditUrl: '', x: 50, y: 50 }
  const retained = { ...image, assetId: randomUUID() }
  snapshot.photos['home-story'] = image
  snapshot.photos['about-archive'] = retained
  snapshot.collections.programs[0].blocks = [{ type: 'paragraph', text: 'Tetap ada' }, { type: 'photo', image }]
  const cleaned = cmsSchema.parse(withoutMedia(snapshot, image.assetId))
  assert.equal(cleaned.photos['home-story'], null)
  assert.deepEqual(cleaned.collections.programs[0].blocks, [{ type: 'paragraph', text: 'Tetap ada' }])
  assert(cmsMedia(cleaned).some(photo => photo.assetId === retained.assetId))
  assert(!cmsMedia(cleaned).some(photo => photo.assetId === image.assetId))
  assert.equal(snapshot.photos['home-story'].assetId, image.assetId)
})
