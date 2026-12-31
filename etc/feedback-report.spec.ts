import { test, expect } from 'vitest'
import { feedbackReport } from './feedback-report'
test('groups ratings, issues and suggestions without exposing reporter details', () => {
  const location = { pathname: '/ja/get-started/explore.html?example=private' }
  const summary = feedbackReport([
    { location: { pathname: '/guide/' }, kind: 'suggestion', feedback: 'private' },
    { location, kind: 'other', feedback: 'rating:helpful' },
    { location, kind: 'other', feedback: 'rating:unhelpful' },
    { location, kind: 'bug', contact: 'private' },
    { location: { pathname: '/iroha-docs/ja/get-started/explore.html' }, kind: 'bug' },
    { location: { pathname: '/no-such-page.html' }, kind: 'bug' },
    null,
  ])
  expect(summary.skipped).toBe(2)
  expect(summary.pages).toHaveLength(2)
  expect(summary.pages[0]).toMatchObject({ source: '/ja/get-started/explore.md', bug: 2, helpful: 1, unhelpful: 1 })
  expect(summary.pages[1].suggestion).toBe(1)
  expect(JSON.stringify(summary)).not.toContain('private')
})
