<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useGraphicLabels } from './labels'
import PlayButton from './PlayButton.vue'
import { usePlayback } from './usePlayback'

/**
 * Shared frame for step-by-step graphics. The caption for each step is an ordered list written in the page's Markdown,
 * so captions are translated, searchable and readable without JavaScript.
 */
const props = withDefaults(defineProps<{ steps: number; dwell?: number; travel?: number }>(), {
  dwell: 3600,
  travel: 1300,
})

const label = useGraphicLabels()
const root = ref<HTMLElement | null>(null)
const captions = ref<HTMLElement | null>(null)
const step = ref(0)
const elapsed = ref(0)

const { playing, reducedMotion, toggle } = usePlayback(root, (deltaMs) => {
  elapsed.value += deltaMs
  if (elapsed.value < props.dwell) return
  elapsed.value = 0
  step.value = (step.value + 1) % props.steps
})

function select(index: number): void {
  step.value = index
  // Keep a chosen step on screen: show its end state and wait for the reader to press play.
  elapsed.value = props.travel
  playing.value = false
}

function markCaption(): void {
  captions.value?.querySelectorAll<HTMLElement>(':scope > ol > li').forEach((item, index) => {
    item.classList.toggle('is-active', index === step.value)
  })
}

function selectFromCaption(event: MouseEvent): void {
  const target = event.target as HTMLElement
  if (target.closest('a')) return
  const item = target.closest('li')
  const index = item?.parentElement ? [...item.parentElement.children].indexOf(item) : -1
  if (index >= 0 && index < props.steps) select(index)
}

onMounted(async () => {
  await nextTick()
  if (reducedMotion.value) elapsed.value = props.travel
  markCaption()
})
watch(step, markCaption)

const progress = () => Math.min(elapsed.value / props.travel, 1)
</script>

<template>
  <figure
    ref="root"
    class="step-figure"
  >
    <div
      class="step-figure__stage"
      aria-hidden="true"
    >
      <slot
        name="stage"
        :step="step"
        :progress="progress()"
      />
    </div>
    <div class="step-figure__bar">
      <PlayButton
        :playing="playing"
        @toggle="toggle"
      />
      <button
        v-for="index in steps"
        :key="index"
        type="button"
        class="step-figure__dot"
        :class="{ 'is-active': index - 1 === step }"
        :aria-label="`${label('step')} ${index}`"
        :aria-current="index - 1 === step ? 'step' : undefined"
        @click="select(index - 1)"
      >
        {{ index }}
      </button>
    </div>
    <figcaption
      ref="captions"
      class="step-figure__captions"
      @click="selectFromCaption"
    >
      <slot />
    </figcaption>
  </figure>
</template>

<style lang="scss">
.vp-doc .step-figure,
.step-figure {
  margin: 2rem 0;
  padding: clamp(0.75rem, 2vw, 1.5rem);
  background: var(--vp-c-bg-alt);
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;

  &__bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
    justify-content: center;
    margin-top: 0.75rem;
  }

  &__dot {
    width: 1.9rem;
    height: 1.9rem;
    font-family: var(--vp-font-family-mono);
    font-size: 0.75rem;
    color: var(--vp-c-text-2);
    border-radius: 50%;
    transition:
      color 0.2s,
      background-color 0.2s;

    &:hover {
      color: var(--vp-c-brand-1);
    }

    &.is-active {
      color: var(--vp-c-bg);
      background: var(--vp-c-brand-1);
    }

    &:focus-visible {
      outline: 2px solid var(--vp-c-brand-1);
      outline-offset: 2px;
    }
  }

  &__captions > ol {
    max-width: 44rem;
    margin: 1rem auto 0;
    padding: 0;
    list-style: none;
    counter-reset: caption;

    > li {
      position: relative;
      margin: 0;
      padding-block: 0.35rem;
      padding-inline-start: 2.25rem;
      font-size: 0.925em;
      line-height: 1.65;
      color: var(--vp-c-text-2);
      cursor: pointer;
      counter-increment: caption;
      transition: color 0.3s;

      &::before {
        position: absolute;
        inset-inline-start: 0.5rem;
        font-family: var(--vp-font-family-mono);
        font-size: 0.85em;
        font-weight: 600;
        content: counter(caption);
      }

      &.is-active {
        color: var(--vp-c-text-1);

        &::before {
          color: var(--vp-c-brand-1);
        }
      }
    }
  }
}
</style>
