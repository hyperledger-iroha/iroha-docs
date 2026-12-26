<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import CrestGlyph from './CrestGlyph.vue'
import { useGraphicLabels } from './labels'
import { SCENES, type SceneMove, type SceneName, type SceneNode } from './scenes'
import StepFigure from './StepFigure.vue'

const props = defineProps<{ name: SceneName }>()

const NARROW_BELOW = 560
const CREST_RADIUS = 27

const label = useGraphicLabels()
const scene = computed(() => SCENES[props.name])

const root = ref<HTMLElement | null>(null)
const width = ref(NARROW_BELOW)
const narrow = computed(() => width.value > 0 && width.value < NARROW_BELOW)
let observer: ResizeObserver | undefined

onMounted(() => {
  observer = new ResizeObserver(([entry]) => (width.value = entry.contentRect.width))
  if (root.value) observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())

/* Small screens read top to bottom, so swap the axes instead of shrinking the drawing. */
const canvas = computed(() => {
  const { columns, rows } = scene.value
  // Keep room for fixed-size icons and translated labels when three rows become three columns.
  return narrow.value
    ? { width: Math.min(width.value, rows * 128), height: columns * 124 }
    : { width: columns * 140, height: rows * 124 }
})

const placed = computed(() => {
  const { columns, rows, nodes } = scene.value
  return new Map(
    nodes.map((node) => {
      const along = (node.column - 0.5) / columns
      const across = (node.row - 0.5) / rows
      const [x, y] = narrow.value ? [across, along] : [along, across]
      return [node.id, { node, x: x * canvas.value.width, y: y * canvas.value.height }]
    }),
  )
})

interface Segment {
  x1: number
  y1: number
  x2: number
  y2: number
}

function segment(from: string, to: string): Segment {
  const start = placed.value.get(from)!
  const end = placed.value.get(to)!
  const length = Math.hypot(end.x - start.x, end.y - start.y) || 1
  const dx = ((end.x - start.x) / length) * CREST_RADIUS
  const dy = ((end.y - start.y) / length) * CREST_RADIUS
  return { x1: start.x + dx, y1: start.y + dy, x2: end.x - dx, y2: end.y - dy }
}

const edges = computed(() => {
  const unique = new Map<string, Segment>()
  for (const step of scene.value.steps) {
    for (const { from, to } of step.moves ?? []) {
      const key = [from, to].sort().join('~')
      if (!unique.has(key)) unique.set(key, segment(from, to))
    }
  }
  return [...unique].map(([key, line]) => ({ key, ...line }))
})

const ease = (t: number) => 1 - (1 - t) ** 3

function trail(move: SceneMove, progress: number) {
  const line = segment(move.from, move.to)
  return [0.16, 0.08, 0].map((lag, index) => {
    const t = ease(Math.max(progress - lag, 0) / (1 - lag))
    return {
      x: line.x1 + (line.x2 - line.x1) * t,
      y: line.y1 + (line.y2 - line.y1) * t,
      radius: 2.5 + index * 1.4,
      opacity: 0.25 + index * 0.375,
    }
  })
}

function isActive(node: SceneNode, step: number, progress: number): boolean {
  const { moves = [], focus = [] } = scene.value.steps[step]
  if (focus.includes(node.id) || moves.some(({ from }) => from === node.id)) return true
  return progress > 0.8 && moves.some(({ to }) => to === node.id)
}

const nodeLabel = (node: SceneNode) => node.name ?? (node.label ? label(node.label) : '')
</script>

<template>
  <StepFigure :steps="scene.steps.length">
    <template #stage="{ step, progress }">
      <div
        ref="root"
        class="flow"
        dir="ltr"
      >
        <div
          class="flow__canvas"
          :style="{ aspectRatio: `${canvas.width} / ${canvas.height}`, maxWidth: `${canvas.width * 1.15}px` }"
        >
          <svg :viewBox="`0 0 ${canvas.width} ${canvas.height}`">
            <line
              v-for="edge in edges"
              :key="edge.key"
              class="flow__edge"
              :x1="edge.x1"
              :y1="edge.y1"
              :x2="edge.x2"
              :y2="edge.y2"
            />
            <g
              v-for="(move, index) in scene.steps[step].moves ?? []"
              :key="`${step}-${index}`"
              :class="`is-${move.tone ?? 'hi'}`"
            >
              <line
                class="flow__route"
                v-bind="segment(move.from, move.to)"
              />
              <circle
                v-for="(dot, lag) in trail(move, progress)"
                :key="lag"
                class="flow__token"
                :cx="dot.x"
                :cy="dot.y"
                :r="dot.radius"
                :opacity="dot.opacity"
              />
            </g>
          </svg>
          <div
            v-for="{ node, x, y } in placed.values()"
            :key="node.id"
            class="flow__node"
            :class="[`is-${node.tone ?? 'sumi'}`, { 'is-active': isActive(node, step, progress) }]"
            :style="{ left: `${(x / canvas.width) * 100}%`, top: `${(y / canvas.height) * 100}%` }"
          >
            <span class="flow__crest"><CrestGlyph :name="node.crest" /></span>
            <span
              class="flow__label"
              dir="auto"
            >{{ nodeLabel(node) }}</span>
          </div>
        </div>
      </div>
    </template>
    <slot />
  </StepFigure>
</template>

<style lang="scss">
.flow {
  &__canvas {
    position: relative;
    margin-inline: auto;

    > svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
  }

  &__edge {
    stroke: var(--vp-c-text-3);
    stroke-opacity: 0.45;
    stroke-width: 1.25;
  }

  &__route {
    stroke: var(--tone);
    stroke-width: 2;
  }

  &__token {
    fill: var(--tone);
  }

  .is-hi {
    --tone: var(--iroha-hi);
  }

  .is-ai {
    --tone: var(--iroha-ai);
  }

  .is-yama {
    --tone: var(--iroha-yama);
  }

  .is-wakatake {
    --tone: var(--iroha-wakatake);
  }

  .is-fuji {
    --tone: var(--iroha-fuji);
  }

  .is-sumi {
    --tone: var(--iroha-sumi);
  }

  &__node {
    position: absolute;
    display: grid;
    justify-items: center;
    width: max-content;
    transform: translate(-50%, -1.6rem);
  }

  &__crest {
    display: grid;
    place-items: center;
    width: 3.2rem;
    height: 3.2rem;
    color: var(--tone);
    background: var(--vp-c-bg);
    border: 1.5px solid var(--vp-c-divider);
    border-radius: 50%;
    transition:
      color 0.35s,
      background-color 0.35s,
      border-color 0.35s,
      transform 0.5s cubic-bezier(0.2, 1.5, 0.4, 1);
  }

  &__label {
    max-width: 7.5rem;
    margin-top: 0.35rem;
    padding: 0.1rem 0.4rem;
    background: var(--vp-c-bg-alt);
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 600;
    line-height: 1.3;
    text-align: center;
    text-wrap: balance;
    color: var(--vp-c-text-2);
    transition: color 0.35s;
  }

  &__node.is-active {
    .flow__crest {
      color: var(--vp-c-bg);
      background: var(--tone);
      border-color: var(--tone);
      transform: scale(1.08);
    }

    .flow__label {
      color: var(--vp-c-text-1);
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .flow * {
    transition: none !important;
  }
}
</style>
