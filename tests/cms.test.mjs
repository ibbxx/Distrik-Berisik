import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import { cmsPublicPaths, newEntry, resolveCmsRoute, seedCms } from '../src/content/cms.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'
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
