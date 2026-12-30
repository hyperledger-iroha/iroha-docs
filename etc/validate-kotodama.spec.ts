import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { collectKotodamaExamples, validateContractFiles, validateKotodamaExamples } from './validate-kotodama'

const SOURCE = 'seiyaku Counter { view fn count() authorize(anyone) -> int { 7 } }\n'
const roots: string[] = []
afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })))
})

async function fixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), 'iroha-docs-example-test-'))
  roots.push(root)
  await mkdir(path.join(root, 'src', 'ja'), { recursive: true })
  return root
}

describe('Kotodama documentation compilation', () => {
  test('extracts fenced programs and cooked JavaScript templates without evaluating code', () => {
    const body =
      '# Guide\n\n```kotodama chain=369 zk\n' +
      SOURCE +
      '```\n\n```javascript\nthrow Error("must not execute");\nconst code = `' +
      SOURCE +
      '`;\n```\n'
    const result = collectKotodamaExamples('guide.md', body)
    expect(result.issues).toEqual([])
    expect(
      result.examples.map(({ source, line, zk, chainDiscriminant }) => ({ source, line, zk, chainDiscriminant })),
    ).toEqual([
      { source: SOURCE, line: 4, zk: true, chainDiscriminant: 369 },
      { source: SOURCE, line: 9, zk: false, chainDiscriminant: 753 },
    ])
  })

  test('does not confuse prose, nested fences, strings or language names with programs', () => {
    for (const language of ['kotodama', 'ko', 'koto']) {
      expect(collectKotodamaExamples('guide.md', `\`\`\`${language}\n${SOURCE}\`\`\``).examples[0].source).toBe(SOURCE)
    }
    const body =
      '```text\n```kotodama\n' +
      SOURCE +
      '```\n\n```js\nconst prose = "seiyaku"; const url = "https://docs.iroha.tech";\n```\n'
    expect(collectKotodamaExamples('guide.md', body).examples).toEqual([])
    expect(
      collectKotodamaExamples('guide.md', '```ts\nconst code = "// note\\n誓約 Count { }";\n```').examples[0].source,
    ).toBe('// note\n誓約 Count { }')
  })

  test('rejects unvalidated dynamic templates and malformed compiler capabilities', () => {
    expect(
      collectKotodamaExamples('guide.md', '```js\nconst code = `seiyaku App { const string x = "${value}"; }`;\n```')
        .issues[0],
    ).toContain('dynamic Kotodama template')
    for (const chain of ['0', '65536', '0369', '+369', '1.5', '369 chain=42']) {
      expect(collectKotodamaExamples('guide.md', `\`\`\`ko chain=${chain}\n${SOURCE}\`\`\``).issues[0]).toContain(
        'canonical integer',
      )
    }
    expect(collectKotodamaExamples('guide.md', '```ko\n' + 'x'.repeat(1024 * 1024) + '\n```').issues[0]).toContain(
      '1 MiB',
    )
  })

  test('compiles equal translated examples once and checks formatting with the same compiler', async () => {
    const root = await fixture()
    const document = '```kotodama chain=369 zk\n' + SOURCE + '```\n'
    await writeFile(path.join(root, 'src', 'guide.md'), document)
    await writeFile(path.join(root, 'src', 'ja', 'guide.md'), document)
    const calls: string[][] = []
    const result = await validateKotodamaExamples(root, '/tool/koto', async (compiler, args, cwd) => {
      expect(compiler).toBe('/tool/koto')
      expect(path.dirname(args.at(-1)!)).toBe(cwd)
      expect(await readFile(args.at(-1)!, 'utf8')).toBe(SOURCE)
      calls.push(args.slice(0, -1))
    })
    expect(result).toEqual({ examples: 2, uniquePrograms: 1, issues: [] })
    expect(calls).toEqual([
      [
        'build',
        '--format',
        'json',
        '--target-dir',
        expect.stringMatching(/artifacts$/u),
        '--chain-discriminant',
        '369',
        '--zk',
      ],
      ['fmt', '--check'],
    ])
  })

  test('leaves generated reference snippets to the provenance refresh that wrote them', async () => {
    const root = await fixture()
    await mkdir(path.join(root, 'src', 'snippets'), { recursive: true })
    await writeFile(path.join(root, 'src', 'snippets', 'diagnostics.md'), '```kotodama\n始まり（） {\n}\n```\n')
    await writeFile(path.join(root, 'src', 'guide.md'), '```ko\n' + SOURCE + '```\n')
    const compiled: string[] = []
    const result = await validateKotodamaExamples(root, '/tool/koto', async (_compiler, args, cwd) => {
      if (args[0] !== 'fmt') compiled.push(await readFile(path.join(cwd, 'example.ko'), 'utf8'))
    })
    expect(result.issues).toEqual([])
    expect(result.examples).toBe(1)
    expect(compiled).toEqual([SOURCE])
  })

  test('reports compiler and formatting failures at every owning source location', async () => {
    const root = await fixture()
    await writeFile(path.join(root, 'src', 'guide.md'), '```ko\n' + SOURCE + '```\n')
    await writeFile(path.join(root, 'src', 'ja', 'guide.md'), '```ko\n' + SOURCE + '```\n')
    const result = await validateKotodamaExamples(root, '/tool/koto', async (_compiler, args) => {
      if (args[0] === 'fmt') throw Object.assign(new Error('formatting drift'), { stderr: 'run koto fmt' })
    })
    expect(result.issues).toHaveLength(2)
    expect(result.issues[0]).toContain('src/guide.md:2: formatting drift')
    expect(result.issues[1]).toContain('src/ja/guide.md:2: formatting drift')
    const rejected = await validateKotodamaExamples(root, '/tool/koto', async () => {
      throw Object.assign(new Error('compiler diagnostics'), { stderr: 'E_VIEW_AUTHORIZATION_MISSING' })
    })
    expect(rejected.issues[0]).toContain('E_VIEW_AUTHORIZATION_MISSING')
  })

  test('named fences require canonical confined paths and one unique page file inventory', () => {
    for (const file of [
      '../counter.ko',
      '/counter.ko',
      './counter.ko',
      'nested/../counter.ko',
      'nested//counter.ko',
      'C:\\counter.ko',
      'counter.to',
      '',
    ]) {
      expect(collectKotodamaExamples('guide.md', `\`\`\`ko file=${file}\n${SOURCE}\`\`\``).issues[0]).toContain(
        'canonical relative .ko path',
      )
    }
    for (const attributes of ['test', 'file=a.ko file=b.ko', 'file=a.ko test test']) {
      expect(collectKotodamaExamples('guide.md', `\`\`\`ko ${attributes}\n${SOURCE}\`\`\``).issues).not.toEqual([])
    }
    for (const duplicate of ['counter.ko', 'Counter.ko']) {
      const body = `\`\`\`ko file=counter.ko\n${SOURCE}\`\`\`\n\`\`\`ko file=${duplicate}\n${SOURCE}\`\`\``
      expect(collectKotodamaExamples('guide.md', body).issues[0]).toContain('duplicate named Kotodama file')
    }
    const conflict = `\`\`\`ko file=a.ko\n${SOURCE}\`\`\`\n\`\`\`ko file=a.ko/b.ko\n${SOURCE}\`\`\``
    expect(collectKotodamaExamples('guide.md', conflict).issues[0]).toContain('conflicts with a directory')
    expect(
      collectKotodamaExamples('guide.md', `\`\`\`ko file=contracts/計数.ko\n${SOURCE}\`\`\``).examples[0].file,
    ).toBe('contracts/計数.ko')
  })

  test('materializes paired contracts and tests with exact page context and executes test fences', async () => {
    const root = await fixture()
    const testSource = 'module CounterTests { koto_test { target: "../contracts/counter.ko" } }\n'
    const document = `\`\`\`ko file=contracts/counter.ko zk chain=369\n${SOURCE}\`\`\`\n\`\`\`ko file=tests/counter.test.ko test zk chain=369\n${testSource}\`\`\``
    await writeFile(path.join(root, 'src', 'guide.md'), document)
    await writeFile(path.join(root, 'src', 'ja', 'guide.md'), document)
    const calls: string[][] = []
    const directories = new Set<string>()
    const result = await validateKotodamaExamples(root, '/tool/koto', async (_compiler, args, cwd) => {
      directories.add(cwd)
      expect(await readFile(path.join(cwd, 'contracts/counter.ko'), 'utf8')).toBe(SOURCE)
      expect(await readFile(path.join(cwd, 'tests/counter.test.ko'), 'utf8')).toBe(testSource)
      expect(args.at(-1)).toBe(
        path.join(
          cwd,
          args[0] === 'test' || args.at(-1)!.endsWith('.test.ko') ? 'tests/counter.test.ko' : 'contracts/counter.ko',
        ),
      )
      if (args[0] !== 'fmt') {
        expect(args).toContain('--source-root')
        expect(args[args.indexOf('--source-root') + 1]).toBe(cwd)
        expect(args.slice(-4, -1)).toEqual(['--chain-discriminant', '369', '--zk'])
      }
      calls.push(args)
    })
    expect(result).toEqual({ examples: 4, uniquePrograms: 2, issues: [] })
    expect(calls.map((args) => args[0])).toEqual(['build', 'fmt', 'test', 'fmt'])
    expect(calls[2].slice(0, 3)).toEqual(['test', '--format', 'json'])
    expect(directories.size).toBe(2)
    for (const directory of directories)
      await expect(readFile(path.join(directory, 'contracts/counter.ko'))).rejects.toThrow()
  })

  test('translation deduplication binds every named file and keeps unnamed snippets isolated', async () => {
    const root = await fixture()
    const testSource = 'module CounterTests { koto_test { target: "counter.ko" } }\n'
    const document = (contract: string) =>
      `\`\`\`ko file=counter.ko\n${contract}\`\`\`\n\`\`\`ko file=counter.test.ko test\n${testSource}\`\`\`\n\`\`\`ko\n${SOURCE}\`\`\``
    await writeFile(path.join(root, 'src', 'guide.md'), document(SOURCE))
    await writeFile(path.join(root, 'src', 'ja', 'guide.md'), document(SOURCE.replace('7', '8')))
    const executedTests: string[] = []
    const result = await validateKotodamaExamples(root, '/tool/koto', async (_compiler, args, cwd) => {
      if (args[0] === 'test') executedTests.push(await readFile(path.join(cwd, 'counter.ko'), 'utf8'))
      if (args.at(-1)!.endsWith('example.ko')) await expect(readFile(path.join(cwd, 'counter.ko'))).rejects.toThrow()
    })
    expect(result).toEqual({ examples: 6, uniquePrograms: 5, issues: [] })
    expect(executedTests).toEqual([SOURCE, SOURCE.replace('7', '8')])
  })

  test('rejects an invalid named graph before invoking the compiler and attributes test failures to each translation', async () => {
    const root = await fixture()
    const invalid = `\`\`\`ko file=counter.ko\n${SOURCE}\`\`\`\n\`\`\`ko file=counter.ko\n${SOURCE}\`\`\``
    await writeFile(path.join(root, 'src', 'invalid.md'), invalid)
    let called = false
    const rejected = await validateKotodamaExamples(root, '/tool/koto', async () => {
      called = true
    })
    expect(called).toBe(false)
    expect(rejected.issues[0]).toContain('duplicate named Kotodama file')
    await rm(path.join(root, 'src', 'invalid.md'))
    const document = '```ko file=counter.test.ko test\nmodule Tests {}\n```'
    await writeFile(path.join(root, 'src', 'guide.md'), document)
    await writeFile(path.join(root, 'src', 'ja', 'guide.md'), document)
    const result = await validateKotodamaExamples(root, '/tool/koto', async (_compiler, args) => {
      expect(args[0]).toBe('test')
      throw Object.assign(new Error('test assertion failed'), { stdout: '{"failed":1}' })
    })
    expect(result.issues).toEqual([
      'src/guide.md:2: test assertion failed\n{"failed":1}',
      'src/ja/guide.md:2: test assertion failed\n{"failed":1}',
    ])
  })
})

describe('Kotodama contract files', () => {
  async function contractFixture(tested: boolean) {
    const root = await fixture()
    const contracts = path.join(root, 'src', 'public', 'examples', 'contracts')
    await mkdir(contracts, { recursive: true })
    await writeFile(path.join(contracts, 'counter.ko'), SOURCE)
    if (!tested) return root
    await mkdir(path.join(root, 'etc', 'contracts'), { recursive: true })
    await writeFile(path.join(root, 'etc', 'contracts', 'counter.test.ko'), 'module CounterTests { }\n')
    return root
  }

  test('checks each contract, runs its tests and checks the format of both files', async () => {
    const calls: string[][] = []
    const result = await validateContractFiles(await contractFixture(true), '/koto', async (_, args) => {
      calls.push([args[0], path.basename(args.at(-1)!)])
    })
    expect(result).toEqual({ contracts: 1, issues: [] })
    expect(calls).toEqual([
      ['check', 'counter.ko'],
      ['fmt', 'counter.ko'],
      ['test', 'counter.test.ko'],
      ['fmt', 'counter.test.ko'],
    ])
  })

  test('reports a failed command and a contract without a test', async () => {
    const result = await validateContractFiles(await contractFixture(false), '/koto', async () => {
      throw Object.assign(new Error('exit 1'), { stderr: 'type mismatch' })
    })
    expect(result.issues).toEqual([
      'src/public/examples/contracts/counter.ko: exit 1\ntype mismatch',
      'src/public/examples/contracts/counter.ko: the contract has no test',
    ])
  })

  test('accepts a repository without contract files', async () => {
    expect(await validateContractFiles(await fixture(), '/koto')).toEqual({ contracts: 0, issues: [] })
  })
})
