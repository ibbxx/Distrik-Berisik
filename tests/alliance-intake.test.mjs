import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { intakeConsentVersion, liveIntakeConsentVersion, postgresIntakeConsentVersion, validateIntake } from '../src/lib/alliance-intake.ts'
import { createIntakeMiddleware } from '../server/intake-http.ts'
import { Readable } from 'node:stream'
import { openIntakeStore } from '../server/intake-store.ts'

const fields = { Nama: ' Contoh QA ', Email: 'qa@example.test', Segmen: 'Creator', Level: 'Growing' }
const application = {
  kind: 'application', requestId: randomUUID(), consentVersion: intakeConsentVersion,
  fields: { ...fields, Kota: 'Jakarta', 'Tautan karya': 'https://example.test/karya', Kebutuhan: 'Pendampingan', Motivasi: 'Belajar' }
}

test('validasi aplikasi dan permintaan sesi sebelum menyimpan', () => {
  assert.equal(validateIntake(application).data.name, 'Contoh QA')
  assert.equal(validateIntake({ ...application, consentVersion: undefined }), null)
  assert.equal(validateIntake(application, postgresIntakeConsentVersion), null)
  assert.equal(validateIntake({ ...application, consentVersion: postgresIntakeConsentVersion }, postgresIntakeConsentVersion).data.name, 'Contoh QA')
  assert.equal(validateIntake({ ...application, fields: { ...application.fields, Nama: ' ' } }), null)
  assert.equal(validateIntake({ ...application, fields: { ...application.fields, Email: 'email-tidak-valid' } }), null)
  assert.equal(validateIntake({ ...application, fields: { ...application.fields, 'Tautan karya': 'file:///contoh' } }), null)

  const session = {
    kind: 'session', requestId: randomUUID(), consentVersion: intakeConsentVersion,
    fields: { ...fields, Segmen: 'Media', Format: '', Kebutuhan: 'Develop Our Team', 'Catatan tambahan': '' }
  }
  assert.equal(validateIntake(session).data.sessionType, 'Institutional Discovery Session')
  assert.equal(validateIntake({ ...session, fields: { ...session.fields, Format: 'Podcast' } }), null)
  assert.equal(validateIntake({ ...session, fields: { ...session.fields, Kebutuhan: 'Find My People' } }), null)
})

test('tanda terima konsisten saat retry dan antrean dapat ditinjau setelah dibuka ulang', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'distrik-intake-test-'))
  const path = join(directory, 'submissions.sqlite')
  let store = await openIntakeStore(path)
  try {
    const submission = validateIntake(application)
    const first = store.submit(submission)
    assert.equal(first.created, true)
    assert.equal(first.status, 'pending')
    assert.deepEqual(store.submit(submission), { ...first, created: false })
    assert.equal(store.submit({ ...submission, data: { ...submission.data, motivation: 'Berubah' } }), null)
    assert.equal(store.list().length, 1)
    assert.equal(Object.hasOwn(store.list()[0], 'data'), false)
    assert.equal(store.update(first.reference, 'in_review'), true)
    store.close()
    store = await openIntakeStore(path)
    const reviewed = store.find(first.reference)
    assert.equal(reviewed.status, 'in_review')
    assert.equal(reviewed.consentVersion, intakeConsentVersion)
    assert.equal(reviewed.data.email, 'qa@example.test')
    assert.equal(store.submit(submission).status, 'in_review')
  } finally {
    store.close()
    rmSync(directory, { recursive: true, force: true })
  }
})

test('penerimaan dukungan live memeriksa origin, topik, dan persetujuan', async () => {
  const submit = test.mock.fn(async () => ({ reference: randomUUID(), status: 'pending', created: true }))
  const handler = createIntakeMiddleware({ submit }, 'live', 'https://district.test')
  const body = {
    kind: 'support', requestId: randomUUID(), consentVersion: liveIntakeConsentVersion,
    fields: { Nama: 'Editor QA', Email: 'qa@example.test', Topik: 'Kemitraan', Catatan: 'Diskusi peluang kerja sama.' }
  }
  async function post(payload, origin = 'https://district.test') {
    const request = Object.assign(Readable.from([Buffer.from(JSON.stringify(payload))]), {
      url: '/api/alliance-intake', method: 'POST', headers: { origin, 'content-type': 'application/json' }
    })
    let code
    await handler(request, { writeHead(status) { code = status }, end() {} }, assert.fail)
    return code
  }
  assert.equal(await post(body, 'https://unrelated.test'), 403)
  assert.equal(await post({ ...body, consentVersion: intakeConsentVersion }), 422)
  assert.equal(await post({ ...body, fields: { ...body.fields, Topik: 'Lainnya' } }), 422)
  assert.equal(await post({ ...body, fields: { ...body.fields, website: 'spam' } }), 422)
  assert.equal(await post(body), 201)
  assert.equal(submit.mock.calls.length, 1)
  assert.equal(submit.mock.calls[0].arguments[0].data.topic, 'Kemitraan')
  const contact = { ...body, kind: 'contact', source: '/contact', fields: { ...body.fields, Topik: 'Pertanyaan program' } }
  assert.equal(await post({ ...contact, fields: { ...contact.fields, Topik: 'Pendanaan misi' } }), 422)
  assert.equal(await post({ ...body, fields: { ...body.fields, Topik: 'Pertanyaan program' } }), 422)
  assert.equal(await post(contact), 201)
  assert.equal(submit.mock.calls[1].arguments[0].data.source, '/contact')
  for (const topic of ['Minat program', 'Newsletter']) {
    assert.equal(await post({ ...contact, requestId: randomUUID(), fields: { ...contact.fields, Topik: topic } }), 201)
    assert.equal(submit.mock.calls.at(-1).arguments[0].data.topic, topic)
  }
})

test('brief LEGACY menyimpan jalur proyek, deskripsi, dan asal setelah kiriman valid', async () => {
  const payload = {
    kind: 'support', requestId: randomUUID(), source: '/', consentVersion: liveIntakeConsentVersion,
    fields: { Nama: 'Studio QA', Email: 'qa@example.test', Topik: 'Brief proyek LEGACY', 'Jalur LEGACY': 'production', Catatan: 'Membuat kampanye literasi' }
  }
  const accepted = validateIntake(payload, liveIntakeConsentVersion)
  assert.equal(accepted.data.legacyPath, 'production')
  assert.equal(accepted.data.source, '/')
  assert.equal(accepted.data.notes, 'Membuat kampanye literasi')
  assert.equal(validateIntake({ ...payload, fields: { ...payload.fields, 'Jalur LEGACY': 'lainnya' } }, liveIntakeConsentVersion), null)
  assert.equal(validateIntake({ ...payload, fields: { ...payload.fields, Catatan: 'a'.repeat(801) } }, liveIntakeConsentVersion), null)
  assert.equal(validateIntake({ ...payload, source: 'https://example.test/private' }, liveIntakeConsentVersion).data.source, undefined)
  assert.equal(validateIntake(payload), null)

  const reference = randomUUID()
  const submit = test.mock.fn(async () => ({ reference, status: 'pending', created: true }))
  const handler = createIntakeMiddleware({ submit }, 'live', 'https://district.test')
  const request = Object.assign(Readable.from([Buffer.from(JSON.stringify(payload))]), {
    url: '/api/alliance-intake', method: 'POST', headers: { origin: 'https://district.test', 'content-type': 'application/json' }
  })
  let result
  await handler(request, {
    writeHead(status) { assert.equal(status, 201) },
    end(body) { result = JSON.parse(body) }
  }, assert.fail)
  assert.deepEqual(result, { reference, status: 'pending' })
  assert.deepEqual(submit.mock.calls[0].arguments[0], accepted)
})
