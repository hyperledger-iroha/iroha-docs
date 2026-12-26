<script setup lang="ts">
import { computed, ref } from 'vue'
import { clientTemplate, type Network } from './ledger'
import { useLearning } from './useLearning'
const { t, link } = useLearning()
const network = ref<Network>('local')
const config = computed(() => clientTemplate(network.value))
const source = computed(() =>
  network.value === 'local'
    ? '/get-started/launch-iroha.html'
    : '/get-started/sora-nexus-dataspaces.html#' +
      (network.value === 'taira' ? '_3-create-a-taira-client-config' : '_5-create-a-minamoto-client-config'),
)
</script>

<template>
  <div class="learning-panel">
    <label>{{ t.network }}
      <select v-model="network">
        <option value="local">{{ t.local }}</option>
        <option value="taira">Taira</option>
        <option value="minamoto">Minamoto</option>
      </select>
    </label>
    <pre
      dir="ltr"
      tabindex="0"
    >{{ config }}</pre>
    <div class="controls">
      <a
        class="action"
        :download="network + '.client.template.toml'"
        :href="'data:text/plain;charset=utf-8,' + encodeURIComponent(config)"
      >{{ t.download }}</a>
      <a :href="link(source)">{{ network === 'local' ? t.run : network === 'taira' ? 'Taira' : 'Minamoto' }}</a>
    </div>
  </div>
</template>
