import './mermaid-cdn.d.ts'
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs'

/** Read the palette from the page so diagrams follow the site's colours in both schemes. */
function themeVariables(theme: 'light' | 'dark'): Record<string, string | boolean> {
  const style = getComputedStyle(document.documentElement)
  const token = (name: string) => style.getPropertyValue(name).trim()
  return {
    darkMode: theme === 'dark',
    fontFamily: token('--vp-font-family-base'),
    fontSize: '14px',
    background: token('--vp-c-bg'),
    primaryColor: token('--vp-c-bg-alt'),
    primaryTextColor: token('--vp-c-text-1'),
    primaryBorderColor: token('--iroha-hi'),
    secondaryColor: token('--vp-c-bg-soft'),
    tertiaryColor: token('--vp-c-bg-soft'),
    lineColor: token('--vp-c-text-3'),
    textColor: token('--vp-c-text-1'),
    noteBkgColor: token('--vp-c-bg-soft'),
    noteTextColor: token('--vp-c-text-1'),
    noteBorderColor: token('--vp-c-divider'),
  }
}

export async function renderSvg(
  id: string,
  text: string,
  options: {
    theme: 'light' | 'dark'
  },
): Promise<{ svg: string }> {
  mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: themeVariables(options.theme) })
  const { svg } = await mermaid.render(id, text)
  return { svg }
}
