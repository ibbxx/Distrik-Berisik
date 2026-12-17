import assert from 'node:assert/strict'
import test from 'node:test'
import { legacyJourney, legacyPaths } from '../src/content/legacy.ts'
import { cmsCatalog } from '../src/content/cms-catalog.ts'

test('setiap jalur LEGACY memiliki tiga langkah dan teks publik yang dapat diedit di CMS', () => {
  assert.deepEqual(legacyPaths.map(path => path.id), ['funding', 'production', 'strategy'])
  for (const path of legacyPaths) {
    assert.equal(path.steps.length, 3)
    for (const text of [path.title, path.description, ...path.tags, ...path.steps.flatMap(step => Object.values(step))]) {
      assert.equal(cmsCatalog.LEGACY[text], 'text', text)
    }
  }
  for (const text of Object.values(legacyJourney)) assert.equal(cmsCatalog.LEGACY[text], 'text', text)
  assert.match(legacyJourney.note, /bukan pemberian dana langsung/)
  assert.match(legacyJourney.status, /Belum dikirim/)
})
