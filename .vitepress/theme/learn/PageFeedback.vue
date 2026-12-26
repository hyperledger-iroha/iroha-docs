<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { useLearning } from './useLearning'

const { page } = useData()
const { t, locale } = useLearning()
const endpoint = import.meta.env.VITE_FEEDBACK_URL
const status = ref<'idle' | 'sending' | 'sent' | 'failed'>('idle')
const report = computed(
  () =>
    'https://github.com/hyperledger-iroha/iroha-docs/issues/new?title=' +
    encodeURIComponent('[' + page.value.relativePath + '] '),
)

async function rate(helpful: boolean) {
  if (!endpoint || status.value === 'sending') return
  status.value = 'sending'
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        kind: 'other',
        feedback: helpful ? 'rating:helpful' : 'rating:unhelpful',
        location: { pathname: location.pathname },
        language: locale.value.lang,
      }),
    })
    status.value = response.ok ? 'sent' : 'failed'
  } catch {
    status.value = 'failed'
  }
}
</script>
<template>
  <footer class="page-feedback">
    <div
      v-if="endpoint"
      role="status"
    >
      <template v-if="status !== 'sent'">
        <strong>{{ t.helpful }}</strong>
        <p>{{ t.rating }}</p>
        <button
          v-for="choice in ['yes', 'no'] as const"
          :key="choice"
          type="button"
          :disabled="status === 'sending'"
          @click="rate(choice === 'yes')"
        >
          {{ t[choice] }}
        </button>
        <span v-if="status === 'failed'">{{ locale.feedback.unableToSendFeedback }}</span>
      </template>
      <span v-else>{{ locale.feedback.thankYou }}</span>
    </div>
    <a
      :href="report"
      target="_blank"
      rel="noreferrer"
    >{{ t.issue }} ↗</a>
  </footer>
</template>
<style scoped>
.page-feedback {
  margin-block: 2rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.9rem;
}
p {
  color: var(--vp-c-text-2);
}
a {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 0.24em;
}
button {
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  min-height: 44px;
  margin-inline-end: 0.6rem;
  margin-top: 0.6rem;
  padding: 0.45rem 1rem;
}
button:hover {
  border-color: var(--vp-c-brand-1);
}
</style>
