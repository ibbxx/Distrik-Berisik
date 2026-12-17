import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { Readable } from 'node:stream'
import test from 'node:test'
import { createCmsRequestHandler } from '../server/cms-server.ts'
import { validatePublication } from '../server/cms-store.ts'
import { cmsSchema } from '../src/content/cms-schema.ts'
import { mediaUrl, seedCms } from '../src/content/cms.ts'
import { writeTarget } from '../src/content/visual-target.ts'
import { writeSiteList } from '../src/content/site-lists.ts'

test('perubahan visual bertahan di draf dan baru disajikan publik setelah terbit', async () => {
  let release = { id: randomUUID(), snapshot: structuredClone(seedCms) }
  const firstRelease = release
  let draft = { revision: 1, releaseId: release.id, draft: structuredClone(seedCms) }
  let lookups = 0
  let downloads = 0
  const store = {
    authorize: async actor => actor === 'editor',
    draft: async () => structuredClone(draft),
    publicVersion: async () => { lookups++; return structuredClone(release) },
    saveDraft: async (revision, snapshot) => {
      assert.equal(revision, draft.revision)
      draft = { ...draft, revision: revision + 1, draft: cmsSchema.parse(snapshot) }
      return structuredClone(draft)
    },
    publish: async (_actor, { releaseId, revision, restoreId }) => {
      assert.equal(releaseId, release.id)
      assert.equal(revision, draft.revision)
      if (restoreId) assert.equal(restoreId, firstRelease.id)
      const snapshot = restoreId ? firstRelease.snapshot : draft.draft
      validatePublication(snapshot, [])
      release = { id: randomUUID(), snapshot: structuredClone(snapshot) }
      return { id: release.id }
    },
    cleanupCandidates: async () => [],
  }
  const services = {
    identify: async token => token === 'fixture' ? 'editor' : null,
    previewUrls: async ids => Object.fromEntries(ids.map(id => [id, '/preview-photo/' + id])),
    download: async () => { downloads++; return new Blob(['photo']) },
  }
  const handle = await createCmsRequestHandler({
    origin: 'http://localhost', store, services,
    template: '<html lang="id"><head><title>DB</title></head><body></body></html>',
  })
  function request(url, method = 'GET', json, extraHeaders = {}) {
    return new Promise(resolve => {
      const headers = { authorization: 'Bearer fixture', 'content-type': 'application/json', ...extraHeaders }
      const req = Object.assign(Readable.from(json ? [Buffer.from(JSON.stringify(json))] : []), { url, method, headers })
      let status, responseHeaders
      handle(req, {
        setHeader() {}, writeHead(code, headers) { status = code; responseHeaders = headers },
        end(body) { resolve({ status, body, headers: responseHeaders }) }
      })
    })
  }

  const assetId = randomUUID()
  const photo = { assetId, alt: 'Dokumentasi riset', caption: '', credit: '', creditUrl: '', x: 40, y: 60 }
  let snapshot = writeTarget(seedCms, { kind: 'photo', slot: 'home-story' }, photo)
  snapshot = writeTarget(snapshot, { kind: 'copy', group: 'Creator DNA', initial: 'Telusuri fakta' }, 'Periksa bukti')
  snapshot = writeSiteList(snapshot, 'tools', [{ id: 'tool-1', title: 'Pemetaan liputan uji', description: 'Susun sumber', action: 'Buka', href: '/tools/quality-check' }])
  snapshot = writeTarget(snapshot, { kind: 'copy', group: 'Home', initial: 'Creators ' }, 'Kreator Uji')
  assert.equal((await request('/api/admin/draft', 'PUT', { revision: 1, snapshot })).status, 200)
  const reloaded = JSON.parse((await request('/api/admin/draft')).body)
  assert.equal(reloaded.revision, 2)
  assert.equal(reloaded.draft.copy['Creator DNA']['Telusuri fakta'], 'Periksa bukti')
  assert.equal(JSON.parse((await request('/api/admin/preview')).body).images[assetId], '/preview-photo/' + assetId)
  const media = '/api/admin/media?scope=draft'
  assert.equal((await request(media, 'GET', undefined, { authorization: '' })).status, 401)
  assert.deepEqual(JSON.parse((await request(media)).body), { images: { [assetId]: '/preview-photo/' + assetId } })
  assert.doesNotMatch((await request('/tools/creator-dna')).body, /Periksa bukti/)
  assert.doesNotMatch((await request('/')).body, /Pemetaan liputan uji/)
  assert.doesNotMatch((await request('/', 'GET', undefined, { authorization: '' })).body, /Kreator Uji/)
  assert.equal((await request(mediaUrl(assetId))).status, 404)

  assert.equal((await request('/api/admin/publish', 'POST', { releaseId: release.id, revision: reloaded.revision })).status, 201)
  assert.match((await request('/tools/creator-dna')).body, /Periksa bukti/)
  assert.match((await request('/')).body, /Pemetaan liputan uji/)
  assert.match((await request('/tools')).body, /Pemetaan liputan uji/)
  assert.doesNotMatch((await request('/about')).body, /Pemetaan liputan uji/)
  const publicHome = await request('/', 'GET', undefined, { authorization: '' })
  assert.equal(publicHome.status, 200)
  assert.match(publicHome.body, /Kreator Uji/)
  const beforeLookups = lookups
  const [photoResponse, thumbnail] = await Promise.all([request(mediaUrl(assetId)), request(mediaUrl(assetId, 480))])
  assert.equal(lookups, beforeLookups + 1)
  assert.equal(photoResponse.status, 200)
  assert.equal(thumbnail.status, 200)
  assert.notEqual(photoResponse.headers.ETag, thumbnail.headers.ETag)
  const headers = { 'if-none-match': '"other", W/' + photoResponse.headers.ETag }
  const beforeDownloads = downloads
  const unchanged = await request(mediaUrl(assetId), 'GET', undefined, headers)
  assert.equal(unchanged.status, 304)
  assert.equal(unchanged.body, undefined)
  assert.equal(downloads, beforeDownloads)

  assert.equal((await request('/api/admin/publish', 'POST', {
    releaseId: release.id, revision: reloaded.revision, restoreId: firstRelease.id
  })).status, 201)
  assert.doesNotMatch((await request('/')).body, /Pemetaan liputan uji/)
  assert.equal((await request(mediaUrl(assetId), 'GET', undefined, headers)).status, 404)
  assert.equal(downloads, beforeDownloads)

  const archived = structuredClone(firstRelease.snapshot)
  archived.collections.programs.find(entry => entry.slug === 'fellowship').archived = true
  release = { id: randomUUID(), snapshot: archived }
  const retired = await request('/programs/fellowship?source=menu')
  assert.equal(retired.status, 302)
  assert.equal(retired.headers.Location, '/programs?source=menu')
  assert.equal((await request('/programs/tidak-dikenal')).status, 404)
  assert.doesNotMatch((await request('/sitemap.xml')).body, /programs\/fellowship/)
})
