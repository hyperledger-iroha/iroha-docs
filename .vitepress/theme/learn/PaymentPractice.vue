<script setup lang="ts">
import { ref, computed } from 'vue'
import { useLearning } from './useLearning'
import { useGraphicLabels } from '../graphics/labels'
import { exampleAddress, exampleSnapshot } from './ledger'
const { t, locale } = useLearning()
const graphic = useGraphicLabels()
const outcome = ref<'Applied' | 'Rejected' | 'Expired' | 'Timeout'>('Applied')
const declined = ref(false)
const index = ref(0)
const steps = computed(() => {
  const path = ['review', 'queued'] as const
  switch (outcome.value) {
    case 'Expired':
      return [...path, 'expired'] as const
    case 'Rejected':
      return [...path, 'rejected'] as const
    case 'Timeout':
      return [...path, 'timeout', 'applied'] as const
    default:
      return [...path, 'approved', 'committed', 'applied'] as const
  }
})
const step = computed(() => (declined.value ? 'declined' : steps.value[index.value]))
const finished = computed(() => declined.value || index.value === steps.value.length - 1)
function reset() {
  index.value = 0
  declined.value = false
}
</script>

<template>
  <section
    class="learning-panel"
    :aria-label="t.outcome"
  >
    <label>{{ t.outcome }}
      <select
        v-model="outcome"
        @change="reset"
      >
        <option
          v-for="result in ['Applied', 'Rejected', 'Expired', 'Timeout']"
          :key="result"
          :value="result"
        >
          {{ result }}
        </option>
      </select>
    </label>
    <dl>
      <dt>{{ t.network }}</dt>
      <dd>Taira · {{ t.sample }}</dd>
      <dt>{{ graphic('nodeRecipient') }}</dt>
      <dd dir="ltr">
        {{ exampleAddress }}
      </dd>
      <dt>{{ t.amount }}</dt>
      <dd dir="ltr">
        1 XOR
      </dd>
      <dt>{{ t.fee }}</dt>
      <dd dir="ltr">
        0.01 XOR
      </dd>
      <dt>{{ t.balance }}</dt>
      <dd dir="ltr">
        {{ step === 'applied' ? '4 → 5' : '4' }} XOR
      </dd>
      <template v-if="index">
        <dt>hash</dt>
        <dd dir="ltr">
          {{ exampleSnapshot.transactions[0].hash }}
        </dd>
      </template>
    </dl>
    <div
      class="notice"
      role="status"
    >
      <strong
        v-if="index"
        dir="ltr"
      >{{ step[0].toUpperCase() + step.slice(1) }}</strong>
      {{ t[step] }}
    </div>
    <progress
      v-if="!declined"
      :value="index + 1"
      :max="steps.length"
      :aria-label="graphic('step')"
    />
    <div class="controls">
      <button
        v-if="!finished"
        type="button"
        class="action"
        @click="index++"
      >
        {{ !index ? t.confirm : step === 'timeout' ? t.resume : locale.theme.nextPage }}
      </button>
      <button
        v-if="step === 'review'"
        type="button"
        @click="declined = true"
      >
        {{ t.reject }}
      </button>
      <button
        v-else
        type="button"
        @click="reset"
      >
        {{ t.reset }}
      </button>
    </div>
  </section>
</template>
<style scoped>
progress {
  width: 100%;
  accent-color: var(--iroha-wakatake);
  height: 0.5rem;
}
strong {
  display: block;
  color: var(--iroha-ai);
}
</style>
