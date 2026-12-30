import { spawnSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'

const REPOSITORY = path.resolve(__dirname, '..')
const COPIED = [
  'etc/package-four-validator-kit.py',
  'examples/iroha-trade-poc',
  'provenance/iroha.json',
  'src/public/downloads/iroha-trade-poc.zip',
  'src/get-started/launch-iroha.md',
]
const KIT_COMMIT = 'dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb'

const roots: string[] = []

async function kitCopy(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), 'iroha-docs-kit-'))
  roots.push(root)
  for (const entry of COPIED) {
    await mkdir(path.dirname(path.join(root, entry)), { recursive: true })
    await cp(path.join(REPOSITORY, entry), path.join(root, entry), { recursive: true })
  }
  const guide = await readFile(path.join(root, 'src/get-started/launch-iroha.md'), 'utf8')
  await mkdir(path.join(root, 'src/ja/get-started'), { recursive: true })
  await writeFile(path.join(root, 'src/ja/get-started/launch-iroha.md'), guide)
  return root
}

function check(root: string) {
  return spawnSync('python3', [path.join(root, 'etc/package-four-validator-kit.py'), '--check'], {
    encoding: 'utf8',
  })
}

async function edit(root: string, file: string, from: string, to: string) {
  const target = path.join(root, file)
  const text = await readFile(target, 'utf8')
  expect(text).toContain(from)
  await writeFile(target, text.replaceAll(from, to))
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })))
})

describe('four-validator kit check', () => {
  test('accepts guides that state the kit build commit, executable and reference commit', async () => {
    const result = check(await kitCopy())
    expect(result.stderr).toBe('')
    expect(result.status).toBe(0)
  })

  test('rejects a translated guide that omits the kit build commit', async () => {
    const root = await kitCopy()
    await edit(root, 'src/ja/get-started/launch-iroha.md', KIT_COMMIT, 'dc7fdbcbbe')
    const result = check(root)
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("src/ja/get-started/launch-iroha.md must state the kit's Iroha build commit")
  })

  test('rejects a guide whose reference commit no longer matches provenance', async () => {
    const root = await kitCopy()
    const manifest = JSON.parse(await readFile(path.join(root, 'provenance/iroha.json'), 'utf8'))
    manifest.source.commit = '0'.repeat(40)
    await writeFile(path.join(root, 'provenance/iroha.json'), JSON.stringify(manifest))
    const result = check(root)
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain("must state the site's reference commit from provenance/iroha.json")
  })
})
