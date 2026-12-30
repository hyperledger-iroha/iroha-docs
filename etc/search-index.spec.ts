import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { slugify } from '@mdit-vue/shared'
import MarkdownIt from 'markdown-it'
import MiniSearch from 'minisearch'
import { describe, expect, test } from 'vitest'
import { ALL_LOCALES } from './locales'
import { renderSearchHeadings, splitSearchHeadings, tokenizeSearch } from './search-index'
import { checkSearchQueries, searchOptions, searchQueries } from './search-index-quality'

function markdownWithAnchors(): MarkdownIt {
  const markdown = new MarkdownIt()
  markdown.core.ruler.push('test-heading-anchors', (state) => {
    for (let index = 0; index < state.tokens.length; index += 1) {
      const token = state.tokens[index]
      if (token.type !== 'heading_open') continue
      const inline = state.tokens[index + 1]
      const title = inline.children?.map((child) => child.content).join('') ?? ''
      token.attrSet('id', title.match(/\{#([^}]+)\}$/u)?.[1] ?? slugify(title))
    }
  })
  return markdown
}

describe('search index rendering', () => {
  test('keeps section keywords separate from titles without retaining prose', () => {
    const rendered = renderSearchHeadings(
      '# Iroha\n\nBody that is not indexed.\n\n## Install `iroha3d`\n\nCheck `--config` and `--config`.\n\n## Verify\n\nRead `/readyz`.',
      {},
      markdownWithAnchors(),
    )
    expect(splitSearchHeadings('guide.md', rendered)).toEqual([
      { anchor: 'iroha', text: '', titles: ['Iroha'] },
      { anchor: 'install-iroha3d', text: '--config', titles: ['Iroha', 'Install iroha3d'] },
      { anchor: 'verify', text: '/readyz', titles: ['Iroha', 'Verify'] },
    ])
    expect(rendered).not.toContain('Body that is not indexed')
  })

  test('does not parse headings or retain content inside code fences', () => {
    const rendered = renderSearchHeadings(
      '# Visible\n\n```markdown\n## Hidden\nlarge duplicated code sample\n```',
      {},
      markdownWithAnchors(),
    )
    expect(splitSearchHeadings('guide.md', rendered)).toEqual([{ anchor: 'visible', text: '', titles: ['Visible'] }])
    expect(rendered).not.toContain('large duplicated code sample')
  })

  test('indexes headings of embedded generated references under the containing heading', () => {
    const references: Record<string, string> = { 'kotodama-diagnostics': '## Lex\n\n### K0001\n\nBody.' }
    const rendered = renderSearchHeadings(
      '# Diagnostics\n\n```generated-reference\nkotodama-diagnostics\n```\n\n```text\n## Not a heading\n```',
      {},
      markdownWithAnchors(),
      (name) => references[name],
    )

    expect(splitSearchHeadings('diagnostics.md', rendered)).toEqual([
      { anchor: 'diagnostics', text: '', titles: ['Diagnostics'] },
      { anchor: 'lex', text: '', titles: ['Diagnostics', 'Lex'] },
      { anchor: 'k0001', text: '', titles: ['Diagnostics', 'Lex', 'K0001'] },
    ])
  })

  test('strips metadata before parsing Markdown and honors excluded pages', () => {
    const markdown = markdownWithAnchors()
    const yaml = '\uFEFF---\r\ntranslation_locale: ja\r\ntranslation_source: /guide.md\r\n---\r\n'
    expect(renderSearchHeadings(yaml, {}, markdown)).toBe('[]')
    const sections = splitSearchHeadings('ja/guide.md', renderSearchHeadings(yaml + '# Guide', {}, markdown))
    expect(sections).toEqual([{ anchor: 'guide', text: '', titles: ['Guide'] }])
    expect(renderSearchHeadings('---\nsearch: false # draft\n---\n# Hidden', {}, markdown)).toBe('[]')
    expect(renderSearchHeadings('# Hidden', { frontmatter: { search: false } }, markdown)).toBe('[]')
  })

  test('preserves paths, flags, and identifiers as well as their individual words', () => {
    // VitePress sends the function source to the client without its module scope.
    const tokenize = runInNewContext(`(${tokenizeSearch.toString()})`) as typeof tokenizeSearch
    expect(tokenize('/v1/domains --fee-payer torii_url')).toEqual(
      expect.arrayContaining(['/v1/domains', 'domains', '--fee-payer', 'payer', 'torii_url', 'url']),
    )
  })

  test('treats a page that disappeared during indexing as having no sections', () => {
    expect(splitSearchHeadings('deleted.md', '')).toEqual([])
  })

  test.each(ALL_LOCALES)('finds the answer in $key for pasted diagnostics and symbols', ({ path }) => {
    const prefix = path ? path + '/' : ''
    const markdown = markdownWithAnchors()
    const index = new MiniSearch(searchOptions)
    const routes = new Set(Object.values(searchQueries).map((target) => target.split('#')[0]))
    for (const route of routes) {
      const relativePath = prefix + route.replace(/\.html$/u, '.md')
      const source = readFileSync('src/' + relativePath, 'utf8')
      const rendered = renderSearchHeadings(source, { relativePath }, markdown)
      expect(rendered).not.toContain('translation_source')
      for (const { anchor, text, titles } of splitSearchHeadings(relativePath, rendered)) {
        index.add({ id: prefix + route + '#' + anchor, text, title: titles.at(-1), titles: titles.slice(0, -1) })
      }
    }
    expect(checkSearchQueries(index, prefix)).toEqual([])
  })

  test('reports queries without hits and unrelated hits', () => {
    const index = new MiniSearch(searchOptions)
    index.add({ id: 'wrong', title: 'wheel' })
    expect(checkSearchQueries(index, '')).toEqual(
      expect.arrayContaining([expect.stringContaining('wheel missed'), '/readyz returned no results']),
    )
  })
})
