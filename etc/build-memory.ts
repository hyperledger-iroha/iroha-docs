// VitePress builds every page of every language in one process. These plugins keep that build
// within the memory limit in package.json. They do not change the published site.

interface WrittenFile {
  type: 'chunk' | 'asset'
  code?: string
  modules?: object
  source?: string | Uint8Array
}

// The search box opens only in the browser, but VitePress also builds the search index of every
// language for the server bundle.
export function skipServerSearchIndex() {
  return {
    name: 'skip-server-search-index',
    enforce: 'pre' as const,
    load(id: string, options?: { ssr?: boolean }): string | undefined {
      return options?.ssr && id === '/@localSearchIndex' ? 'export default {}' : undefined
    },
  }
}

// VitePress keeps both finished bundles until the last page is rendered, but it reads only names
// and imports from them. Their contents are already on disk.
export function releaseWrittenFiles() {
  return {
    name: 'release-written-files',
    apply: 'build' as const,
    writeBundle: {
      order: 'post' as const,
      sequential: true,
      handler(_options: unknown, bundle: Record<string, WrittenFile>): void {
        for (const file of Object.values(bundle)) {
          if (file.type === 'chunk') {
            file.code = ''
            file.modules = {}
          } else {
            file.source = ''
          }
        }
      },
    },
  }
}
