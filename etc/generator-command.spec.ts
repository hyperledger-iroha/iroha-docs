import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { buildGeneratorCommand } from '../.vitepress/theme/generator-command'

function runSnippet(downloadStatus: number) {
  const base = "https://example.test/api/team's notes?currency=$USD&lang=en"
  const snippet = buildGeneratorCommand(base, { id: 'python', output: './iroha-torii-python' })
  const cwd = mkdtempSync(join(tmpdir(), 'torii-command-'))
  try {
    // Neither helper contacts a peer or installs the generator.
    const result = spawnSync('/bin/sh', ['-s'], {
      cwd,
      input: [`node() { return ${downloadStatus}; }`, 'pnpm() { printf "%s\\n" "$TORII_URL" "$@"; }', snippet].join(
        '\n',
      ),
      encoding: 'utf8',
    })
    return { base, ...result }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

test('passes the selected URL literally and all options to a single generator command', () => {
  const result = runSnippet(0)
  expect(result.stderr).toBe('')
  expect(result.status).toBe(0)
  expect(result.stdout.trimEnd().split('\n')).toEqual([
    result.base,
    'dlx',
    '@openapitools/openapi-generator-cli',
    'generate',
    '-i',
    'iroha-torii.openapi.json',
    '-g',
    'python',
    '-o',
    './iroha-torii-python',
  ])
})

test('skips generation when the spec download fails', () => {
  const result = runSnippet(1)
  expect(result.status).toBe(1)
  expect(result.stdout).toBe('')
})
