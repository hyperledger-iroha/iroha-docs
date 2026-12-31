<script setup lang="ts">
import { computed } from 'vue'
import { BYTE_LAYOUTS, placeFields, type ByteLayoutName } from './byte-layouts'
import StepFigure from './StepFigure.vue'

/** A wire format drawn one byte per cell. Each step lights one field; its caption is the matching list item. */
const props = defineProps<{ name: ByteLayoutName }>()

const fields = computed(() => placeFields(BYTE_LAYOUTS[props.name]))
const cells = computed(() =>
  fields.value.flatMap((field, index) =>
    field.cells.map((value, offset) => ({ value, field: index, tone: field.tone, offset, at: field.start + offset })),
  ),
)
const range = (index: number) => {
  const { start, end } = fields.value[index]
  return end - start === 1 ? `${start}` : `${start}..${end}`
}
</script>

<template>
  <StepFigure
    :steps="fields.length"
    :travel="700"
  >
    <template #stage="{ step }">
      <div
        class="byte-layout"
        dir="ltr"
      >
        <p
          class="byte-layout__title"
          :style="{ '--tone': `var(--iroha-${fields[step].tone})` }"
        >
          <span class="byte-layout__name">{{ fields[step].name }}</span>
          <span class="byte-layout__range">{{ range(step) }}</span>
        </p>
        <div class="byte-layout__grid">
          <span
            v-for="cell in cells"
            :key="cell.at"
            class="byte-layout__cell"
            :class="{ 'is-active': cell.field === step, 'is-past': cell.field < step }"
            :style="{ '--tone': `var(--iroha-${cell.tone})`, '--delay': `${cell.offset * 18}ms` }"
          >{{ cell.value ?? '··' }}</span>
        </div>
      </div>
    </template>
    <slot />
  </StepFigure>
</template>

<style lang="scss" scoped>
.byte-layout {
  max-width: 40rem;
  margin: 0 auto;
  font-family: var(--vp-font-family-mono);

  &__title {
    display: flex;
    gap: 0.75rem;
    align-items: baseline;
    justify-content: space-between;
    margin: 0 0 0.75rem;
  }

  &__name {
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--tone);
  }

  &__range {
    font-size: 0.85rem;
    color: var(--vp-c-text-2);
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(16, 1fr);
    gap: 4px;

    @media (max-width: 559px) {
      grid-template-columns: repeat(8, 1fr);
    }
  }

  &__cell {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    font-size: clamp(0.6rem, 1.6vw, 0.78rem);
    color: var(--vp-c-text-3);
    background: var(--vp-c-bg);
    border-radius: 5px;
    box-shadow: inset 0 0 0 1px var(--vp-c-divider);
    transition:
      color 0.25s,
      background-color 0.25s,
      box-shadow 0.25s,
      transform 0.25s;

    &.is-past {
      color: var(--vp-c-text-2);
      box-shadow: inset 0 -3px 0 var(--tone);
    }

    &.is-active {
      color: var(--vp-c-bg);
      background: var(--tone);
      box-shadow: none;
      transform: translateY(-3px);
      transition-delay: var(--delay);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &__cell {
      transition: none;
    }
  }
}
</style>
