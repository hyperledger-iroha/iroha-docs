import { describe, expect, it, vi } from 'vitest'
import { TRANSLATED_LOCALES } from '../../../etc/locales'
import { GRAPHIC_LABELS } from './label-translations'
import { ENGLISH_LABELS } from './labels'

vi.mock('vitepress', () => ({ useData: vi.fn() }))

describe('graphic labels', () => {
  it('has labels for exactly the maintained locales', () => {
    expect(Object.keys(GRAPHIC_LABELS).sort()).toEqual(TRANSLATED_LOCALES.map(({ key }) => key).sort())
  })

  it.each(Object.entries(GRAPHIC_LABELS))('translates every label to %s', (_locale, labels) => {
    expect(Object.keys(labels)).toEqual(Object.keys(ENGLISH_LABELS))
    for (const label of Object.values(labels)) expect(label.trim()).not.toBe('')
  })
})
