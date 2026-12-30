import type MarkdownIt from 'markdown-it'
import { GENERATED_REFERENCE_FENCE } from './generated-references'
import { englishRelativePath } from './locales'

export interface SearchHeading {
  anchor: string
  text: string
  titles: string[]
}

interface SearchMarkdownEnvironment {
  relativePath?: string
  frontmatter?: {
    search?: boolean
  }
}

// Readers often paste a diagnostic or command that appears only in an example.
// Stable section IDs let the same keywords find the translated answer in each locale.
const aliases: Record<string, string> = {
  'cookbook/connect-to-taira.md#_1-separate-liveness-from-readiness': '/readyz /livez 503',
  'cookbook/connect-to-taira.md#_2-run-the-public-diagnostics': 'iroha taira doctor',
  'cookbook/connect-to-taira.md#_4-claim-testnet-xor': 'faucet XOR',
  'reference/permissions.md#reading-ledger-data': 'CanReadAllLedgerData',
  'cookbook/connect-to-taira.md#troubleshooting': 'faucet resume 404 502',
  'cookbook/query-ledger-state.md#_1-page-through-a-public-taira-resource': 'GET /v1/domains next_cursor',
  'cookbook/submit-and-verify-transactions.md#_3-wait-for-terminal-pipeline-state':
    'tx status Applied Rejected Expired',
  'guide/configure/client-configuration.md#core-fields': 'client.toml torii_url network_id',
  'help/installation-issues.md#troubleshooting-python-toolchain': 'pip unsupported wheel iroha_python',
  'help/integration-issues.md#client-cannot-connect': '502 DNS TLS timeout',
  'help/overview.md#transaction-rejected': '--fee-payer authority',
  'help/integration-issues.md#event-or-block-streams-stop-early': 'CanReadAllLedgerData',
  'help/deployment-issues.md#new-network-creates-no-blocks': 'this validator key has no safety record for this chain',
}

// VitePress serializes this function for the browser. Keep it self-contained.
// Preserve exact symbols alongside MiniSearch's usual punctuation-delimited words.
export function tokenizeSearch(text: string): string[] {
  const words = text.split(/[\n\r\p{Z}\p{P}]+/u)
  const symbols = text.split(/\s+/u).filter((word) => /^(?:--[\w-]+|\/[\w./-]+|\w+_\w+)$/u.test(word))
  return words.concat(symbols)
}

function inlineTitle(token: ReturnType<MarkdownIt['parse']>[number] | undefined): string {
  return (
    token?.children
      ?.filter((child) => child.type === 'text' || child.type === 'code_inline')
      .map((child) => child.content)
      .join('')
      .trim() ?? ''
  )
}

export function renderSearchHeadings(
  source: string,
  environment: SearchMarkdownEnvironment,
  markdown: MarkdownIt,
  readReference?: (name: string) => string,
): string {
  // VitePress strips frontmatter in md.render(), but this compact index uses
  // md.parse(). Left intact, the closing YAML delimiter becomes a Setext heading.
  const frontmatter = /^\uFEFF?---[ \t]*\r?\n(?:[\s\S]*?\r?\n)?---[ \t]*(?:\r?\n|$)/u.exec(source)?.[0] ?? ''
  if (environment.frontmatter?.search === false || /^search:\s*false\s*(?:#.*)?$/mu.test(frontmatter)) return '[]'

  const path = englishRelativePath(environment.relativePath ?? '')
  const parentTitles: string[] = []
  const sections: SearchHeading[] = []
  const terms = new Set<string>()

  function finishSection(): void {
    const section = sections.at(-1)
    if (!section) return
    const alias = aliases[`${path}#${section.anchor}`]
    // Keep only short code literals in the unstored search field. Never ship
    // example bodies, generated output, or duplicate copies of the prose.
    // Repeat the curated terms so that a section with many literals still
    // outranks pages that only mention the same term.
    section.text = [alias, alias, alias, ...terms].filter(Boolean).join(' ')
    terms.clear()
  }

  function collect(tokens: ReturnType<MarkdownIt['parse']>, embedded = false): void {
    for (let index = 0; index < tokens.length; index += 1) {
      const token = tokens[index]
      if (readReference && token.type === 'fence' && token.info.trim() === GENERATED_REFERENCE_FENCE) {
        // Index only the headings of an embedded reference; its body is generated output.
        collect(markdown.parse(readReference(token.content.trim()), { ...environment }), true)
        continue
      }
      if (!embedded && token.type === 'inline' && sections.length) {
        for (const child of token.children ?? []) {
          if (child.type !== 'code_inline') continue
          const value = child.content.trim()
          if (value.length <= 96 && /[a-zA-Z]|^[45]\d\d$/u.test(value)) terms.add(value)
        }
      }
      if (token.type !== 'heading_open') continue

      const level = Number.parseInt(token.tag.slice(1), 10) - 1
      const title = inlineTitle(tokens[index + 1])
      if (level < 0 || !title) continue

      finishSection()
      parentTitles.length = level
      parentTitles.push(title)
      sections.push({
        anchor: token.attrGet('id') ?? '',
        text: '',
        titles: parentTitles.filter(Boolean),
      })
      index += 1
    }
  }

  collect(markdown.parse(source.slice(frontmatter.length), environment))
  finishSection()
  return JSON.stringify(sections)
}

export function splitSearchHeadings(_path: string, rendered: string): SearchHeading[] {
  // VitePress passes an empty string for a page that disappeared while the dev server was indexing it.
  return rendered ? (JSON.parse(rendered) as SearchHeading[]) : []
}
