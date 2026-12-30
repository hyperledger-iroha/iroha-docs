import { expect, test } from 'vitest'
import { requestError, RequestFailure } from '../.vitepress/theme/request-error'
import { TRANSLATED_LOCALES } from './locales'

test.each(TRANSLATED_LOCALES)('localizes request errors in $key and preserves diagnostics', ({ key }) => {
  const display = (cause: unknown) => requestError(key, 'openapi.json', cause)
  const status = new RequestFailure({ status: 503 })
  const timeout = new RequestFailure({ timeoutMs: 10000 })
  const malformed = new RequestFailure('format')
  for (const cause of [status, timeout, malformed, new TypeError('Failed to fetch')]) {
    expect(display(cause)).not.toBe(requestError('root', 'openapi.json', cause))
    expect(display(cause)).toContain('openapi.json')
  }
  expect(display(status)).toContain('HTTP 503')
  expect(display(timeout)).toContain('10 s')
  expect(display(malformed)).toBe(display(new SyntaxError()))
})

test('falls back to English for an unknown locale', () => {
  expect(requestError('unknown', 'compat-matrix.json', null)).toContain('Unable to load')
})
