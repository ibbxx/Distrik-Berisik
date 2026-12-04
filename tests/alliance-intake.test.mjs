import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { intakeConsentVersion, postgresIntakeConsentVersion, validateIntake } from '../src/lib/alliance-intake.ts'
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
