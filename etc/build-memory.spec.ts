import { describe, expect, test } from 'vitest'
import { releaseWrittenFiles, skipServerSearchIndex } from './build-memory'

describe('build memory', () => {
  test('leaves the search index out of the server bundle only', () => {
    const { load } = skipServerSearchIndex()

    expect(load('/@localSearchIndex', { ssr: true })).toBe('export default {}')
    expect(load('/@localSearchIndex', { ssr: false })).toBeUndefined()
    expect(load('/@localSearchIndex')).toBeUndefined()
    expect(load('/src/index.md', { ssr: true })).toBeUndefined()
  })

  test('drops written contents and keeps what the page renderer reads', () => {
    const page = {
      type: 'chunk' as const,
      code: 'export default 1',
      modules: { 'index.md': {} },
      fileName: 'assets/index.md.js',
      facadeModuleId: '/src/index.md',
      imports: ['assets/chunks/framework.js'],
    }
    const style = { type: 'asset' as const, source: 'a{}', fileName: 'assets/style.css' }

    releaseWrittenFiles().writeBundle.handler({}, { page, style })

    expect(page).toEqual({
      type: 'chunk',
      code: '',
      modules: {},
      fileName: 'assets/index.md.js',
      facadeModuleId: '/src/index.md',
      imports: ['assets/chunks/framework.js'],
    })
    expect(style).toEqual({ type: 'asset', source: '', fileName: 'assets/style.css' })
  })
})
