<script setup lang="ts">
import { computed, ref } from 'vue'
import { addressParts, exampleAddress } from './ledger'
import { useLearning } from './useLearning'
const { t, link } = useLearning()
const address = ref(exampleAddress)
const parts = computed(() => addressParts(address.value))
</script>

<template>
  <div class="learning-panel">
    <label>{{ t.address }}
      <textarea
        v-model="address"
        autocomplete="off"
        autocapitalize="off"
        :spellcheck="false"
        maxlength="90"
        rows="3"
        dir="ltr"
      />
    </label>
    <dl
      v-if="parts"
      aria-live="polite"
    >
      <dt>{{ t.prefix }}</dt>
      <dd
        class="network"
        dir="ltr"
      >
        {{ parts.prefix }} · {{ parts.discriminant }}
      </dd>
      <dt>{{ t.payload }}</dt>
      <dd
        class="payload"
        dir="ltr"
      >
        {{ parts.payload }}
      </dd>
      <dt>{{ t.checksum }}</dt>
      <dd
        class="checksum"
        dir="ltr"
      >
        {{ parts.checksum }}
      </dd>
    </dl>
    <p
      v-else
      role="status"
    >
      {{ t.malformed }}
    </p>
    <div class="controls">
      <button
        type="button"
        @click="address = exampleAddress"
      >
        {{ t.reset }}
      </button>
      <a :href="link('/reference/i105.html#literal-anatomy')">I105</a>
    </div>
  </div>
</template>

<style scoped>
.network {
  color: var(--iroha-ai);
}
.payload {
  color: var(--iroha-fuji);
}
.checksum {
  color: var(--iroha-wakatake);
}
</style>
