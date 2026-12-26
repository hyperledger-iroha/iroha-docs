<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useGraphicLabels } from '../graphics/labels'
import { useLearning } from './useLearning'
import { exampleSnapshot, hexOf, receipt, snapshot } from './ledger'

const { t } = useLearning()
const graphic = useGraphicLabels()
const view = ref(exampleSnapshot)
const mode = ref<'sample' | 'live'>('sample')
const selected = ref<ReturnType<typeof receipt> | undefined>(exampleSnapshot.transactions[0])
const query = ref('')
const message = ref<'loading' | 'error' | 'missing' | 'invalid' | null>(null)
const liveReceipt = ref(false)
let active: AbortController | undefined
onBeforeUnmount(() => active?.abort())

function select(item: typeof selected.value) {
  selected.value = item
  liveReceipt.value = mode.value === 'live'
  message.value = null
}

function reset() {
  query.value = ''
  mode.value = 'sample'
  view.value = exampleSnapshot
  select(view.value.transactions[0])
}

async function load(lookup: boolean) {
  if (message.value === 'loading') return
  const hash = lookup ? hexOf(query.value) : undefined
  if (lookup && !hash) {
    message.value = 'invalid'
    selected.value = undefined
    return
  }
  message.value = 'loading'
  selected.value = undefined
  const controller = new AbortController()
  active = controller
  const timer = setTimeout(() => controller.abort(), 10000)
  async function get(path: string) {
    const response = await fetch('https://taira.sora.org' + path, {
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(String(response.status))
    return response.json()
  }
  try {
    if (hash) {
      selected.value = receipt(await get('/v1/explorer/transactions/' + hash), hash)
      liveReceipt.value = true
      message.value = null
    } else {
      view.value = snapshot(
        ...(await Promise.all([
          get('/status'),
          get('/v1/explorer/blocks?limit=3'),
          get('/v1/explorer/transactions?limit=5'),
        ])),
      )
      mode.value = 'live'
      select(view.value.transactions[0])
    }
  } catch (error) {
    if (hash && error instanceof Error && error.message === '404') message.value = 'missing'
    else {
      reset()
      message.value = 'error'
    }
  } finally {
    clearTimeout(timer)
    controller.abort()
  }
}
</script>

<template>
  <section
    class="learning-panel"
    :aria-label="t.explore"
    :aria-busy="message === 'loading'"
  >
    <div class="controls">
      <strong>Taira · {{ t[mode] }}</strong>
      <button
        type="button"
        class="action"
        :disabled="message === 'loading'"
        @click="load(false)"
      >
        {{ t.load }}
      </button>
      <button
        v-if="mode === 'live' || liveReceipt"
        type="button"
        :disabled="message === 'loading'"
        @click="reset"
      >
        {{ t.reset }}
      </button>
    </div>
    <div class="counts">
      <span>{{ graphic('height') }}<b>{{ view.height }}</b></span>
      <span>peers<b>{{ view.peers }}</b></span>
      <span>{{ graphic('nodeQueue') }}<b>{{ view.queued }}</b></span>
    </div>
    <strong>{{ t.recent }}</strong>
    <p v-if="!view.blocks.length">
      {{ t.empty }}
    </p>
    <details
      v-for="block in view.blocks"
      :key="block.hash"
    >
      <summary>#{{ block.height }} · {{ block.total }} {{ t.blockCount }}</summary>
      <div dir="ltr">
        hash · {{ block.hash }}
      </div>
      <div dir="ltr">
        transactions_rejected · {{ block.rejected }}
      </div>
    </details>
    <strong>{{ t.transfers }}</strong>
    <span>{{ view.transactions.length ? t.select : t.empty }}</span>
    <div class="controls">
      <button
        v-for="tx in view.transactions"
        :key="tx.hash"
        type="button"
        :disabled="message === 'loading'"
        :aria-pressed="tx.hash === selected?.hash"
        :title="tx.hash"
        dir="ltr"
        @click="select(tx)"
      >
        {{ hexOf(tx.hash)?.slice(0, 8) }}… · {{ tx.status }}
      </button>
    </div>
    <form @submit.prevent="load(true)">
      <label for="public-taira-hash">{{ t.lookup }}</label>
      <div class="controls">
        <input
          id="public-taira-hash"
          v-model="query"
          type="text"
          maxlength="74"
          dir="ltr"
          required
          placeholder="0123…cdef"
          spellcheck="false"
          autocomplete="off"
        >
        <button
          :disabled="message === 'loading'"
          type="submit"
        >
          {{ t.check }}
        </button>
      </div>
    </form>
    <div role="status">
      <p
        v-if="message"
        class="notice"
      >
        {{ t[message] }}
      </p>
      <div
        v-if="selected"
        class="notice"
      >
        <strong>{{ graphic('nodeTransaction') }} · {{ t[liveReceipt ? 'live' : 'sample'] }}</strong>
        <dl>
          <dt>hash</dt>
          <dd dir="ltr">
            {{ selected.hash }}
          </dd>
          <dt>{{ graphic('nodeBlock') }}</dt>
          <dd>{{ selected.block ?? '—' }}</dd>
          <dt>status</dt>
          <dd dir="ltr">
            {{ selected.status }}
          </dd>
          <dt v-if="selected.authority">
            authority
          </dt>
          <dd
            v-if="selected.authority"
            dir="ltr"
          >
            {{ selected.authority }}
          </dd>
        </dl>
      </div>
    </div>
  </section>
</template>

<style scoped>
.counts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr));
  gap: 1rem;
  color: var(--vp-c-text-2);
}
.counts b {
  display: block;
  font-size: 1.5rem;
  color: var(--vp-c-text-1);
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
details {
  padding-block: 0.45rem;
  border-block-end: 1px solid var(--vp-c-divider);
}
summary {
  cursor: pointer;
  color: var(--iroha-ai);
}
details div {
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
}
input {
  flex: 1 1 9rem;
}
</style>
