import assert from 'node:assert/strict'
import test from 'node:test'
import { dnaQuestions, emptyDnaDraft, restoreDnaDraft, scoreCreatorDna } from '../src/content/creator-dna.ts'

const roles = ['Investigator', 'Explainer', 'Commentator']

test('skor memakai enam jawaban dan mengidentifikasi tiap peran dominan', () => {
  assert.equal(dnaQuestions.length, 6)
  for (const role of roles) {
    const result = scoreCreatorDna(Array(6).fill(role))
    assert.deepEqual(result.leading, [role])
    assert.deepEqual(result.scores.map(score => score.percent), roles.map(item => item === role ? 100 : 0))
  }
})

test('seri dua atau tiga peran ditentukan dari poin dan persentase dibulatkan', () => {
  const pair = scoreCreatorDna(['Investigator', 'Explainer', 'Investigator', 'Explainer', 'Investigator', 'Explainer'])
  assert.deepEqual(pair.leading, ['Investigator', 'Explainer'])
  assert.deepEqual(pair.scores.map(score => score.percent), [50, 50, 0])

  const triple = scoreCreatorDna([...roles, ...roles])
  assert.deepEqual(triple.leading, roles)
  assert.deepEqual(triple.scores.map(score => score.percent), [33, 33, 33])

  const mixed = scoreCreatorDna([...roles, 'Commentator', 'Commentator', 'Commentator'])
  assert.deepEqual(mixed.leading, ['Commentator'])
  assert.deepEqual(mixed.scores.map(score => score.percent), [17, 17, 67])
})

test('pemulihan sesi menerima progres yang valid dan mengabaikan data yang rusak', () => {
  const draft = { step: 2, answers: ['Investigator', 'Commentator', 'Explainer'] }
  assert.deepEqual(restoreDnaDraft(JSON.stringify(draft)), draft)
  for (const invalid of [
    { step: 6, answers: draft.answers },
    { step: -1, answers: draft.answers },
    { step: 0, answers: ['__proto__'] },
    { step: 1, answers: [true] }
  ]) {
    assert.equal(restoreDnaDraft(JSON.stringify(invalid)), emptyDnaDraft)
  }
  assert.equal(restoreDnaDraft('{'), emptyDnaDraft)
})
