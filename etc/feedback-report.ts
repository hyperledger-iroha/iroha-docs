import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'
import { existsSync } from 'node:fs'
import { ALL_LOCALES } from './locales'

interface Totals {
  helpful: number
  unhelpful: number
  bug: number
  suggestion: number
  other: number
}

// Only print aggregate counts for real documentation paths. Free text,
// query strings and contact information stay out of the report.
export function feedbackReport(rows: Iterable<unknown>) {
  const totals = new Map<string, Totals>()
  let skipped = 0
  for (const row of rows) {
    const { location, kind, feedback } = (row ?? {}) as {
      location?: { pathname?: unknown }
      kind?: unknown
      feedback?: unknown
    }
    const path =
      typeof location?.pathname === 'string' ? location.pathname.replace(/^\/iroha-docs\//u, '/').split(/[?#]/u)[0] : ''
    const source = path.endsWith('/') ? path + 'index.md' : path.replace(/\.html$/u, '.md')
    if (
      !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.md$/u.test(source) ||
      !existsSync('src' + source) ||
      (kind !== 'bug' && kind !== 'suggestion' && kind !== 'other')
    ) {
      skipped++
      continue
    }
    const entry = totals.get(source) ?? { helpful: 0, unhelpful: 0, bug: 0, suggestion: 0, other: 0 }
    if (kind === 'other' && feedback === 'rating:helpful') entry.helpful++
    else if (kind === 'other' && feedback === 'rating:unhelpful') entry.unhelpful++
    else entry[kind]++
    totals.set(source, entry)
  }
  const pages = [...totals]
    .map(([source, counts]) => {
      const lang = ALL_LOCALES.find((locale) => source.startsWith('/' + locale.path + '/'))?.lang ?? 'en'
      return { source, lang, ...counts }
    })
    .sort((a, b) => b.bug + b.unhelpful - (a.bug + a.unhelpful) || a.source.localeCompare(b.source))
  return { pages, skipped }
}

async function main() {
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })
  const rows: unknown[] = []
  for await (const line of lines) {
    if (!line.trim()) continue
    try {
      rows.push(JSON.parse(line))
    } catch {
      rows.push(null)
    }
  }
  console.log(JSON.stringify(feedbackReport(rows), null, 2))
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) void main()
