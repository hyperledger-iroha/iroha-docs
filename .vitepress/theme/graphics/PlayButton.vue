<script setup lang="ts">
import { useGraphicLabels } from './labels'

defineProps<{ playing: boolean }>()
defineEmits<{ toggle: [] }>()

const label = useGraphicLabels()
</script>

<template>
  <button
    type="button"
    class="play-button"
    :aria-label="playing ? label('pause') : label('play')"
    :title="playing ? label('pause') : label('play')"
    @click="$emit('toggle')"
  >
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path :d="playing ? 'M8 6v12M16 6v12' : 'M8 5.5v13l10.5-6.5z'" />
    </svg>
  </button>
</template>

<style lang="scss">
.play-button {
  display: inline-grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-divider);
  border-radius: 50%;
  transition:
    color 0.2s,
    border-color 0.2s;

  svg {
    width: 1.1rem;
    height: 1.1rem;
    fill: currentcolor;
    stroke: currentcolor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:hover {
    color: var(--vp-c-brand-1);
    border-color: currentcolor;
  }

  &:focus-visible {
    outline: 2px solid var(--vp-c-brand-1);
    outline-offset: 2px;
  }
}
</style>
