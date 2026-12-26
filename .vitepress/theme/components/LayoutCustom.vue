<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, provide } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CommitteeBloom from '../graphics/CommitteeBloom.vue'
import HomeCapabilities, { type HomeCapabilitiesContent } from './HomeCapabilities.vue'
import PageFeedback from '../learn/PageFeedback.vue'
import StartPaths from '../learn/StartPaths.vue'
import HomeJourney, { type HomeJourneyContent } from './HomeJourney.vue'
import LocalizedShellA11y from './LocalizedShellA11y.vue'
import NexusBuildPortal, { type NexusBuildPortalContent } from './NexusBuildPortal.vue'

const { Layout } = DefaultTheme

const ShareFeedback = defineAsyncComponent(() => import('./ShareFeedback.vue'))
const FEEDBACK_URL: string | undefined = import.meta.env.VITE_FEEDBACK_URL

const { frontmatter, isDark, page } = useData()
const isHome = computed(() => frontmatter.value.layout === 'home')
const nexusPortal = computed(() => frontmatter.value.nexusPortal as NexusBuildPortalContent | undefined)
const journey = computed(() => frontmatter.value.journey as HomeJourneyContent | undefined)
const capabilities = computed(() => frontmatter.value.capabilities as HomeCapabilitiesContent | undefined)

/** Spread the new colour scheme out from the switch the reader clicked. */
provide('toggle-appearance', async ({ clientX: x, clientY: y }: MouseEvent) => {
  const canAnimate =
    'startViewTransition' in document && window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  if (!canAnimate) {
    isDark.value = !isDark.value
    return
  }

  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const clipPath = [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
  await document.startViewTransition(async () => {
    isDark.value = !isDark.value
    await nextTick()
  }).ready
  document.documentElement.animate(
    { clipPath: isDark.value ? clipPath.reverse() : clipPath },
    {
      duration: 420,
      easing: 'ease-in-out',
      fill: 'both',
      pseudoElement: `::view-transition-${isDark.value ? 'old' : 'new'}(root)`,
    },
  )
})
</script>

<template>
  <LocalizedShellA11y />
  <Layout>
    <template
      v-if="isHome"
      #home-hero-image
    >
      <CommitteeBloom />
    </template>
    <template #doc-footer-before>
      <PageFeedback :key="page.relativePath" />
    </template>
    <template #home-features-before>
      <StartPaths v-if="isHome" />
      <HomeJourney
        v-if="journey"
        :content="journey"
      />
    </template>
    <template #home-features-after>
      <HomeCapabilities
        v-if="capabilities"
        :content="capabilities"
      />
      <NexusBuildPortal
        v-if="nexusPortal"
        :content="nexusPortal"
      />
    </template>
    <template
      v-if="FEEDBACK_URL"
      #sidebar-nav-before
    >
      <div class="sticky-container py-4">
        <ShareFeedback :feedback-url="FEEDBACK_URL" />
      </div>
    </template>
  </Layout>
</template>

<style lang="scss" scoped>
.sticky-container {
  position: sticky;
  top: 0;
  background: var(--vp-sidebar-bg-color);
  z-index: 9;

  :deep(.VPSidebar.open) & {
    top: -32px;
  }
}
</style>
