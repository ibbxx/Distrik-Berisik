import assert from 'node:assert/strict'
import test from 'node:test'
import { releaseChanges } from '../src/content/admin-release.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'
import { cmsMedia, seedCms } from '../src/content/cms.ts'
import { getSiteList, qualityChecks, writeSiteList } from '../src/content/site-lists.ts'
import { readTarget, writeTarget } from '../src/content/visual-target.ts'
import { validatePublication } from '../server/cms-store.ts'

test('penyuntingan daftar mempertahankan teks lama, ID, dan daftar yang sengaja dikosongkan', () => {
  const old = { ...seedCms, copy: { 'Quality Check': { Accuracy: 'Ketepatan' } } }
  const criteria = getSiteList(old, 'quality')
  const target = { kind: 'list-item', list: 'quality', field: 'title', id: criteria[1].id }
  const edited = writeTarget(old, target, 'Ketepatan')
  assert.equal(readTarget(edited, target), 'Ketepatan')
  assert.equal(getSiteList(edited, 'quality')[0].title, 'Ketepatan')
  assert.deepEqual([...qualityChecks(edited, ['Accuracy', criteria[1].id, 'sudah-dihapus'])], [criteria[0].id, criteria[1].id])
  const reordered = writeSiteList(edited, 'quality', [...getSiteList(edited, 'quality')].reverse())
  assert.deepEqual([...qualityChecks(reordered, ['Accuracy', criteria[1].id])], [criteria[1].id, criteria[0].id])
  assert.deepEqual(getSiteList(cmsSchema.parse(writeSiteList(old, 'quality', [])), 'quality'), [])
  assert.ok(releaseChanges(reordered, old).some(change => change.label === 'Urutan diperbarui'))
})

test('kartu alat divalidasi dan dilaporkan saat ditambah atau dilepas', () => {
  const tool = { id: 'tool-1', title: 'Pemetaan liputan', description: 'Susun sumber', action: 'Buka', href: '/tools/quality-check' }
  const draft = cmsSchema.parse(writeSiteList(seedCms, 'tools', [tool]))
  assert.doesNotThrow(() => validatePublication(draft, []))
  assert.ok(releaseChanges(draft, seedCms).some(change => change.label === 'Ditambahkan · Pemetaan liputan'))
  assert.ok(releaseChanges(seedCms, draft).some(change => change.label === 'Dilepas · Pemetaan liputan'))
  assert.throws(() => validatePublication(writeSiteList(seedCms, 'tools', [{ ...tool, href: '/tidak-ada' }]), []), /Tautan internal/)
  assert.equal(cmsSchema.safeParse(writeSiteList(seedCms, 'tools', [{ ...tool, href: 'javascript:alert(1)' }])).success, false)
  assert.equal(cmsSchema.safeParse(writeSiteList(seedCms, 'tools', [tool, tool])).success, false)
})

test('foto roster memakai ID profil walau urutan berubah', () => {
  const item = getSiteList(seedCms, 'executive')[0]
  const photo = { assetId: '00000000-0000-4000-8000-000000000001', alt: 'Potret profil', caption: '', credit: '', creditUrl: '', x: 50, y: 50 }
  const old = { ...seedCms, photos: { ['people-' + item.id]: photo } }
  const reordered = writeSiteList(old, 'executive', [...getSiteList(old, 'executive')].reverse())
  const last = getSiteList(reordered, 'executive').at(-1)
  assert.equal(last.id, item.id)
  assert.equal(reordered.photos['people-' + last.id], photo)
  assert.deepEqual(cmsMedia(cmsSchema.parse(reordered)), [photo])
})
