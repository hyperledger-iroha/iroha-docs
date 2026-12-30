<script lang="ts">
import type { CrestName } from '../graphics/crests'

export interface HomeCapabilitiesContent {
  title: string
  details: string
  groups: {
    crest: CrestName
    title: string
    items: { title: string; link: string }[]
  }[]
}
</script>

<script setup lang="ts">
import { VPLink } from 'vitepress/theme'
import CrestGlyph from '../graphics/CrestGlyph.vue'

defineProps<{ content: HomeCapabilitiesContent }>()
</script>

<template>
  <section class="home-section capabilities">
    <h2 class="home-section__title">
      {{ content.title }}
    </h2>
    <p class="home-section__details">
      {{ content.details }}
    </p>
    <div class="capabilities__grid">
      <section
        v-for="group in content.groups"
        :key="group.title"
        class="capabilities__group"
      >
        <span class="capabilities__crest"><CrestGlyph :name="group.crest" /></span>
        <h3>{{ group.title }}</h3>
        <ul>
          <li
            v-for="item in group.items"
            :key="item.link"
          >
            <VPLink :href="item.link">
              {{ item.title }}
            </VPLink>
          </li>
        </ul>
      </section>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.capabilities {
  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(15.5rem, 100%), 1fr));
    gap: 2.75rem 2rem;
    margin-top: 2.75rem;
  }

  &__crest {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    color: var(--vp-c-brand-1);
    border: 1.5px solid currentcolor;
    border-radius: 50%;
    transition: transform 0.7s cubic-bezier(0.2, 1.4, 0.4, 1);
  }

  &__group:hover &__crest {
    transform: rotate(-8deg) scale(1.08);
  }

  h3 {
    margin: 1rem 0 0.5rem;
    font-size: 1.05rem;
    font-weight: 640;
    letter-spacing: -0.015em;
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li + li {
    margin-top: 0.1rem;
  }

  a {
    display: inline-block;
    padding-block: 0.2rem;
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--vp-c-text-2);
    transition: color 0.2s;

    &:hover {
      color: var(--vp-c-brand-1);
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .capabilities__crest {
    transition: none;
  }
}
</style>
