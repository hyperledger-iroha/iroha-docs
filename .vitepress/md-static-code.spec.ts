import MarkdownIt from 'markdown-it'
import { createMarkdownRenderer, disposeMdItInstance } from 'vitepress'
import { expect, test } from 'vitest'
import { staticCodeFences } from './md-static-code'

test('keeps Shiki token markup and code examples literal', async () => {
  const md = await createMarkdownRenderer(process.cwd())
  try {
    const source = ['```js', 'const html = "<img src=x onerror=alert(1)> & {{ value }}";', '```'].join('\n')
    // Compare against the input from this render. Shiki can time out on a
    // cold grammar and assign different token colors on a second render.
    const renderFence = md.renderer.rules.fence.bind(md.renderer.rules)
    let original = ''
    md.renderer.rules.fence = (...args) => {
      original = renderFence(...args)
      return original
    }
    md.use(staticCodeFences)
    const compact = md.render(source)
    const highlighted = /<pre\b[^>]*>(<code\b[^>]*>[\s\S]*?<\/code>)<\/pre>/u.exec(original)![1]
    expect(compact).toContain('class="copy"')
    expect(compact).toContain('class="lang">js</span>')
    expect(highlighted).toContain('shiki-light')
    expect(compact).toContain(`v-html="${md.utils.escapeHtml(JSON.stringify(highlighted))}"`)
    expect(compact).not.toContain('<img')
    expect(compact).not.toContain('v-pre')
    const dynamic = md.render('```js-vue\n{{ value }}\n```')
    expect(dynamic).toBe(original)
  } finally {
    disposeMdItInstance()
  }
})

test('passes through fences from other renderers', () => {
  const md = new MarkdownIt()
  const component = '<Diagram data-source="example" />'
  const custom = '<pre class="custom" v-pre><code>example</code></pre>'
  md.renderer.rules.fence = (tokens, index) => (tokens[index].info === 'diagram' ? component : custom)
  md.use(staticCodeFences)
  expect(md.render('```diagram\nexample\n```')).toBe(component)
  expect(md.render('```custom\nexample\n```')).toBe(custom)
})
