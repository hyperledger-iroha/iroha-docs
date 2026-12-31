<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { faultTolerance, planRound, quorum, type Phase, type Round } from './committee'
import { useGraphicLabels, type GraphicLabel } from './labels'
import PlayButton from './PlayButton.vue'
import { usePlayback } from './usePlayback'

const props = withDefaults(
  defineProps<{
    /** Committee size on load. Valid committees have 3f + 1 members. */
    size?: number
    /** Show the committee size control. */
    controls?: boolean
  }>(),
  { size: 7, controls: false },
)

const SIZES = [4, 7, 10]
const CHAIN_LENGTH = 5
const PHASE_LABELS: Record<Phase, GraphicLabel> = {
  propose: 'phasePropose',
  prepare: 'phasePrepare',
  prepareQc: 'phasePrepareQc',
  commit: 'phaseCommit',
  commitQc: 'phaseCommitQc',
  waiting: 'phaseWaiting',
  timeout: 'phaseTimeout',
  stalled: 'phaseStalled',
}

const label = useGraphicLabels()
const root = ref<HTMLElement | null>(null)

const size = ref(props.size)
const offline = ref(new Set<number>())
const height = ref(6)
const view = ref(0)
const beatIndex = ref(0)
const elapsed = ref(0)
const round = ref<Round>(planRound(size.value, height.value, view.value, offline.value))

const beat = computed(() => round.value.beats[beatIndex.value])
const progress = computed(() => Math.min(elapsed.value / beat.value.duration, 1))
const online = computed(() => size.value - offline.value.size)

function replan(): void {
  round.value = planRound(size.value, height.value, view.value, offline.value)
  beatIndex.value = 0
  elapsed.value = 0
}

function advance(deltaMs: number): void {
  elapsed.value += deltaMs
  if (elapsed.value < beat.value.duration) return
  if (beatIndex.value + 1 < round.value.beats.length) {
    beatIndex.value += 1
    elapsed.value = 0
    return
  }
  if (round.value.outcome === 'committed') {
    height.value += 1
    view.value = 0
  } else if (round.value.outcome === 'nextView') {
    view.value += 1
  }
  replan()
}

const { playing, toggle } = usePlayback(root, advance)

function toggleValidator(member: number): void {
  const next = new Set(offline.value)
  if (!next.delete(member)) next.add(member)
  offline.value = next
  view.value = 0
  replan()
}

watch(size, () => {
  offline.value = new Set()
  view.value = 0
  replan()
})

/* Geometry, in viewBox units around a centre at (0, 0). */
const TIP = 150
const angle = (member: number) => (360 / size.value) * member

const petalPath = computed(() => {
  const half = Math.min(46, Math.tan(Math.PI / size.value) * 96)
  return [
    `M0 -42`,
    `C${-half * 0.7} -62 ${-half * 1.25} -112 ${-half * 0.42} -${TIP}`,
    `L0 -${TIP - 17}`,
    `L${half * 0.42} -${TIP}`,
    `C${half * 1.25} -112 ${half * 0.7} -62 0 -42Z`,
  ].join('')
})

function point(member: number, radius: number): { x: number; y: number } {
  const radians = ((angle(member) - 90) * Math.PI) / 180
  return { x: Math.cos(radians) * radius, y: Math.sin(radians) * radius }
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

const packets = computed(() => {
  // Broadcasts between every pair would hide the petals, so draw a sample of them.
  const all = beat.value.packets
  const shown = all.length > 24 ? all.filter((_, index) => index % Math.ceil(all.length / 24) === 0) : all
  const t = ease(Math.min(progress.value * 1.25, 1))
  return shown.map(({ from, to }) => {
    const start = point(from, 104)
    const end = point(to, 104)
    // Bend each path toward the centre.
    const x = (1 - t) ** 2 * start.x + t ** 2 * end.x
    const y = (1 - t) ** 2 * start.y + t ** 2 * end.y
    return { key: `${from}-${to}`, x, y, path: `M${start.x} ${start.y}Q0 0 ${end.x} ${end.y}` }
  })
})

type PetalState = 'idle' | 'ready' | 'prepared' | 'committed' | 'offline'

function petalState(member: number): PetalState {
  if (offline.value.has(member)) return 'offline'
  const { phase, voters } = beat.value
  if (phase === 'commitQc') return 'committed'
  const voted = voters.includes(member)
  if (phase === 'commit') return voted ? 'committed' : 'ready'
  if (phase === 'prepare' || phase === 'prepareQc') return voted ? 'prepared' : 'ready'
  if (phase === 'propose') return progress.value > 0.75 || member === round.value.roles.leader ? 'ready' : 'idle'
  return 'idle'
}

const petals = computed(() =>
  Array.from({ length: size.value }, (_, member) => ({
    member,
    state: petalState(member),
    role:
      member === round.value.roles.leader
        ? ('leader' as const)
        : member === round.value.roles.proxyTail
          ? ('proxyTail' as const)
          : undefined,
  })),
)

/* The ring around the block closes once per certificate. */
const RING = 2 * Math.PI * 34
const ringFill = computed(() => {
  const { phase } = beat.value
  if (phase === 'prepare') return progress.value * 0.5
  if (phase === 'prepareQc') return 0.5
  if (phase === 'commit') return 0.5 + progress.value * 0.5
  return phase === 'commitQc' ? 1 : 0
})

const isFinal = computed(() => beat.value.phase === 'commitQc')
const chain = computed(() => {
  const tip = isFinal.value ? height.value : height.value - 1
  return Array.from({ length: CHAIN_LENGTH }, (_, index) => tip - CHAIN_LENGTH + 1 + index).filter(
    (block) => block >= 0,
  )
})
</script>

<template>
  <div
    ref="root"
    class="committee"
    :class="{ 'is-final': isFinal, 'is-stalled': beat.phase === 'stalled' }"
  >
    <svg
      class="committee__flower"
      viewBox="-190 -190 380 380"
      role="group"
      :aria-label="label('committeeTitle')"
    >
      <g
        v-for="petal in petals"
        :key="petal.member"
        class="committee__petal"
        :class="`is-${petal.state}`"
        :transform="`rotate(${angle(petal.member)})`"
        role="button"
        tabindex="0"
        :aria-pressed="petal.state === 'offline'"
        :aria-label="`${petal.member + 1}: ${petal.state === 'offline' ? label('offline') : label('online')}`"
        @click="toggleValidator(petal.member)"
        @keydown.enter.prevent="toggleValidator(petal.member)"
        @keydown.space.prevent="toggleValidator(petal.member)"
      >
        <path
          class="committee__petal-shape"
          :d="petalPath"
        />
        <path
          class="committee__petal-vein"
          :d="`M0 -58V-${TIP - 34}`"
        />
        <circle
          v-if="petal.role"
          class="committee__role"
          :class="`is-${petal.role}`"
          :cy="-TIP"
          r="6.5"
        />
      </g>

      <g class="committee__packets">
        <g
          v-for="packet in packets"
          :key="packet.key"
        >
          <path
            class="committee__route"
            :d="packet.path"
          />
          <circle
            class="committee__packet"
            :cx="packet.x"
            :cy="packet.y"
            r="4.2"
          />
        </g>
      </g>

      <circle
        class="committee__ring-track"
        r="34"
      />
      <circle
        class="committee__ring"
        r="34"
        transform="rotate(-90)"
        :stroke-dasharray="RING"
        :stroke-dashoffset="RING * (1 - ringFill)"
      />
      <path
        class="committee__block"
        d="M0 -25 21.6 -12.5V12.5L0 25-21.6 12.5V-12.5Z"
      />
      <text
        class="committee__height"
        y="5"
        text-anchor="middle"
      >{{ height }}</text>
    </svg>

    <div class="committee__panel">
      <p
        class="committee__phase"
        aria-live="off"
      >
        {{ label(PHASE_LABELS[beat.phase]) }}
      </p>

      <ol
        class="committee__chain"
        aria-hidden="true"
      >
        <TransitionGroup name="chain">
          <li
            v-for="block in chain"
            :key="block"
          >
            {{ block }}
          </li>
        </TransitionGroup>
      </ol>

      <dl class="committee__facts">
        <div>
          <dt>{{ label('online') }}</dt>
          <dd>{{ online }}/{{ size }}</dd>
        </div>
        <div>
          <dt>{{ label('quorum') }}</dt>
          <dd>{{ quorum(size) }}</dd>
        </div>
        <div>
          <dt>{{ label('view') }}</dt>
          <dd>{{ view }}</dd>
        </div>
        <div class="committee__key">
          <dt><i class="is-leader" />{{ label('leader') }}</dt>
          <dt><i class="is-proxyTail" />{{ label('proxyTail') }}</dt>
        </div>
      </dl>

      <div class="committee__bar">
        <PlayButton
          :playing="playing"
          @toggle="toggle"
        />
        <fieldset
          v-if="controls"
          class="committee__sizes"
        >
          <legend>{{ label('committeeSize') }}</legend>
          <label
            v-for="option in SIZES"
            :key="option"
          >
            <input
              v-model="size"
              type="radio"
              name="committee-size"
              :value="option"
            >
            <span>{{ option }} <small>f={{ faultTolerance(option) }}</small></span>
          </label>
        </fieldset>
        <p class="committee__hint">
          {{ label('committeeHint') }}
        </p>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.committee {
  --bloom: var(--iroha-hi);

  display: grid;
  gap: 0.5rem;
  width: 100%;
  text-align: start;

  &__flower {
    width: 100%;
    max-width: 30rem;
    margin-inline: auto;
    overflow: visible;
  }

  &__petal {
    cursor: pointer;
    outline: none;

    &-shape {
      fill: var(--bloom);
      fill-opacity: 0.05;
      stroke: var(--bloom);
      stroke-width: 1.5;
      stroke-linejoin: round;
      transform-origin: 0 0;
      transform: scale(0.9);
      transition:
        fill-opacity 0.45s ease,
        stroke-opacity 0.45s ease,
        transform 0.7s cubic-bezier(0.2, 1.4, 0.4, 1);
    }

    &-vein {
      fill: none;
      stroke: var(--vp-c-bg);
      stroke-opacity: 0;
      stroke-width: 1.5;
      stroke-linecap: round;
      transition: stroke-opacity 0.45s ease;
    }

    &.is-ready .committee__petal-shape {
      fill-opacity: 0.16;
    }

    &.is-prepared .committee__petal-shape {
      fill-opacity: 0.48;
    }

    &.is-committed {
      .committee__petal-shape {
        fill-opacity: 1;
        transform: scale(1);
      }

      .committee__petal-vein {
        stroke-opacity: 0.6;
      }
    }

    &.is-offline .committee__petal-shape {
      fill: var(--vp-c-text-3);
      fill-opacity: 0.06;
      stroke: var(--vp-c-text-3);
      stroke-dasharray: 4 5;
      transform: scale(0.8);
    }

    .committee__role {
      transform: scale(0.9);
      transition: transform 0.7s cubic-bezier(0.2, 1.4, 0.4, 1);
    }

    &.is-committed .committee__role {
      transform: scale(1);
    }

    &:hover .committee__petal-shape,
    &:focus-visible .committee__petal-shape {
      stroke-width: 3;
    }
  }

  &__packets {
    pointer-events: none;
  }

  &__route {
    fill: none;
    stroke: var(--iroha-ai);
    stroke-opacity: 0.22;
    stroke-width: 1;
  }

  &__packet {
    fill: var(--iroha-ai);
    stroke: var(--vp-c-bg);
    stroke-width: 1.5;
  }

  &__ring-track {
    fill: var(--vp-c-bg);
    stroke: var(--vp-c-divider);
    stroke-width: 3;
  }

  &__ring {
    fill: none;
    stroke: var(--iroha-wakatake);
    stroke-width: 3;
    stroke-linecap: round;
  }

  &__block {
    fill: var(--vp-c-bg);
    stroke: var(--vp-c-text-2);
    stroke-width: 1.5;
    stroke-linejoin: round;
    transition:
      fill 0.3s,
      stroke 0.3s;
  }

  &__height {
    font-family: var(--vp-font-family-mono);
    font-size: 14px;
    font-weight: 600;
    fill: var(--vp-c-text-1);
    transition: fill 0.3s;
  }

  &.is-final {
    .committee__block {
      fill: var(--iroha-wakatake);
      stroke: var(--iroha-wakatake);
    }

    .committee__height {
      fill: var(--vp-c-bg);
    }
  }

  .is-leader {
    fill: var(--iroha-yama);
    background: var(--iroha-yama);
  }

  .is-proxyTail {
    fill: var(--iroha-ai);
    background: var(--iroha-ai);
  }

  &__panel {
    display: grid;
    gap: 0.75rem;
    max-width: 30rem;
    width: 100%;
    margin-inline: auto;
  }

  &__phase {
    min-height: 3em;
    margin: 0;
    font-size: 0.95rem;
    font-weight: 600;
    line-height: 1.5;
    text-align: center;
    color: var(--vp-c-text-1);
  }

  &__chain {
    display: flex;
    justify-content: center;
    gap: 1.1rem;
    height: 2.1rem;
    margin: 0;
    padding: 0;
    list-style: none;
    direction: ltr;

    li {
      position: relative;
      display: grid;
      place-items: center;
      width: 2.1rem;
      height: 2.1rem;
      margin: 0;
      font-family: var(--vp-font-family-mono);
      font-size: 0.75rem;
      color: var(--iroha-wakatake);
      border: 1.5px solid currentcolor;
      border-radius: 6px;

      &:not(:last-child)::after {
        position: absolute;
        inset-inline-start: 100%;
        width: 1.1rem;
        content: '';
        border-block-start: 1.5px solid currentcolor;
      }
    }
  }

  &__facts {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem 1.5rem;
    margin: 0;
    font-size: 0.8rem;

    > div {
      display: flex;
      gap: 0.45rem;
      align-items: baseline;
    }

    dt {
      font-weight: 400;
      color: var(--vp-c-text-2);
    }

    dd {
      margin: 0;
      font-family: var(--vp-font-family-mono);
      font-weight: 600;
    }
  }

  &__key {
    gap: 1rem !important;

    i {
      display: inline-block;
      width: 0.6rem;
      height: 0.6rem;
      margin-inline-end: 0.4rem;
      border-radius: 50%;
    }
  }

  &__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.75rem 1.25rem;
  }

  &__hint {
    margin: 0;
    font-size: 0.8rem;
    line-height: 1.5;
    color: var(--vp-c-text-2);
  }

  &__sizes {
    display: flex;
    gap: 0.25rem;
    align-items: center;
    margin: 0;
    padding: 0;
    border: 0;

    legend {
      float: inline-start;
      margin-inline-end: 0.6rem;
      padding: 0;
      font-size: 0.8rem;
      line-height: 2;
      color: var(--vp-c-text-2);
    }

    input {
      position: absolute;
      opacity: 0;
    }

    span {
      display: block;
      padding: 0.25rem 0.7rem;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid var(--vp-c-divider);
      border-radius: 99px;
    }

    small {
      font-weight: 400;
      color: var(--vp-c-text-2);
    }

    input:checked + span {
      color: var(--vp-c-brand-1);
      border-color: currentcolor;
    }

    input:focus-visible + span {
      outline: 2px solid var(--vp-c-brand-1);
      outline-offset: 2px;
    }
  }
}

.chain-move,
.chain-enter-active,
.chain-leave-active {
  transition:
    transform 0.6s cubic-bezier(0.2, 0.9, 0.3, 1),
    opacity 0.4s;
}

.chain-enter-from {
  opacity: 0;
  transform: translateY(-2.5rem) scale(1.3);
}

.chain-leave-to {
  opacity: 0;
}

.chain-leave-active {
  position: absolute !important;
}

@media (prefers-reduced-motion: reduce) {
  .committee *,
  .chain-enter-active,
  .chain-leave-active,
  .chain-move {
    transition: none !important;
  }
}
</style>
