import { afterEach, expect, test, vi } from 'vitest'
import { copyCode } from '../.vitepress/theme/copy-code'

afterEach(() => {
  vi.unstubAllGlobals()
})

test('copies the command verbatim and reports success', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const command = 'generate --input openapi.json'
  expect(await copyCode(command)).toBe('copied')
  expect(writeText).toHaveBeenCalledWith(command)
})

test('reports a missing clipboard API', async () => {
  vi.stubGlobal('navigator', {})
  expect(await copyCode('generate')).toBe('copyFailed')
})

test('reports denied clipboard access without exposing the browser error', async () => {
  const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'))
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  expect(await copyCode('generate')).toBe('copyFailed')
})
