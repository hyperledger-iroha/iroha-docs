import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

const EXAMPLES = path.join(process.cwd(), 'src/public/examples/kubernetes')
const NODE_DIRECTORY = '/var/lib/iroha/node'

/** Read one script from the ConfigMap in `scripts.yaml`. */
function script(name: string): string {
  const lines = readFileSync(path.join(EXAMPLES, 'scripts.yaml'), 'utf8').split('\n')
  const start = lines.indexOf(`  ${name}: |`)
  expect(start).toBeGreaterThan(0)
  const body = lines.slice(start + 1)
  const end = body.findIndex((line) => line !== '' && !line.startsWith('    '))
  return body
    .slice(0, end)
    .map((line) => line.slice(4))
    .join('\n')
}

describe.skipIf(process.platform === 'win32')('Kubernetes example', () => {
  let root: string
  let node: string
  let bin: string

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'iroha-docs-kubernetes-'))
    node = path.join(root, 'node')
    bin = path.join(root, 'bin')
    mkdirSync(path.join(node, 'state'), { recursive: true })
    mkdirSync(bin)
    writeFileSync(path.join(bin, 'iroha3d'), '#!/bin/sh\necho "iroha3d $*"\n', { mode: 0o755 })
  })
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  const token = (name: string) => path.join(node, 'state', name)
  const start = () =>
    spawnSync('/bin/sh', ['-c', script('start.sh').replaceAll(NODE_DIRECTORY, node)], {
      encoding: 'utf8',
      env: { PATH: `${bin}:${process.env.PATH}` },
    })

  test.each(['prepare.sh', 'start.sh'])('%s is valid shell', (name) => {
    execFileSync('/bin/sh', ['-n'], { input: script(name) })
  })

  test('starts a node without a token and without a flag', () => {
    expect(start().stdout).toBe('iroha3d --config config.toml\n')
  })

  test.each([
    ['sumeragi-first-boot', ' --sumeragi-assert-fresh-key'],
    ['sumeragi-reanchor', ''],
    ['sumeragi-storage-restored', ' --sumeragi-storage-restored'],
  ])('uses the token %s for one start only', (name, flag) => {
    writeFileSync(token(name), '')
    expect(start().stdout).toBe(`iroha3d --config config.toml${flag}\n`)
    expect(existsSync(token(name))).toBe(false)
    expect(start().stdout).toBe('iroha3d --config config.toml\n')
  })

  test.each(['kura-sumeragi-records', 'kura-sumeragi-installation.log'])(
    'refuses to call a key fresh when %s exists',
    (history) => {
      writeFileSync(token(history), '')
      writeFileSync(token('sumeragi-first-boot'), '')
      const result = start()
      expect(result.status).toBe(1)
      expect(result.stdout).toBe('')
      expect(existsSync(token('sumeragi-first-boot'))).toBe(true)
    },
  )

  test('names only the objects that the guide creates', () => {
    const validator = readFileSync(path.join(EXAMPLES, 'validator.yaml'), 'utf8')
    expect(validator).toContain('name: VALIDATOR-files')
    expect(validator).toContain('secretName: VALIDATOR-keys')
    expect(validator).toContain('replicas: 1')
    // `iroha3d` refuses a key below a group-writable directory.
    expect(validator).not.toContain('fsGroup')
  })
})
