<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useLearning } from './useLearning'

const { t } = useLearning()
const checks = {
  'transaction-stuck': ['Queued', 'Timeout', 'Applied', 'Rejected', 'Expired'],
  'transaction-rejected': ['Rejected', 'HTTP 503'],
  'balance-unchanged': ['Applied', 'Queued', 'Rejected', 'Expired'],
  'sdk-connection': ['HTTP 503', 'Ready', 'DNS / TLS'],
  'faucet-failed': ['HTTP 404', 'HTTP 502', 'submit / Timeout', 'DNS / TLS'],
  'event-stream': ['stream_error', 'Last-Event-ID', 'HTTP 503'],
  'no-blocks': ['queue_size = 0', 'queue_size > 0', 'HTTP 503'],
}
type Symptom = keyof typeof checks
const symptoms = Object.keys(checks) as Symptom[]
const current = ref<Symptom>('transaction-stuck')
const result = ref('')
const sections = ref<Partial<Record<Symptom, { heading: string; advice: string }>>>({})

// Read the localized headings and first checks from this page, so the
// interactive choices and the no-JavaScript instructions always agree.
onMounted(() => {
  for (const id of symptoms) {
    const heading = document.getElementById(id)
    const lead = heading?.nextElementSibling
    const title = heading?.cloneNode(true) as HTMLElement | undefined
    title?.querySelector('.header-anchor')?.remove()
    if (!title || !lead) continue
    sections.value[id] = { heading: title.textContent.trim(), advice: lead.textContent.trim() }
  }
})

const destination = computed<Symptom>(() => {
  switch (result.value) {
    case 'Applied':
      return 'balance-unchanged'
    case 'Rejected':
      return 'transaction-rejected'
    case 'Expired':
    case 'Queued':
      return 'transaction-stuck'
    case 'DNS / TLS':
    case 'HTTP 503':
      return 'sdk-connection'
    default:
      return current.value
  }
})
function openChecks() {
  let next = document.getElementById(destination.value)?.nextElementSibling
  while (next && next.tagName !== 'H2') {
    if (next instanceof HTMLDetailsElement) {
      next.open = true
      break
    }
    next = next.nextElementSibling
  }
}
</script>

<template>
  <section
    v-if="sections[current]"
    class="learning-panel"
    :aria-label="t.symptom"
  >
    <label>{{ t.symptom }}
      <select
        v-model="current"
        @change="result = ''"
      >
        <option
          v-for="id in symptoms"
          :key="id"
          :value="id"
        >{{ sections[id]?.heading }}</option>
      </select>
    </label>
    <fieldset>
      <legend>{{ t.observation }}</legend>
      <div class="controls">
        <button
          v-for="value in checks[current]"
          :key="value"
          type="button"
          dir="ltr"
          :aria-pressed="result === value"
          @click="result = value === result ? '' : value"
        >
          {{ value }}
        </button>
      </div>
    </fieldset>
    <div
      class="notice"
      role="status"
    >
      {{ result === 'Expired' ? t.expired : sections[destination]?.advice }}
    </div>
    <div class="controls">
      <a
        class="action"
        :href="'#' + destination"
        @click="openChecks"
      > {{ sections[destination]?.heading }} ↓ </a>
    </div>
  </section>
</template>

<style scoped>
fieldset {
  min-width: 0;
}
legend {
  margin-bottom: 0.6rem;
}
</style>
