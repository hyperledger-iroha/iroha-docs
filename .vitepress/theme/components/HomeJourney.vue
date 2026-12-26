<script lang="ts">
export interface HomeJourneyContent {
  title: string
  details: string
  steps: { title: string }[]
}
</script>

<script setup lang="ts">
import FlowScene from '../graphics/FlowScene.vue'

defineProps<{ content: HomeJourneyContent }>()
</script>

<template>
  <section class="home-section">
    <h2 class="home-section__title">
      {{ content.title }}
    </h2>
    <p class="home-section__details">
      {{ content.details }}
    </p>
    <FlowScene name="transaction">
      <ol>
        <li
          v-for="step in content.steps"
          :key="step.title"
        >
          {{ step.title }}
        </li>
      </ol>
    </FlowScene>
  </section>
</template>
