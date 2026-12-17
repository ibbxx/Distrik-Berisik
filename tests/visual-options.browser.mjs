import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

assert(process.env.PINCHTAB_SESSION, 'Set a dedicated PINCHTAB_SESSION')
const run = (...args) => execFileSync('pinchtab', args, { encoding: 'utf8', timeout: 25000 }).trim()
const ref = (role, name) => {
  const until = Date.now() + 8000
  do {
    const line = run('snap').split('\n').find(row => row.includes(`:${role} "${name}"`))
    const id = line?.match(/^e\d+/)?.[0]
    if (id) return id
  } while (Date.now() < until)
  assert.fail(`Missing ${role} "${name}"`)
}

run('nav', 'http://127.0.0.1:5173/tests/fixtures/admin-workspace.html?section=pages')
run('wait', '.admin-page-cards')
run('fill', 'input[type=search]', 'Discovery Sessions')
run('click', '.admin-page-cards button')
run('select', 'select', '/alliance/discovery-session')

run('click', ref('button', 'Sunting pilihan · Segmen'))
run('fill', ref('textbox', 'Creator'), 'Kreator uji')
run('click', ref('button', '← Kembali ke halaman'))

run('set', 'viewport', '390', '844')
run('click', ref('button', 'Sunting pilihan · Format karya'))
run('fill', ref('textbox', 'Podcast'), 'Podcast uji')
assert(ref('textbox', 'Independent Publisher'))
const panel = run('box', '.admin-visual-panel')
assert(Number(panel.match(/right:([\d.]+)/)?.[1]) <= 391, panel)
run('click', ref('button', '← Kembali ke halaman'))

run('click', ref('button', 'Jelajah'))
run('select', ref('combobox', 'Segmen'), 'Creator')
assert(ref('option', 'Kreator uji'))
run('select', ref('combobox', 'Format karya (opsional)'), 'Podcast')
assert(ref('option', 'Podcast uji'))
assert.equal(run('value', ref('combobox', 'Format karya (opsional)')), 'Podcast')
run('select', ref('combobox', 'Segmen'), 'Media')
assert(ref('option', 'Mainstream Media'))
assert.equal(run('value', ref('combobox', 'Jenis media (opsional)')), '')
run('click', '.admin-savebar .admin-primary')
assert(run('text', '.admin-savebar').includes('Draf tersimpan'))

run('click', ref('button', '← Semua halaman'))
run('fill', 'input[type=search]', 'LEGACY')
run('click', '.admin-page-cards button')
run('click', ref('button', 'Sunting pilihan · Kebutuhan'))
run('fill', ref('textbox', 'Cari Pendanaan & Dukungan'), 'Cari mitra pendanaan')
run('click', ref('button', '← Kembali ke halaman'))
run('click', ref('button', 'Jelajah'))
assert(ref('option', 'Cari mitra pendanaan'))
assert.equal(run('value', ref('combobox', 'Kebutuhan')), 'funding')
run('click', ref('button', 'Sunting'))
run('click', ref('button', 'Kelola menu footer'))
assert(run('text', '.admin-workspace').includes('Menu bawah (footer)'))
console.log('PASS: dropdown labels, dependent options, unchanged internal values, and saving the mock draft.')
