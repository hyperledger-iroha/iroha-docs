import type MiniSearch from 'minisearch'
import { tokenizeSearch } from './search-index'

// Match VitePress's local search client. Exercise the search a reader sees,
// including fuzzy/prefix matches, rather than grepping for terms in a bundle.
export const searchOptions = {
  tokenize: tokenizeSearch,
  fields: ['title', 'titles', 'text'],
  storeFields: ['title', 'titles'],
  searchOptions: { fuzzy: 0.2, prefix: true, boost: { title: 4, text: 2, titles: 1 } },
}

export const searchQueries = {
  '/readyz': 'cookbook/connect-to-taira.html#_1-separate-liveness-from-readiness',
  'taira doctor': 'cookbook/connect-to-taira.html#_2-run-the-public-diagnostics',
  faucet: 'cookbook/connect-to-taira.html#_4-claim-testnet-xor',
  'faucet resume': 'cookbook/connect-to-taira.html#troubleshooting',
  '/v1/domains': 'cookbook/query-ledger-state.html#_1-page-through-a-public-taira-resource',
  torii_url: 'guide/configure/client-configuration.html#core-fields',
  wheel: 'help/installation-issues.html#troubleshooting-python-toolchain',
  '502': 'help/integration-issues.html#client-cannot-connect',
  '--fee-payer': 'help/overview.html#transaction-rejected',
  CanReadAllLedgerData: 'reference/permissions.html#reading-ledger-data',
}

export function checkSearchQueries(index: MiniSearch, prefix: string): string[] {
  const issues: string[] = []
  for (const [query, target] of Object.entries(searchQueries)) {
    const matches = index
      .search(query)
      .slice(0, 3)
      .map((result) => result.id)
    if (matches.length === 0) issues.push(`${query} returned no results`)
    else if (!matches.includes(prefix + target)) {
      issues.push(`${query} missed ${prefix + target} in top three (got ${matches.join(', ')})`)
    }
  }
  return issues
}
