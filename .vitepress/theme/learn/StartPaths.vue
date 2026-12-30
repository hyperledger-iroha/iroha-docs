<script setup lang="ts">
import { useLearning } from './useLearning'
const { t, link } = useLearning()
const paths = [
  ['explore', '/get-started/explore.html', 'M3 4h18v16H3zM3 9h18M7 6.5h1'],
  ['use', '/get-started/using-iroha.html', 'M4 7h17v13H4a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h12v3M21 11h-6v5h6'],
  ['build', '/guide/tutorials/', 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16'],
  ['run', '/get-started/install-iroha.html', 'M3 4h8v6H3zm10 10h8v6h-8zm4 0V7h-6M7 10v7h6'],
] as const
</script>

<template>
  <div class="start-paths">
    <a
      v-for="[key, path, icon] in paths"
      :key="key"
      :href="link(path)"
    >
      <svg
        viewBox="0 0 24 24"
        width="26"
        height="26"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path :d="icon" />
      </svg>
      <strong>{{ t[key] }}</strong>
      <span>{{ t[`${key}Detail` as const] }}</span>
    </a>
  </div>
</template>

<style scoped lang="scss">
.start-paths {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: 1rem;
  margin: 1.5rem 0;
  a {
    border: 1px solid var(--vp-c-divider);
    border-radius: 16px;
    padding: 1.25rem;
    text-decoration: none;
    color: var(--vp-c-text-1);
    transition:
      border-color 0.15s,
      background 0.15s;
    overflow-wrap: anywhere;
    &:hover,
    &:focus-visible {
      border-color: var(--vp-c-brand-1);
      background: var(--vp-c-bg-alt);
    }
  }
  svg {
    color: var(--iroha-hi);
    margin-bottom: 1rem;
  }
  a:nth-child(2) svg {
    color: var(--iroha-wakatake);
  }
  a:nth-child(3) svg {
    color: var(--iroha-ai);
  }
  a:nth-child(4) svg {
    color: var(--iroha-fuji);
  }
  strong {
    display: block;
    font-size: 1.05rem;
    line-height: 1.4;
  }
  span {
    display: block;
    color: var(--vp-c-text-2);
    font-size: 0.92rem;
    font-weight: 400;
    margin-block-start: 0.5rem;
    line-height: 1.6;
  }
}
:global(.VPHome .start-paths) {
  max-width: 1240px;
  margin: 0 auto;
  padding-inline: clamp(24px, 6vw, 64px);
}
</style>
