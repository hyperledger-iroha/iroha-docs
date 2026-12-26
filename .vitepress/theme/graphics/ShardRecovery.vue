<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGraphicLabels } from './labels'
import PlayButton from './PlayButton.vue'
import { usePlayback } from './usePlayback'

/** One RS16 stripe: four data rows and two parity rows. Any four of the six rebuild the payload. */
const DATA = 4
const ROWS = ['D1', 'D2', 'D3', 'D4', 'P1', 'P2'] as const
/** Rows lost at each beat of the demonstration. */
const DEMO: number[][] = [[], [1], [1, 3], [], [0], [0, 4], [0, 2, 4], []]
const DWELL = 2400

const label = useGraphicLabels()
const root = ref<HTMLElement | null>(null)
const lost = ref(new Set<number>())
const beat = ref(0)
let elapsed = 0

const { playing, toggle } = usePlayback(root, (deltaMs) => {
  elapsed += deltaMs
  if (elapsed < DWELL) return
  elapsed = 0
  beat.value = (beat.value + 1) % DEMO.length
  lost.value = new Set(DEMO[beat.value])
})

function flip(row: number): void {
  playing.value = false
  const next = new Set(lost.value)
  if (!next.delete(row)) next.add(row)
  lost.value = next
}

const available = computed(() => ROWS.length - lost.value.size)
const recoverable = computed(() => available.value >= DATA)
const status = computed(() => {
  if (!recoverable.value) return label('shardMissing')
  return [...lost.value].some((row) => row < DATA) ? label('shardRebuilt') : label('shardIntact')
})
</script>

<template>
  <figure
    ref="root"
    class="shards"
  >
    <div
      class="shards__rows"
      role="group"
      :aria-label="label('shardTitle')"
      dir="ltr"
    >
      <button
        v-for="(name, row) in ROWS"
        :key="name"
        type="button"
        class="shards__row"
        :class="{ 'is-parity': row >= DATA, 'is-lost': lost.has(row) }"
        :aria-pressed="!lost.has(row)"
        :aria-label="`${row < DATA ? label('shardData') : label('shardParity')} ${name}`"
        @click="flip(row)"
      >
        <span>{{ name }}</span>
      </button>
    </div>
    <div
      class="shards__payload"
      :class="{ 'is-broken': !recoverable }"
      aria-hidden="true"
      dir="ltr"
    >
      <span
        v-for="row in DATA"
        :key="row"
        class="shards__part"
        :class="{ 'is-rebuilt': recoverable && lost.has(row - 1), 'is-gone': !recoverable && lost.has(row - 1) }"
      >{{ ROWS[row - 1] }}</span>
    </div>
    <p
      class="shards__status"
      aria-live="polite"
    >
      <strong>{{ available }}/{{ ROWS.length }}</strong> {{ status }}
    </p>
    <div class="shards__bar">
      <PlayButton
        :playing="playing"
        @toggle="toggle"
      />
      <span class="shards__key is-data">{{ label('shardData') }}</span>
      <span class="shards__key is-parity">{{ label('shardParity') }}</span>
      <span class="shards__hint">{{ label('shardHint') }}</span>
    </div>
  </figure>
</template>

<style lang="scss">
.vp-doc .shards,
.shards {
  margin: 2rem 0;
  padding: clamp(1rem, 3vw, 2rem);
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;

  &__rows {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: clamp(6px, 1.5vw, 14px);
    max-width: 34rem;
    margin: 0 auto;
  }

  &__row {
    --tone: var(--iroha-ai);

    display: grid;
    place-items: center;
    height: 5.5rem;
    font-family: var(--vp-font-family-mono);
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--vp-c-bg);
    background: var(--tone);
    border-radius: 8px;
    box-shadow: inset 0 0 0 1.5px var(--tone);
    transition:
      transform 0.45s cubic-bezier(0.3, 1.3, 0.5, 1),
      color 0.3s,
      background-color 0.3s;

    &.is-parity {
      --tone: var(--iroha-yama);
    }

    &:hover {
      transform: translateY(-3px);
    }

    &:focus-visible {
      outline: 2px solid var(--vp-c-brand-1);
      outline-offset: 3px;
    }

    &.is-lost {
      color: var(--tone);
      background: transparent;
      opacity: 0.55;
      transform: translateY(12px) scaleY(0.82);
    }
  }

  &__payload {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    max-width: 34rem;
    margin: 1.75rem auto 0;
    overflow: hidden;
    border-radius: 10px;
    box-shadow: 0 0 0 1.5px var(--iroha-wakatake);
    transition: box-shadow 0.4s;

    &.is-broken {
      box-shadow: 0 0 0 1.5px var(--iroha-hi);
    }
  }

  &__part {
    position: relative;
    display: grid;
    place-items: center;
    height: 2.75rem;
    font-family: var(--vp-font-family-mono);
    font-size: 0.8rem;
    color: var(--vp-c-text-1);
    background: color-mix(in srgb, var(--iroha-wakatake) 16%, transparent);
    transition: background-color 0.4s;

    & + & {
      border-inline-start: 1px solid var(--vp-c-divider);
    }

    &.is-rebuilt {
      animation: shard-rebuild 0.9s 0.35s cubic-bezier(0.2, 0.8, 0.3, 1) both;
    }

    &.is-gone {
      color: transparent;
      background: transparent;
    }

    .is-broken &:not(.is-gone) {
      background: color-mix(in srgb, var(--vp-c-text-3) 14%, transparent);
    }
  }

  &__status {
    margin: 1rem 0 0;
    text-align: center;

    strong {
      margin-inline-end: 0.4rem;
      font-family: var(--vp-font-family-mono);
    }
  }

  &__bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.1rem;
    align-items: center;
    justify-content: center;
    margin-top: 0.75rem;
    font-size: 0.85rem;
    color: var(--vp-c-text-2);
  }

  &__key {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;

    &::before {
      width: 0.7rem;
      height: 0.7rem;
      content: '';
      background: var(--iroha-ai);
      border-radius: 3px;
    }

    &.is-parity::before {
      background: var(--iroha-yama);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &__row,
    &__part,
    &__payload {
      transition: none;
      animation: none !important;
    }
  }
}

@keyframes shard-rebuild {
  from {
    clip-path: inset(0 100% 0 0);
    background: color-mix(in srgb, var(--iroha-wakatake) 75%, transparent);
  }

  to {
    clip-path: inset(0);
    background: color-mix(in srgb, var(--iroha-wakatake) 34%, transparent);
  }
}
</style>
