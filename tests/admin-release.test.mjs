import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import { releaseChanges } from '../src/content/admin-release.ts'
import { newEntry, seedCms } from '../src/content/cms.ts'

test('tinjauan menyebut nilai yang berubah dan menahan naskah yang belum siap', () => {
  const live = structuredClone(seedCms)
  const draft = structuredClone(live)
  draft.copy['Formulir Alliance'] = { Growing: 'Sedang berkembang' }
  draft.photos['people-executive-0'] = { assetId: randomUUID(), alt: 'Foto resmi founder', caption: '', credit: '', creditUrl: '', x: 50, y: 50 }
  draft.collections.articles.push({ ...newEntry('artikel-1', 'artikel-1'), title: 'Liputan baru', editorialState: 'review' })
  assert.deepEqual(releaseChanges(draft, live), [
    { section: 'Formulir Alliance', label: 'Growing', before: 'Growing', after: 'Sedang berkembang' },
    { section: 'Foto', label: 'Rian Fahardhi · Foto ditambahkan', before: undefined, after: 'Foto resmi founder' }
  ])
  draft.collections.articles[0].editorialState = 'ready'
  assert(releaseChanges(draft, live).some(change => change.label === 'Ditambahkan · Liputan baru'))
  assert.deepEqual(releaseChanges(live, live), [])
})
