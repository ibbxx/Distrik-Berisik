import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { dnaQuestions } from '../src/content/creator-dna.ts'

assert(process.env.PINCHTAB_SESSION, 'Set a dedicated PINCHTAB_SESSION')
const run = (...args) => execFileSync('pinchtab', args, { encoding: 'utf8', timeout: 25000 }).trim()
const origin = 'http://127.0.0.1:5173'
const fixture = origin + '/tests/fixtures/admin-workspace.html?section=pages'
const ref = (snap, text) => {
  const result = snap.split('\n').find(line => line.includes(text))?.match(/^e\d+/)?.[0]
  assert(result, 'Missing: ' + text)
  return result
}

function snapshotWith(text) {
  const until = Date.now() + 8000
  do {
    const snap = run('snap')
    if (snap.includes(text)) return snap
  } while (Date.now() < until)
  assert.fail('Missing after navigation: ' + text)
}

run('set', 'viewport', '1440', '900')
run('nav', fixture)
run('wait', '.admin-page-cards')
run('fill', 'input[type=search]', 'Creator DNA')
run('click', '.admin-page-cards button')
run('select', 'select', '/tools/creator-dna')
run('wait', '.admin-visual iframe')
snapshotWith(dnaQuestions[0].question)
run('click', '.admin-visual-toolbar button[aria-label="Jelajah"]')
let snap = run('snap')
run('click', ref(snap, 'radio "Telusuri fakta"'))
snap = run('snap')
run('click', ref(snap, 'button "Lanjutkan"'))
const secondQuestion = dnaQuestions[1].question
snapshotWith(secondQuestion)
run('click', '.admin-visual-toolbar button[aria-label="Sunting"]')
snap = run('snap')
run('click', ref(snap, 'heading "' + secondQuestion + '"'))
assert.equal(run('count', '.admin-visual-panel textarea'), '1')
run('fill', '.admin-visual-panel textarea', 'Pertanyaan setelah disunting')
assert(run('snap').includes('Pertanyaan setelah disunting'))
run('click', '.admin-savebar .admin-primary')
assert(run('text', '.admin-savebar').includes('Draf tersimpan'))

run('nav', origin + '/people')
run('wait', '#people-tab-executive')
run('click', '#people-tab-executive')
run('wait', '#people-executive:not([hidden])')
assert.match(run('text', '#people-executive'), /Founder & CEO/i)
run('nav', origin + '/100-voices')
run('wait', '.voice-seats')
assert(run('text', '.voice-seats').includes('10'))
run('nav', origin + '/creator-network')
run('wait', 'main .db-status')
assert(run('snap').includes('Kenali Alliance'))
assert(run('text', 'main').includes('Belum ada profil kreator yang diterbitkan.'))
console.log('PASS: subpage selection, quiz interaction in the visual editor, editing and saving the next question, people and directory states.')
