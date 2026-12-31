import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { ALL_LOCALES } from '../../../etc/locales'
import { TORII_LABELS } from './torii-labels'
import { CONFIG_LABELS } from './config-labels'
import { codeSegments, groupSettings, isConfigReference } from './config-settings'
import { MATRIX_LABELS } from './matrix-labels'
import { hasRecordedResults } from './matrix-results'
import { generatorCommand, generatorTargets } from './torii-generator'

describe('reference components', () => {
  test.each(ALL_LOCALES)('provides complete labels for $key', ({ key }) => {
    for (const labels of [TORII_LABELS, MATRIX_LABELS, CONFIG_LABELS]) {
      expect(Object.keys(labels[key])).toEqual(Object.keys(labels.root))
      for (const text of Object.values(labels[key])) expect(text.trim()).not.toBe('')
    }
    expect(new Set([MATRIX_LABELS[key].passed, MATRIX_LABELS[key].failed, MATRIX_LABELS[key].missing]).size).toBe(3)
  })

  test('shows an empty state until there is evidence of a pass or failure', () => {
    expect(hasRecordedResults([])).toBe(false)
    expect(hasRecordedResults([{ results: ['no-data', 'no-data'] }])).toBe(false)
    expect(hasRecordedResults([{ results: ['no-data', 'failed'] }])).toBe(true)
    expect(hasRecordedResults([{ results: ['ok', 'no-data'] }])).toBe(true)
  })

  test('filters node settings by every word and groups them by table', () => {
    const settings = [
      { path: 'chain', type: 'string', default: 'required', env: 'CHAIN' },
      { path: 'torii.address', type: 'socket address', default: 'required', doc: 'Listening address.' },
      { path: 'torii.peers[].key', type: 'string', default: 'none', doc: 'Peer key.' },
    ]
    expect(groupSettings(settings, '').map(({ name, settings }) => [name, settings.length])).toEqual([
      ['', 1],
      ['torii', 2],
    ])
    expect(groupSettings(settings, 'TORII listening')).toEqual([{ name: 'torii', settings: [settings[1]] }])
    expect(groupSettings(settings, 'torii chain')).toEqual([])
    expect(isConfigReference({ settings })).toBe(true)
    expect(isConfigReference({ settings: [{ path: 'chain' }] })).toBe(false)
    expect(codeSegments('Use `file` here')).toEqual([
      { text: 'Use ', code: false },
      { text: 'file', code: true },
      { text: ' here', code: false },
    ])
  })

  // Execute exactly what Copy command returns with local stand-ins for Node and pnpm.
  // A shell syntax check alone would miss a line break that detaches -i from generate.
  test.skipIf(process.platform === 'win32').each(generatorTargets)(
    'runs one complete $id generator command',
    (target) => {
      const cwd = mkdtempSync(join(tmpdir(), 'iroha-docs-generator-'))
      try {
        const endpoint = "https://example.test/team's-node"
        const input = [
          'node() { printf "{}"; }',
          'pnpm() { printf "%s\\n" "$TORII_URL" "$@"; }',
          generatorCommand(endpoint, target),
        ].join('\n')
        const output = execFileSync('/bin/sh', ['-e'], { input, cwd, encoding: 'utf8', env: { PATH: '' } })
        expect(output.trim().split('\n')).toEqual([
          endpoint,
          'dlx',
          '@openapitools/openapi-generator-cli',
          'generate',
          '-i',
          'iroha-torii.openapi.json',
          '-g',
          target.id,
          '-o',
          target.output,
        ])
      } finally {
        rmSync(cwd, { recursive: true, force: true })
      }
    },
  )

  test.skipIf(process.platform === 'win32')('skips generation when the OpenAPI download fails', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'iroha-docs-generator-'))
    try {
      const input = [
        'node() { return 1; }',
        'pnpm() { printf "%s\\n" "$@"; }',
        generatorCommand('https://example.test/?currency=$USD&lang=en', generatorTargets[0]),
      ].join('\n')
      const result = spawnSync('/bin/sh', ['-s'], { input, cwd, encoding: 'utf8', env: { PATH: '' } })
      expect(result.status).toBe(1)
      expect(result.stdout).toBe('')
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })
})
