import assert from 'node:assert/strict'
import test from 'node:test'
import { adminSection } from '../src/content/admin-navigation.ts'
test('login dan tautan lama membuka halaman yang masih tersedia', () => {
 for (const search of ['', '?section=overview', '?section=records', '?section=unknown']) assert.equal(adminSection(search), 'pages')
 assert.equal(adminSection('?section=media'), 'settings')
 for (const section of ['pages', 'intake', 'settings', 'publish']) assert.equal(adminSection('?section=' + section), section)
})
