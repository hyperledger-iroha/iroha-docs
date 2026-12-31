<script setup lang="ts">
import { useTask } from '@vue-kakuyaku/core'
import { useData, withBase } from 'vitepress'
import { MATRIX_LABELS } from './matrix-labels'
import { hasRecordedResults } from './matrix-results'
import { computed } from 'vue'
import CompatibilityMatrixTableIcon, { type Status } from './CompatibilityMatrixTableIcon.vue'

const { localeIndex } = useData()
const labels = computed(() => MATRIX_LABELS[localeIndex.value] ?? MATRIX_LABELS.root)
const statusLabels = computed(() => ({
  ok: labels.value.passed,
  failed: labels.value.failed,
  'no-data': labels.value.missing,
}))

const REQUEST_TIMEOUT_MS = 10_000
const DEFAULT_COMPAT_MATRIX_URL = withBase('/compat-matrix.json')

interface Matrix {
  source?: MatrixSource
  included_sdks: MatrixSdkDeclaration[]
  stories: MatrixStory[]
}

interface MatrixSource {
  repo?: string
  repo_url?: string
  revision?: string
  revision_url?: string
  dirty?: boolean
  generated_at?: string
  verification?: string
}

interface MatrixSdkDeclaration {
  name: string
}

interface MatrixStory {
  name: string
  results: MatrixStoryResult[]
}

interface MatrixStoryResult {
  status: Status
}

const configuredCompatMatrixUrl = import.meta.env.VITE_COMPAT_MATRIX_URL?.trim()
const COMPAT_MATRIX_URL = configuredCompatMatrixUrl || DEFAULT_COMPAT_MATRIX_URL

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isStatus(value: unknown): value is Status {
  return value === 'ok' || value === 'failed' || value === 'no-data'
}

function isSdkDeclaration(value: unknown): value is MatrixSdkDeclaration {
  return isRecord(value) && typeof value.name === 'string'
}

function isStoryResult(value: unknown): value is MatrixStoryResult {
  return isRecord(value) && isStatus(value.status)
}

function isStory(value: unknown): value is MatrixStory {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    Array.isArray(value.results) &&
    value.results.every(isStoryResult)
  )
}

function isMatrix(value: unknown): value is Matrix {
  return (
    isRecord(value) &&
    Array.isArray(value.included_sdks) &&
    value.included_sdks.every(isSdkDeclaration) &&
    Array.isArray(value.stories) &&
    value.stories.every(isStory)
  )
}

async function fetchMatrix(): Promise<Matrix> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(COMPAT_MATRIX_URL, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data: unknown = await response.json()

    if (!isMatrix(data)) {
      throw new Error(labels.value.unavailable)
    }

    return data
  } finally {
    clearTimeout(timeout)
  }
}

const task = useTask<Matrix>(() => fetchMatrix(), { immediate: true })

const table = computed(() => {
  if (!task.state.fulfilled) return null
  const data = task.state.fulfilled.value

  const headers = [labels.value.scenario, ...data.included_sdks.map((x) => x.name)]
  const rows = data.stories.map((story) => {
    return {
      story: story.name,
      results: data.included_sdks.map((_, i) => story.results[i]?.status ?? 'no-data'),
    }
  })

  return { headers, rows, hasResults: hasRecordedResults(rows) }
})

function toHttpUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined

  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined
  } catch {
    return undefined
  }
}

const matrixSource = computed(() => {
  if (!task.state.fulfilled) return null

  const { source } = task.state.fulfilled.value
  if (!source) return null

  return {
    repo: source.repo,
    repoUrl: toHttpUrl(source.repo_url),
    revision: source.revision,
    revisionUrl: toHttpUrl(source.revision_url),
    dirty: source.dirty,
    generatedAt: source.generated_at,
    verification: source.verification,
  }
})

const rejectionReason = computed(() => {
  if (!task.state.rejected) return null
  const reason = task.state.rejected.reason
  return reason instanceof Error && /^HTTP \d{3}$/u.test(reason.message) ? reason.message : ''
})
</script>

<template>
  <div v-if="table">
    <p
      v-if="!table.hasResults"
      role="status"
    >
      {{ labels.pending }}
      <a href="#what-each-sdk-contains">{{ labels.features }}</a>
    </p>
    <table
      v-else
      :aria-label="labels.scenario"
    >
      <thead>
        <tr>
          <th
            v-for="name in table.headers"
            :key="name"
            scope="col"
          >
            {{ name }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, i) in table.rows"
          :key="i"
        >
          <th scope="row">
            {{ row.story }}
          </th>
          <td
            v-for="(status, j) in row.results"
            :key="j"
            class="status-cell"
            :title="statusLabels[status]"
          >
            <CompatibilityMatrixTableIcon
              :status="status"
              aria-hidden="true"
            />
            <span class="sr-only">{{ statusLabels[status] }}</span>
          </td>
        </tr>
      </tbody>
    </table>

    <p
      v-if="matrixSource"
      class="compat-source"
    >
      {{ labels.source }} ·
      <a
        v-if="matrixSource.repo && matrixSource.repoUrl"
        :href="matrixSource.repoUrl"
        target="_blank"
        rel="noreferrer"
      >
        {{ matrixSource.repo }}
      </a>
      <span v-else-if="matrixSource.repo">{{ matrixSource.repo }}</span>
      <template v-if="matrixSource.revision">
        @
        <a
          v-if="matrixSource.revisionUrl"
          :href="matrixSource.revisionUrl"
          target="_blank"
          rel="noreferrer"
        >
          {{ matrixSource.revision }}
        </a>
        <span v-else>{{ matrixSource.revision }}</span>
      </template>
      <template v-if="matrixSource.dirty">
        · {{ labels.dirty }}
      </template>
      <template v-if="matrixSource.generatedAt">
        · {{ labels.generated }} <bdi>{{ matrixSource.generatedAt }}</bdi>
      </template>
      <template v-if="matrixSource.verification">
        · {{ labels.verification }} <code>{{ matrixSource.verification }}</code>
      </template>
    </p>
  </div>

  <div
    v-else
    class="border rounded p-2 my-4"
  >
    <div
      v-if="task.state.pending"
      class="flex space-x-2 items-center"
      role="status"
    >
      <span>{{ labels.loading }}</span>
    </div>
    <div
      v-else-if="task.state.rejected"
      class="compat-error"
      role="alert"
    >
      <strong>{{ labels.unavailable }}</strong>
      <bdi v-if="rejectionReason">{{ rejectionReason }}</bdi>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.border {
  border-color: var(--vp-c-border);
}

.compat-error {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  bdi {
    color: var(--vp-c-text-2);
  }
}

.compat-source {
  color: var(--vp-c-text-2);
  font-size: 0.9rem;
  margin-top: 0.75rem;
  overflow-wrap: anywhere;
}

td.status-cell {
  font-size: 1.3em;
  padding: 0;

  svg {
    margin-left: auto;
    margin-right: auto;
  }
}
</style>
