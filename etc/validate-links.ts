import { readFile, stat } from 'fs/promises'
import chalk from 'chalk'
import { P, match } from 'ts-pattern'
import { globby } from 'globby'
import path from 'path'
import * as htmlparser from 'htmlparser2'
import * as cssSelect from 'css-select'
import leven from 'leven'
import fastDiff from 'fast-diff'

interface Options {
  root: string
  publicPath?: string
}

type LinkIssues = Map<string, LinkIssue[]>

type LinkIssue = IssueMissingOtherFile | IssueMissingAnchorInOtherFile | IssueMissingAnchorInSelf

interface IssueMissingOtherFile {
  type: 'missing-other-file'
  file: string
}

interface IssueMissingAnchorInOtherFile {
  type: 'missing-id-in-other'
  file: string
  id: string
  similar?: string[]
}

interface IssueMissingAnchorInSelf {
  type: 'missing-id-in-self'
  id: string
  similar?: string[]
}

export async function scanAndReport(options: Options) {
  const issues = await scan(options)

  const count = countIssues(issues)
  if (count === 0) {
    console.log(chalk`{green ✓ Haven't detected any broken links}`)
  } else {
    const sortByFileName = <T extends [string, unknown]>(items: T[]): T[] => {
      const arr = [...items]
      arr.sort(([a], [b]) => {
        return a < b ? -1 : a > b ? 1 : 0
      })
      return arr
    }

    const formatFile = (file: string): string => {
      const relative = path.relative(options.root, file)
      const ext = path.extname(relative)
      return chalk`${relative.slice(0, -ext.length)}{reset.dim ${ext}}`
    }

    const formatSimilar = (origin: string, similar?: string[]) => {
      if (!similar?.length) return ''

      // format diffs
      const diffs = similar.map((x) => {
        const diff = fastDiff(origin, x)
          .map(([kind, piece]) => {
            return match(kind)
              .with(fastDiff.EQUAL, () => chalk.gray.dim(piece))
              .with(fastDiff.INSERT, () => chalk.bgGreenBright.black(piece))
              .with(fastDiff.DELETE, () => chalk.bgRedBright.black(piece))
              .exhaustive()
          })
          .join('')

        return chalk`{blue ${x}} {gray.dim (diff: ${diff}})`
      })

      return `. Here are similar ones:\n      ` + diffs.join('\n      ')
    }

    const formattedIssues = sortByFileName([...issues])
      .map(([file, issues]) => {
        const issuesFormatted: string = issues
          .map((issue) => {
            return (
              match(issue)
                // actually, it should never happen: VitePress disallows dead links to other pages
                .with({ type: 'missing-other-file' }, (x) => {
                  return (
                    chalk`  Broken link: {bold.red ${formatFile(x.file)}}\n    ` + chalk`{red Cannot find the file.}`
                  )
                })
                .with({ type: 'missing-id-in-other' }, (x) => {
                  return (
                    chalk`  Broken link: {bold ${formatFile(x.file)}{red #${x.id}}}` +
                    `\n    ` +
                    chalk`{red Cannot find the ID in the other file}` +
                    formatSimilar(x.id, x.similar)
                  )
                })
                .with({ type: 'missing-id-in-self' }, (x) => {
                  return (
                    chalk`  Broken link: {bold.red #${x.id}}\n    ` +
                    chalk`{red Cannot find the ID within the file itself}` +
                    formatSimilar(x.id, x.similar)
                  )
                })
                .exhaustive()
            )
          })
          .join('\n\n')

        return `${chalk.underline.bold(formatFile(file))} (issues: ${issues.length})\n${issuesFormatted}`
      })
      .join('\n\n')

    console.error(
      `${formattedIssues}\n\n${chalk.red(`× Found broken links. Total issues count: ${chalk.bold(count)}`)}`,
    )
    process.exit(1)
  }
}

function countIssues(issues: LinkIssues): number {
  let count = 0
  for (const x of issues.values()) {
    count += x.length
  }
  return count
}

export async function scan(options: Options): Promise<LinkIssues> {
  const files = await findFiles(options.root)

  const entries = await Promise.all(
    files.map(async (file) => {
      const html = await readFile(file, { encoding: 'utf-8' })
      const { links, anchors, resourceUrls } = scanLinksAndAnchorsInHTML(html)

      for (const url of resourceUrls) {
        assertUrlWithinPublicPath(url, options.publicPath)
      }

      const parsedLinks = links
        .map((x) => parseLink({ root: options.root, source: file, href: x, publicPath: options.publicPath }))
        .filter((x): x is Exclude<ParsedLink, LinkExternal> => x.type !== 'external')

      return { file, links: parsedLinks, anchors }
    }),
  )

  const graph = entries.reduce<Graph>((acc, { file, links, anchors }) => {
    acc.set(file, { links, anchors })
    return acc
  }, new Map())

  // Only parse HTML. A downloadable project must also exist in the build,
  // but its contents are not a document with headings or outgoing links.
  const downloads = new Set<string>()
  for (const { links } of entries) {
    for (const link of links) {
      if (link.type === 'other' && path.extname(link.file) !== '.html') downloads.add(link.file)
    }
  }
  for (const file of downloads) {
    const info = await stat(file).catch(() => undefined)
    if (info?.isFile() && info.size > 0) graph.set(file, { anchors: new Set(), links: [] })
  }

  return findIssuesInGraph(graph)
}

async function findFiles(root: string): Promise<string[]> {
  return globby(path.join(root, '**/*.html'))
}

const ANCHORS_QUERY = cssSelect.compile('[id]')

const LINKS_QUERY = cssSelect.compile('a[href]')

const URL_ATTRIBUTES_QUERY = cssSelect.compile('[href], [src], [srcset]')

function scanLinksAndAnchorsInHTML(html: string): {
  links: string[]
  anchors: Set<string>
  resourceUrls: string[]
} {
  const doc = htmlparser.parseDocument(html)

  const links = cssSelect.selectAll(LINKS_QUERY, doc.children).map((elem) => {
    return match(elem)
      .with({ name: 'a', attribs: { href: P.select(P.string) } }, (href) => href)
      .otherwise(() => {
        throw new Error('unexpected <a>')
      })
  })

  const anchors = new Set(
    cssSelect.selectAll(ANCHORS_QUERY, doc.children).map((elem) => {
      return match(elem)
        .with({ attribs: { id: P.select(P.string) } }, (id) => id)
        .otherwise(() => {
          throw new Error('unexpected element')
        })
    }),
  )

  const resourceUrls = cssSelect.selectAll(URL_ATTRIBUTES_QUERY, doc.children).flatMap((elem) => {
    if (!('attribs' in elem)) return []
    const { href, src, srcset } = elem.attribs
    const urls: string[] = []
    if (href) urls.push(href)
    if (src) urls.push(src)
    if (srcset) {
      urls.push(
        ...srcset
          .split(',')
          .map((candidate) => candidate.trim().split(/\s+/u)[0])
          .filter(Boolean),
      )
    }
    return urls
  })

  return { links, anchors, resourceUrls }
}

type ParsedLink = LinkSelfAnchor | LinkOtherFile | LinkExternal

export interface LinkSelfAnchor {
  type: 'self'
  anchor: string
}

export interface LinkOtherFile {
  type: 'other'
  file: string
  anchor?: string
}

export interface LinkExternal {
  type: 'external'
  url: URL
}

/** Reject a root-relative built URL that would escape a non-root deployment base. */
export function assertUrlWithinPublicPath(url: string, publicPath?: string): void {
  if (
    publicPath &&
    publicPath !== '/' &&
    url.startsWith('/') &&
    !url.startsWith('//') &&
    !new URL(url, 'http://dummy.dummy').pathname.startsWith(publicPath)
  ) {
    throw new Error(`root-relative URL escapes public path ${publicPath}: ${url}`)
  }
}

// export for tests
export function parseLink(opts: { root: string; source: string; href: string; publicPath?: string }): ParsedLink {
  const relative = path.relative(opts.root, opts.source)
  const DUMMY_ORIGIN = 'http://dummy.dummy'
  const url = new URL(opts.href, DUMMY_ORIGIN + (opts.publicPath ?? '/') + `${relative}`)
  assertUrlWithinPublicPath(opts.href, opts.publicPath)

  return match(url)
    .with(
      { origin: DUMMY_ORIGIN, pathname: P.select('pathname'), hash: P.select('hash') },
      ({ pathname, hash }): ParsedLink => {
        const anchor = hash ? hash.slice(1) : undefined

        let pathProcessed = pathname
        if (opts.publicPath && pathProcessed.startsWith(opts.publicPath)) {
          pathProcessed = pathProcessed.slice(opts.publicPath.length)
        }
        let file = path.join(opts.root, pathProcessed)
        if (!path.extname(file) || pathname.endsWith('/')) file = path.join(file, 'index.html')

        if (path.normalize(file) === path.normalize(opts.source)) {
          if (!anchor) return { type: 'other', file }
          return { type: 'self', anchor }
        }

        if (!file) throw new Error('STOP')

        return {
          type: 'other',
          file,
          anchor,
        }
      },
    )
    .otherwise((url): ParsedLink => {
      return {
        type: 'external',
        url,
      }
    })
}

type Graph = Map<string, { links: Exclude<ParsedLink, LinkExternal>[]; anchors: Set<string> }>

function findIssuesInGraph(graph: Graph): LinkIssues {
  const issues: LinkIssues = new Map()

  for (const [file, { links, anchors: selfAnchors }] of graph) {
    const fileIssues: LinkIssue[] = []

    for (const link of links) {
      match(link)
        .with({ type: 'self' }, ({ anchor }) => {
          if (!selfAnchors.has(anchor))
            fileIssues.push({
              type: 'missing-id-in-self',
              id: anchor,
              similar: findSimilarIds(selfAnchors, anchor),
            })
        })
        .with({ type: 'other' }, ({ file: otherFile, anchor }) => {
          const otherFileInGraph = graph.get(otherFile)
          if (!otherFileInGraph) {
            fileIssues.push({
              type: 'missing-other-file',
              file: otherFile,
            })
          } else if (anchor && !otherFileInGraph.anchors.has(anchor)) {
            fileIssues.push({
              type: 'missing-id-in-other',
              file: otherFile,
              id: anchor,
              similar: findSimilarIds(otherFileInGraph.anchors, anchor),
            })
          }
        })
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .otherwise(() => {})
    }

    if (fileIssues.length) issues.set(file, fileIssues)
  }

  return issues
}

function findSimilarIds(existing: Set<string>, id: string): string[] {
  const withDist = [...existing]
    .map((x) => ({ dist: leven(x, id), id: x }))
    .filter(({ dist }) => dist >= 1 && dist <= 3)

  withDist.sort((a, b) => a.dist - b.dist)

  return withDist.map(({ id }) => id)
}
