import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import MiniSearch from 'minisearch'
import { ALL_LOCALES } from './locales'
import { checkSearchQueries, searchOptions, searchQueries } from './search-index-quality'

async function report(): Promise<void> {
  const { positionals, values } = parseArgs({
    options: { 'public-path': { type: 'string', default: '/' } },
    allowPositionals: true,
  })
  const root = resolve(positionals[0] ?? '.vitepress/dist')
  const base = values['public-path'].replace(/\/?$/u, '/')
  const dir = join(root, 'assets/chunks')
  const files = await readdir(dir)
  let failures = 0
  for (const locale of ALL_LOCALES) {
    const prefix = locale.path ? `${base}${locale.path}/` : base
    const file = files.find((name) => name.startsWith(`@localSearchIndex${locale.key}.`) && name.endsWith('.js'))
    if (!file) throw new Error(`Missing built search index for ${locale.key}`)
    const chunk = await import(pathToFileURL(join(dir, file)).href)
    const serialized = typeof chunk.default === 'string' ? chunk.default : chunk.default.default
    const index = MiniSearch.loadJSON(serialized, searchOptions)
    const issues = checkSearchQueries(index, prefix)
    const anchors = new Map<string, Set<string>>()
    const ids: string[] = Object.values(JSON.parse(serialized).documentIds)
    for (const id of ids) {
      const [url, anchor] = id.split('#')
      if (!url.startsWith(prefix) || url.includes('..')) {
        issues.push(`Unexpected route ${url}`)
        continue
      }
      if (!anchors.has(url)) {
        const path = join(root, url.slice(base.length), url.endsWith('/') ? 'index.html' : '')
        const html = await readFile(path, 'utf8')
        anchors.set(url, new Set([...html.matchAll(/\sid="([^"]+)"/gu)].map((match) => match[1])))
      }
      if (anchor && !anchors.get(url)?.has(anchor)) issues.push(`Missing anchor ${id}`)
    }
    console.log(
      `${locale.key} • ${ids.length} sections • ${Object.keys(searchQueries).length} searches • ${issues.length} issues`,
    )
    for (const issue of issues.slice(0, 10)) console.error(`${locale.key} • ${issue}`)
    failures += issues.length
  }
  if (failures) process.exitCode = 1
}

void report()
