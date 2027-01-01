import { createMarkdownRenderer, disposeMdItInstance, type MarkdownOptions } from 'vitepress'
import { expect, test } from 'vitest'
import { readEmbeddedReference } from '../etc/generated-references'
import kotodamaGrammar from '../src/snippets/kotodama.tmLanguage.json'
import { generatedReferences } from './md-generated-references'
import { staticCodeFences } from './md-static-code'

const FENCED_REFERENCE = 'kotodama-diagnostics'

// Vue ignores directives inside `v-pre`, so a `v-html` there ships as an inert attribute on an empty block.
test('keeps the code blocks of an embedded reference in the page', { timeout: 60_000 }, async () => {
  const root = process.cwd()
  const examples = readEmbeddedReference(root, FENCED_REFERENCE).match(/^`{3,}kotodama$/gmu)!.length
  expect(examples).toBeGreaterThan(0)

  const kotodama = { ...kotodamaGrammar, name: 'kotodama' } as unknown as NonNullable<
    MarkdownOptions['languages']
  >[number]
  const md = await createMarkdownRenderer(root, { languages: [kotodama] })
  try {
    md.use(generatedReferences, root).use(staticCodeFences)
    const html = md.render(
      `\`\`\`generated-reference\n${FENCED_REFERENCE}\n\`\`\`\n\n\`\`\`js\nconst after = 1\n\`\`\``,
    )
    const [embedded, following] = html.split(/(?=<div class="language-js)/u)

    expect(embedded).toContain('<div class="generated-reference" v-pre>')
    expect(embedded).not.toContain('v-html')
    expect(embedded.match(/<pre\b[^>]*><code\b[^>]*><span class="line">/gu)).toHaveLength(examples)
    // Fences outside the reference still take the compact form.
    expect(following).toContain('v-html=')
  } finally {
    disposeMdItInstance()
  }
})
