import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { pathToFileURL } from 'node:url'
import MarkdownIt from 'markdown-it'
import ts from 'typescript'

const markdown = new MarkdownIt()
const executeFile = promisify(execFile)
const MAX_SOURCE_BYTES = 1024 * 1024

export interface KotodamaExample {
  route: string
  line: number
  source: string
  zk: boolean
  chainDiscriminant: number
  file?: string
  test: boolean
}

export interface ExampleCollection {
  examples: KotodamaExample[]
  issues: string[]
}

// Inspect source literals through the JavaScript parser. Never execute a documentation example.
function sourceUnitKind(source: string): 'contract' | 'module' | undefined {
  const withoutLeadingComments = source.replace(/^(?:\s|\/\/[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/u, '')
  const keyword = /^(seiyaku|誓約|module)\s+[\p{L}_][\p{L}\p{N}_]*\s*\{/u.exec(withoutLeadingComments)?.[1]
  return keyword === undefined ? undefined : keyword === 'module' ? 'module' : 'contract'
}

/** Named examples are portable, page-relative source files, never filesystem authorities. */
function canonicalExampleFile(filename: string): boolean {
  return (
    filename.normalize('NFC') === filename &&
    filename.endsWith('.ko') &&
    Buffer.byteLength(filename, 'utf8') <= 1024 &&
    filename.split('/').every((part) => /^[\p{L}\p{N}_][\p{L}\p{N}_.-]*$/u.test(part))
  )
}

export function collectKotodamaExamples(route: string, body: string): ExampleCollection {
  const examples: KotodamaExample[] = []
  const issues: string[] = []
  for (const fence of markdown.parse(body, {})) {
    if (fence.type !== 'fence') continue
    const [language, ...attributes] = fence.info.trim().split(/\s+/u)
    const line = (fence.map?.[0] ?? 0) + 2
    const languageFence = ['kotodama', 'koto', 'ko'].includes(language)
    const names = languageFence ? attributes.filter((value) => value.startsWith('file=')) : []
    const filename = names[0]?.slice('file='.length)
    const tests = languageFence ? attributes.filter((value) => value === 'test') : []
    const invalidFile = names.length > 1 || (filename !== undefined && !canonicalExampleFile(filename))
    const invalidTest = tests.length > 1 || (tests.length === 1 && filename === undefined)
    const zk = attributes.includes('zk')
    const chain = attributes.filter((value) => value.startsWith('chain='))
    const chainDiscriminant = chain.length === 0 ? 753 : Number(chain[0].slice('chain='.length))
    const validChain =
      chain.length <= 1 &&
      Number.isInteger(chainDiscriminant) &&
      chainDiscriminant >= 1 &&
      chainDiscriminant <= 65535 &&
      (chain.length === 0 || chain[0] === `chain=${chainDiscriminant}`)
    const add = (source: string, sourceLine: number) => {
      if (invalidFile) {
        issues.push(`${route}:${line}: file must be one canonical relative .ko path without traversal`)
      } else if (invalidTest) {
        issues.push(`${route}:${line}: test requires one named file=example.test.ko fence`)
      } else if (!validChain) {
        issues.push(`${route}:${line}: chain must be one canonical integer in 1..=65535`)
      } else if (Buffer.byteLength(source, 'utf8') > MAX_SOURCE_BYTES) {
        issues.push(`${route}:${sourceLine}: Kotodama example exceeds the 1 MiB source limit`)
      } else {
        examples.push({
          route,
          line: sourceLine,
          source,
          zk,
          chainDiscriminant,
          file: filename,
          test: tests.length === 1,
        })
      }
    }
    if (language === 'kotodama' || language === 'koto' || language === 'ko') {
      add(fence.content, line)
    } else if (['javascript', 'js', 'typescript', 'ts'].includes(language)) {
      const sourceFile = ts.createSourceFile(route, fence.content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
      const visit = (node: ts.Node) => {
        if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && sourceUnitKind(node.text)) {
          add(node.text, line + sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line)
        } else if (ts.isTemplateExpression(node) && sourceUnitKind(node.head.text)) {
          issues.push(
            `${route}:${line + sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line}: dynamic Kotodama template needs a complete static example for compiler validation`,
          )
        }
        ts.forEachChild(node, visit)
      }
      visit(sourceFile)
    }
  }
  const names = new Map<string, KotodamaExample>()
  for (const example of examples) {
    if (example.file === undefined) continue
    // Reject case-folded collisions too: supported host filesystems may be case-insensitive.
    const portable = example.file.toLowerCase()
    const duplicate = names.get(portable)
    if (duplicate) {
      issues.push(
        `${route}:${example.line}: duplicate named Kotodama file ${example.file} (first at line ${duplicate.line})`,
      )
    } else {
      names.set(portable, example)
    }
    for (const [other, owner] of names) {
      if (other !== portable && (other.startsWith(`${portable}/`) || portable.startsWith(`${other}/`)))
        issues.push(
          `${route}:${example.line}: named file conflicts with a directory: ${example.file} and ${owner.file}`,
        )
    }
  }
  if (
    names.size > 512 ||
    [...names.values()].reduce((size, example) => size + Buffer.byteLength(example.source, 'utf8'), 0) >
      16 * MAX_SOURCE_BYTES
  )
    issues.push(`${route}: named Kotodama files exceed the 512-file or 16 MiB graph limit`)
  return { examples, issues }
}

async function markdownFiles(directory: string): Promise<string[]> {
  const files: string[] = []
  for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    if (entry.name.startsWith('.')) continue
    const filename = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...(await markdownFiles(filename)))
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(filename)
  }
  return files
}

export type CompilerRunner = (compiler: string, args: string[], cwd: string) => Promise<void>

async function runCompiler(compiler: string, args: string[], cwd: string): Promise<void> {
  await executeFile(compiler, args, { cwd, timeout: 60_000, maxBuffer: 4 * 1024 * 1024, encoding: 'utf8' })
}

/** Contracts that pages include or offer for download, and the test modules that call them. */
const CONTRACT_DIRECTORY = path.join('src', 'public', 'examples', 'contracts')
const CONTRACT_TEST_DIRECTORY = path.join('etc', 'contracts')

async function kotodamaFiles(directory: string): Promise<string[]> {
  const names = await readdir(directory).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return []
    throw error
  })
  return names
    .filter((name) => name.endsWith('.ko'))
    .sort()
    .map((name) => path.join(directory, name))
}

function compilerFailure(error: unknown): string {
  const detail = error instanceof Error ? error.message : String(error)
  const stdout = typeof error === 'object' && error !== null && 'stdout' in error ? String(error.stdout) : ''
  const stderr = typeof error === 'object' && error !== null && 'stderr' in error ? String(error.stderr) : ''
  return [detail, stdout, stderr].filter(Boolean).join('\n').slice(0, 4096)
}

/** Checks the contract files, runs their tests and reports a contract that has no test. */
export async function validateContractFiles(
  repositoryRoot: string,
  compiler: string,
  run: CompilerRunner = runCompiler,
): Promise<{ contracts: number; issues: string[] }> {
  const issues: string[] = []
  const contracts = await kotodamaFiles(path.join(repositoryRoot, CONTRACT_DIRECTORY))
  const tests = await kotodamaFiles(path.join(repositoryRoot, CONTRACT_TEST_DIRECTORY))
  const tested = new Set(tests.map((filename) => path.basename(filename, '.test.ko')))
  for (const filename of [...contracts, ...tests]) {
    const route = path.relative(repositoryRoot, filename).split(path.sep).join('/')
    const contract = contracts.includes(filename)
    if (contract && !tested.has(path.basename(filename, '.ko'))) issues.push(`${route}: the contract has no test`)
    try {
      await run(compiler, [contract ? 'check' : 'test', '--format', 'json', filename], repositoryRoot)
      await run(compiler, ['fmt', '--check', filename], repositoryRoot)
    } catch (error) {
      issues.push(`${route}: ${compilerFailure(error)}`)
    }
  }
  return { contracts: contracts.length, issues: issues.sort() }
}

/** Additional compiler qualification; ordinary site validation never fetches or builds Iroha. */
export async function validateKotodamaExamples(
  repositoryRoot: string,
  compiler: string,
  run: CompilerRunner = runCompiler,
): Promise<{ examples: number; uniquePrograms: number; issues: string[] }> {
  const issues: string[] = []
  const programs = new Map<string, { owners: KotodamaExample[]; files: KotodamaExample[] }>()
  // Generated references quote compiler diagnostics, including deliberately rejected fragments; the
  // provenance refresh that wrote them from the pinned source is their check.
  const generated = path.join(repositoryRoot, 'src', 'snippets') + path.sep
  for (const filename of await markdownFiles(path.join(repositoryRoot, 'src'))) {
    if (filename.startsWith(generated)) continue
    const route = path.relative(repositoryRoot, filename).split(path.sep).join('/')
    const found = collectKotodamaExamples(route, await readFile(filename, 'utf8'))
    issues.push(...found.issues)
    const files = found.examples
      .filter((example) => example.file !== undefined)
      .sort((left, right) => (left.file! < right.file! ? -1 : left.file! > right.file! ? 1 : 0))
    for (const example of found.examples) {
      // A malformed named inventory never supplies a partial filesystem graph.
      if (example.file !== undefined && found.issues.length > 0) continue
      const context = example.file === undefined ? [] : files
      const key = createHash('sha256')
        .update(
          JSON.stringify([
            example.source,
            example.zk,
            example.chainDiscriminant,
            example.file,
            example.test,
            context.map((file) => [file.file, file.source, file.zk, file.chainDiscriminant, file.test]),
          ]),
        )
        .digest('hex')
      const program = programs.get(key) ?? { owners: [], files: context }
      program.owners.push(example)
      programs.set(key, program)
    }
  }
  const directory = await mkdtemp(path.join(os.tmpdir(), 'iroha-docs-kotodama-'))
  try {
    for (const [identity, { owners, files }] of programs) {
      const example = owners[0]
      const programDirectory = path.join(directory, identity)
      await mkdir(programDirectory)
      const filename = path.join(programDirectory, example.file ?? 'example.ko')
      for (const source of files.length === 0 ? [example] : files) {
        const destination = path.join(programDirectory, source.file ?? 'example.ko')
        await mkdir(path.dirname(destination), { recursive: true })
        await writeFile(destination, source.source, { flag: 'wx' })
      }
      const capabilities = ['--chain-discriminant', String(example.chainDiscriminant), ...(example.zk ? ['--zk'] : [])]
      try {
        const build = !example.test && sourceUnitKind(example.source) === 'contract'
        await run(
          compiler,
          [
            example.test ? 'test' : build ? 'build' : 'check',
            '--format',
            'json',
            ...(build ? ['--target-dir', path.join(programDirectory, 'artifacts')] : []),
            ...(example.file !== undefined ? ['--source-root', programDirectory] : []),
            ...capabilities,
            filename,
          ],
          programDirectory,
        )
        await run(compiler, ['fmt', '--check', filename], programDirectory)
      } catch (error) {
        const failure = compilerFailure(error)
        for (const owner of owners) issues.push(`${owner.route}:${owner.line}: ${failure}`)
      }
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
  return {
    examples: [...programs.values()].reduce((sum, program) => sum + program.owners.length, 0),
    uniquePrograms: programs.size,
    issues: issues.sort(),
  }
}

async function main() {
  const args = process.argv.slice(2)
  if (args.length !== 2 || args[0] !== '--koto' || !args[1]) {
    throw new Error('Usage: pnpm validate:kotodama --koto /absolute/path/to/koto')
  }
  const compiler = path.resolve(args[1])
  const files = await validateContractFiles(process.cwd(), compiler)
  const result = await validateKotodamaExamples(process.cwd(), compiler)
  const issues = [...files.issues, ...result.issues]
  if (issues.length > 0) {
    for (const issue of issues) console.error(issue)
    process.exitCode = 1
  } else {
    console.log(
      `Validated ${result.examples} Kotodama examples (${result.uniquePrograms} distinct programs) and ${files.contracts} contract files.`,
    )
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
}
