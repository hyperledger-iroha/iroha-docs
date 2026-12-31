import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { IROHA_REPOSITORY } from './provenance'
import { validateProvenance } from './validate-provenance'

async function fixture(targetContent = 'generated\n') {
  const root = await mkdtemp(path.join(os.tmpdir(), 'iroha-docs-provenance-'))
  await mkdir(path.join(root, 'provenance'))
  await mkdir(path.join(root, 'src', 'snippets'), { recursive: true })
  await writeFile(path.join(root, 'src', 'snippets', 'fixture.txt'), targetContent)
  const digest = createHash('sha256').update(targetContent).digest('hex')
  await writeFile(
    path.join(root, 'provenance', 'iroha.json'),
    JSON.stringify({
      schema_version: 1,
      source: {
        repository: IROHA_REPOSITORY,
        track: { branch: 'optimizations', release_tags: 'v3*' },
        ref: 'refs/heads/optimizations',
        commit: '0123456789abcdef0123456789abcdef01234567',
      },
      artifacts: [
        {
          id: 'fixture',
          kind: 'copy',
          source: 'defaults/fixture.txt',
          source_sha256: digest,
          target: 'src/snippets/fixture.txt',
          sha256: digest,
        },
      ],
    }),
  )
  return root
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function editManifest(root: string, edit: (manifest: any) => void) {
  const manifestPath = path.join(root, 'provenance', 'iroha.json')
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
  edit(manifest)
  await writeFile(manifestPath, JSON.stringify(manifest))
}

describe('artifact provenance validation', () => {
  test('accepts a pinned source and matching artifact hash', async () => {
    expect(await validateProvenance(await fixture())).toEqual([])
  })

  test('checks the sources and the extractor of an extracted artifact', async () => {
    const root = await fixture()
    const extract = (id: string, sources: string[]) =>
      editManifest(root, (manifest) => {
        const { target, sha256: digest } = manifest.artifacts[0]
        manifest.artifacts = [{ id, kind: 'extract', sources, target, sha256: digest }]
      })
    await extract('config-parameters', ['crates/iroha_config/src/parameters/user.rs'])
    expect(await validateProvenance(root)).toEqual([])
    await extract('config-parameters', ['../secret.rs'])
    expect(await validateProvenance(root)).toEqual([
      'config-parameters: sources must be safe repository-relative paths',
    ])
    await extract('unregistered', ['crates/iroha_config/src/parameters/user.rs'])
    expect(await validateProvenance(root)).toEqual(['unregistered: no extractor is registered for this artifact'])
  })

  test('accepts a pin taken from a tracked release tag', async () => {
    const root = await fixture()
    await editManifest(root, (manifest) => {
      manifest.source.ref = 'refs/tags/v3.0.0'
    })
    expect(await validateProvenance(root)).toEqual([])
  })

  test('rejects target drift', async () => {
    const root = await fixture()
    await writeFile(path.join(root, 'src', 'snippets', 'fixture.txt'), 'drifted\n')
    expect(await validateProvenance(root)).toContain('fixture: target hash mismatch for src/snippets/fixture.txt')
  })

  test('rejects a pin from a ref outside the tracked branch and release tags', async () => {
    const root = await fixture()
    await editManifest(root, (manifest) => {
      manifest.source.ref = 'refs/heads/feature'
    })
    expect(await validateProvenance(root)).toContain(
      'provenance/iroha.json: source.ref must be the tracked branch refs/heads/optimizations',
    )

    await editManifest(root, (manifest) => {
      manifest.source.ref = 'refs/tags/v2.0.0'
    })
    expect(await validateProvenance(root)).toContain(
      'provenance/iroha.json: source.ref must be a tracked v3* release tag',
    )
  })

  test('requires the tracking policy and a well-formed ref', async () => {
    const root = await fixture()
    await editManifest(root, (manifest) => {
      manifest.source.ref = 'optimizations'
      manifest.source.track = { branch: '../main', release_tags: 'v3 *' }
    })
    expect(await validateProvenance(root)).toEqual(
      expect.arrayContaining([
        'provenance/iroha.json: source.track.branch must be a branch name',
        'provenance/iroha.json: source.track.release_tags must be a tag glob such as v3*',
        'provenance/iroha.json: source.ref must be refs/heads/<branch> or refs/tags/<tag>',
      ]),
    )

    await editManifest(root, (manifest) => {
      delete manifest.source.track
    })
    expect(await validateProvenance(root)).toContain(
      'provenance/iroha.json: source.track must name the tracked branch and release tag glob',
    )
  })

  test('accepts a publication with its own commit and checks its fields', async () => {
    const root = await fixture()
    const content = '%PDF-1.7\n'
    await mkdir(path.join(root, 'src', 'public', 'downloads'), { recursive: true })
    await writeFile(path.join(root, 'src', 'public', 'downloads', 'paper.pdf'), content)
    const publication = {
      id: 'paper',
      source: 'specs/paper/paper.tex',
      ref: 'refs/heads/optimizations',
      commit: 'fedcba9876543210fedcba9876543210fedcba98',
      target: 'src/public/downloads/paper.pdf',
      sha256: createHash('sha256').update(content).digest('hex'),
    }
    const publish = (changes: Record<string, unknown>) =>
      editManifest(root, (manifest) => {
        manifest.publications = [{ ...publication, ...changes }]
      })

    await publish({})
    expect(await validateProvenance(root)).toEqual([])

    await publish({ source: '../paper.tex', ref: 'refs/heads/feature', commit: 'optimizations', engine: 'xelatex' })
    expect(await validateProvenance(root)).toEqual([
      'paper: engine is not a supported field',
      'paper: source must be a safe repository-relative path',
      'paper: commit must be a full 40-character Git commit',
      'paper: ref must be the tracked branch refs/heads/optimizations',
    ])

    await publish({ sha256: '0'.repeat(64) })
    expect(await validateProvenance(root)).toEqual(['paper: target hash mismatch for src/public/downloads/paper.pdf'])
  })

  test('limits publications to PDFs in the downloads directory', async () => {
    const root = await fixture()
    await editManifest(root, (manifest) => {
      const { sha256: digest } = manifest.artifacts[0]
      const { commit, ref } = manifest.source
      const target = 'src/snippets/fixture.txt'
      manifest.publications = [{ id: 'fixture', source: 'defaults/fixture.txt', ref, commit, target, sha256: digest }]
    })
    expect(await validateProvenance(root)).toEqual([
      'provenance/iroha.json: duplicate or empty publication id fixture',
      'provenance/iroha.json: duplicate publication target src/snippets/fixture.txt',
      'fixture: a publication must be a PDF in src/public/downloads',
    ])
  })

  test('rejects retired pending-state fields', async () => {
    const root = await fixture()
    await editManifest(root, (manifest) => {
      manifest.source.refresh_state = 'awaiting-signed-source-commit'
      manifest.artifacts[0].status = 'pending-signed-source-commit'
    })
    expect(await validateProvenance(root)).toEqual([
      'provenance/iroha.json: source.refresh_state is not a supported field',
      'fixture: status is not a supported field',
    ])
  })
})
