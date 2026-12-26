<script setup lang="ts">
import { useGraphicLabels } from './labels'
import StepFigure from './StepFigure.vue'

/**
 * How an NPoS election reaches the committee: elected at the last block of epoch E, prepared through E + 1, voting in
 * E + 2. Steps: 0 current committee works, 1 election, 2 preparation, 3 activation.
 */
const EPOCHS = ['E', 'E + 1', 'E + 2'] as const
const BLOCKS = 10
const LAST = BLOCKS - 1

const label = useGraphicLabels()

/** Block reached so far, counted across all three epochs. */
function head(step: number, progress: number): number {
  const from = [0, LAST - 1, BLOCKS, 2 * BLOCKS][step]
  const to = [LAST - 1, LAST, 2 * BLOCKS - 1, 3 * BLOCKS - 1][step]
  return from + Math.round((to - from) * progress)
}
</script>

<template>
  <StepFigure
    :steps="4"
    :dwell="4200"
    :travel="2600"
  >
    <template #stage="{ step, progress }">
      <div class="epochs">
        <div
          v-for="(epoch, index) in EPOCHS"
          :key="epoch"
          class="epochs__epoch"
          :class="{ 'is-current': Math.floor(head(step, progress) / BLOCKS) === index }"
        >
          <span
            class="epochs__name"
            dir="ltr"
          >{{ epoch }}</span>
          <span
            class="epochs__blocks"
            dir="ltr"
          >
            <span
              v-for="block in BLOCKS"
              :key="block"
              class="epochs__block"
              :class="{
                'is-done': index * BLOCKS + block - 1 <= head(step, progress),
                'is-next': index === 2,
                'is-election': index === 0 && block === BLOCKS && step >= 1,
              }"
            />
          </span>
          <span
            class="epochs__role"
            :class="{ 'is-next': index === 2 }"
          >{{
            index === 2 ? label('epochNext') : label('epochCurrent')
          }}</span>
        </div>
      </div>
    </template>
    <slot />
  </StepFigure>
</template>

<style lang="scss" scoped>
.epochs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(0.75rem, 2vw, 1.5rem);
  max-width: 46rem;
  padding: 1rem 0 0.5rem;
  margin: 0 auto;

  @media (max-width: 559px) {
    grid-template-columns: 1fr;
  }

  &__epoch {
    display: grid;
    gap: 0.6rem;
    justify-items: center;
    opacity: 0.6;
    transition: opacity 0.4s;

    &.is-current {
      opacity: 1;
    }
  }

  &__name {
    font-family: var(--vp-font-family-mono);
    font-weight: 600;
    color: var(--vp-c-text-1);
  }

  &__blocks {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 3px;
    width: 100%;
  }

  &__block {
    --tone: var(--iroha-ai);

    height: 2.2rem;
    border-radius: 4px;
    box-shadow: inset 0 0 0 1px var(--vp-c-border);
    transition:
      background-color 0.25s,
      box-shadow 0.25s,
      transform 0.35s cubic-bezier(0.3, 1.5, 0.5, 1);

    &.is-next {
      --tone: var(--iroha-wakatake);
    }

    &.is-done {
      background: var(--tone);
      box-shadow: none;
    }

    &.is-election.is-done {
      background: var(--iroha-hi);
      transform: scaleY(1.35);
    }
  }

  &__role {
    font-size: 0.82rem;
    color: var(--iroha-ai);
    text-align: center;

    &.is-next {
      color: var(--iroha-wakatake);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &__block,
    &__epoch {
      transition: none;
    }
  }
}
</style>
