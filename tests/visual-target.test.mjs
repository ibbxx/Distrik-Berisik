import test from 'node:test'
import assert from 'node:assert/strict'
import { seedCms } from '../src/content/cms.ts'
import { readTarget, writeTarget } from '../src/content/visual-target.ts'
test('pilihan satu teks hanya memperbarui kunci itu, termasuk teks berulang', () => {
 const target = { kind: 'copy', group: 'Home', initial: 'Judul' }
 const snapshot = { ...seedCms, copy: { Home: { Judul: 'Lama', Deskripsi: 'Tetap' }, LEGACY: { Judul: 'Lain' } } }
 const next = writeTarget(snapshot, target, 'Baru')
 assert.equal(readTarget(next, target), 'Baru')
 assert.equal(next.copy.Home.Deskripsi, 'Tetap')
 assert.equal(next.copy.LEGACY.Judul, 'Lain')
 assert.equal(snapshot.copy.Home.Judul, 'Lama')
})
test('judul, deskripsi, dan sampul program terpisah', () => {
 const entry = seedCms.collections.programs[0]
 const target = { kind: 'entry', collection: 'programs', id: entry.id, field: 'title' }
 const next = writeTarget(seedCms, target, 'Judul baru')
 assert.equal(readTarget(next, target), 'Judul baru')
 assert.equal(next.collections.programs[0].description, entry.description)
 assert.deepEqual(next.collections.programs[0].program, entry.program)
 assert.equal(next.collections.programs[1], seedCms.collections.programs[1])
})
test('edit blok tidak mengubah blok lain dan hapus foto menghapus hanya blok foto', () => {
 const snapshot = structuredClone(seedCms)
 const entry = snapshot.collections.programs[0]
 const image = { assetId: 'fixture', alt: '', caption: '', credit: '', creditUrl: '', x: 50, y: 50 }
 entry.blocks = [{ type: 'paragraph', text: 'Tetap' }, { type: 'photo', image }, { type: 'list', items: ['Satu', 'Dua'] }]
 const target = { kind: 'block', collection: 'programs', id: entry.id, index: 2, item: 1 }
 const next = writeTarget(snapshot, target, 'Baru')
 assert.equal(next.collections.programs[0].blocks[2].items[0], 'Satu')
 assert.equal(readTarget(next, target), 'Baru')
 const removed = writeTarget(next, { ...target, index: 1 }, null)
 assert.equal(removed.collections.programs[0].blocks.length, 2)
 assert.equal(removed.collections.programs[0].blocks[0].text, 'Tetap')
})
