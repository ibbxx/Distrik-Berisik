import assert from 'node:assert/strict'
import test from 'node:test'
import {
  emptyPathDraft, getPathQuestion, getPathResult, pathRecommendations, restorePathDraft, roadmaps, updatePathAnswer
} from '../src/content/blueprint.ts'

test('kebutuhan mengalahkan level dan format dalam rekomendasi', () => {
  const cases = [
    [['Creator', 'Starter', 'Podcast', 'Explore Global Opportunities'], pathRecommendations.exchange, roadmaps.podcast, 'Discovery Session'],
    [['Journalist', 'Established', 'News Reporting', 'Find My People'], pathRecommendations.alliance, roadmaps.general, 'Strategic Conversation'],
    [['Media', 'Starter', 'Podcast Media', 'Explore Global Opportunities'], pathRecommendations.exchange, roadmaps.media, 'Institutional Discovery Session'],
    [['Media', 'Growing', null, 'Develop Our Team'], pathRecommendations.institutional, roadmaps.media, 'Institutional Discovery Session'],
    [['Media', 'Established', 'Digital-native Media', 'Collaborate'], pathRecommendations.partnership, roadmaps.media, 'Institutional Discovery Session'],
    [['Creator', 'Growing', 'Long-form Video', 'Improve My Skills'], pathRecommendations.cjdp, roadmaps.general, 'Development Session'],
    [['Journalist', 'Established', 'News Reporting', 'Contribute'], pathRecommendations.contribute, roadmaps.general, 'Strategic Conversation'],
    [['Creator', 'Starter', 'News Reporting', 'Get Started'], pathRecommendations.starter, roadmaps.reporting, 'Discovery Session']
  ]

  for (const [answers, recommendation, roadmap, session] of cases) {
    const result = getPathResult(answers)
    assert.equal(result.recommendation, recommendation, answers.join(' / '))
    assert.equal(result.roadmap, roadmap)
    assert.equal(result.session.title, session)
  }
})

test('perubahan segmen membuang format dan kebutuhan serta mempertahankan level', () => {
  const draft = { step: 0, answers: ['Creator', 'Growing', 'Podcast', 'Find My People'] }
  assert.deepEqual(updatePathAnswer(draft, 'Creator'), draft)
  assert.deepEqual(updatePathAnswer(draft, 'Media').answers, ['Media', 'Growing'])
  assert(getPathQuestion(2, 'Media').options.includes('Podcast Media'))
  assert(!getPathQuestion(2, 'Media').options.includes('Podcast'))
})

test('pemulihan sesi menerima format dilewati dan menolak jawaban atau progres yang tidak valid', () => {
  const valid = { step: 4, answers: ['Media', 'Growing', null, 'Collaborate'] }
  assert.deepEqual(restorePathDraft(JSON.stringify(valid)), valid)
  for (const invalid of [
    { step: 5, answers: valid.answers },
    { step: 3, answers: ['Media', 'Growing'] },
    { step: 4, answers: ['Media', 'Growing', 'Podcast', 'Find My People'] },
    { step: 4, answers: ['Media', 'Growing', 'Podcast Media', null] },
    { step: 0, answers: [false] }
  ]) {
    assert.equal(restorePathDraft(JSON.stringify(invalid)), emptyPathDraft)
  }
  assert.equal(restorePathDraft('{'), emptyPathDraft)
})
