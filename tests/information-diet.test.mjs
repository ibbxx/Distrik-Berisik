import assert from 'node:assert/strict'
import test from 'node:test'
import { estimateInformationDiet } from '../src/content/blueprint.ts'

test('menghitung estimasi dari nilai awal, batas, serta durasi desimal', () => {
  for (const [hours, share, expectedHours] of [
    [5, 40, 730], [0, 100, 0], [16, 0, 0], [16, 100, 5840], [7.5, 35, 958.125]
  ]) {
    assert.deepEqual(estimateInformationDiet(hours, share), {
      annualHours: expectedHours,
      annualDays: expectedHours / 24
    })
  }
})
