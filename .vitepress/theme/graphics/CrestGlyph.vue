<script setup lang="ts">
import { computed } from 'vue'
import { CRESTS, type CrestName, type CrestStroke } from './crests'

const props = defineProps<{ name: CrestName }>()

const strokes = computed<CrestStroke[]>(() => CRESTS[props.name])
</script>

<template>
  <svg
    class="crest-glyph"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      v-for="stroke in strokes"
      :key="`${stroke.d}${stroke.rotate ?? 0}`"
      :d="stroke.d"
      :transform="stroke.rotate ? `rotate(${stroke.rotate} 12 12)` : undefined"
    />
  </svg>
</template>

<style>
.crest-glyph {
  display: block;
  width: 1.5rem;
  height: 1.5rem;
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
