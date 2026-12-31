import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { readProvenance } from './provenance'

const root = resolve('examples/first-transfer')
const read = (path: string) => readFileSync(path, 'utf8')

describe('downloadable first transfer', () => {
  test('pins every checkout and the launcher to the documented source', async () => {
    const revision = (await readProvenance(process.cwd())).source.commit
    expect(read(resolve(root, 'run.py'))).toContain(`REVISION = "${revision}"`)
    const routes = [
      'get-started/install-iroha',
      'guide/tutorials/rust',
      'guide/tutorials/javascript',
      'guide/tutorials/csharp',
    ]
    for (const route of routes) {
      expect(read(`src/${route}.md`), route).toContain(`git checkout --detach ${revision}`)
    }
  })

  test('ships every source file byte-for-byte in the uncompressed ZIP', () => {
    const zip = readFileSync('src/public/examples/first-transfer.zip')
    for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue
      const path = resolve(file.parentPath, file.name)
      expect(zip.includes(readFileSync(path)), `Rebuild ${path} with python3 etc/package-first-transfer.py`).toBe(true)
    }
  })

  test('covers all client tabs and verifies the fresh recipient after finality', () => {
    const page = read('src/guide/tutorials/index.md')
    for (const sdk of ['cli', 'rust', 'python', 'javascript', 'kotlin', 'swift', 'csharp']) {
      expect(page).toContain(`python3 first-transfer/run.py ${sdk}\n`)
    }
    expect(page).toContain('/examples/first-transfer.zip')
    expect(page).toContain('Recipient XOR 1')
    for (const sdk of ['rust', 'python', 'javascript', 'kotlin-java', 'swift', 'csharp']) {
      const tutorial = read(`src/guide/tutorials/${sdk}.md`)
      expect(tutorial).toContain('#run-the-transfer')
      expect(tutorial).toContain('Stream Events\n\n::: warning')
    }
  })
})
