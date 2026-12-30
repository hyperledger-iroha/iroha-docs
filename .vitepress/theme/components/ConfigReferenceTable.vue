<script setup lang="ts">
import { useTask } from '@vue-kakuyaku/core'
import { useData, withBase } from 'vitepress'
import { computed, ref } from 'vue'
import { CONFIG_LABELS } from './config-labels'
import { codeSegments, groupSettings, isConfigReference, type ConfigSetting } from './config-settings'

const { localeIndex } = useData()
const labels = computed(() => CONFIG_LABELS[localeIndex.value] ?? CONFIG_LABELS.root)
const filter = ref('')
/** Tables that the reader opened. Rows of a closed table are not rendered. */
const opened = ref<Record<string, boolean>>({})
/** Open every matching table by itself only while the result stays short. */
const AUTO_OPEN_LIMIT = 200

async function fetchSettings(): Promise<ConfigSetting[]> {
  const response = await fetch(withBase('/config-parameters.json'), { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const data: unknown = await response.json()
  if (!isConfigReference(data)) throw new Error('Unexpected format')
  return data.settings
}

const task = useTask<ConfigSetting[]>(() => fetchSettings(), { immediate: true })
const groups = computed(() => groupSettings(task.state.fulfilled?.value ?? [], filter.value))
const matches = computed(() => groups.value.reduce((total, group) => total + group.settings.length, 0))
const autoOpen = computed(() => filter.value.trim() !== '' && matches.value <= AUTO_OPEN_LIMIT)

function isOpen(name: string): boolean {
  return autoOpen.value || Boolean(opened.value[name])
}

function onToggle(name: string, event: Event) {
  if (!autoOpen.value) opened.value[name] = (event.target as HTMLDetailsElement).open
}
</script>

<template>
  <div class="config-reference">
    <p
      v-if="task.state.rejected"
      role="alert"
    >
      {{ labels.unavailable }}
      <a :href="withBase('/config-parameters.json')">config-parameters.json</a>
    </p>
    <p
      v-else-if="!task.state.fulfilled"
      role="status"
    >
      {{ labels.loading }}
    </p>
    <template v-else>
      <label class="config-filter">
        <span>{{ labels.filter }}</span>
        <input
          v-model="filter"
          type="search"
          placeholder="torii.address"
          autocomplete="off"
          spellcheck="false"
          dir="ltr"
        >
      </label>
      <p role="status">
        {{ labels.matches }} <bdi>{{ matches }}</bdi>
      </p>
      <details
        v-for="group in groups"
        :key="group.name"
        :open="isOpen(group.name)"
        @toggle="onToggle(group.name, $event)"
      >
        <summary>
          <code dir="ltr">{{ group.name ? `[${group.name}]` : labels.root }}</code>
          <span class="config-count">{{ group.settings.length }}</span>
        </summary>
        <div
          v-if="isOpen(group.name)"
          class="config-scroll"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">
                  {{ labels.setting }}
                </th>
                <th scope="col">
                  {{ labels.type }}
                </th>
                <th scope="col">
                  {{ labels.default }}
                </th>
                <th scope="col">
                  {{ labels.description }}
                </th>
              </tr>
            </thead>
            <tbody
              lang="en"
              dir="ltr"
            >
              <tr
                v-for="setting in group.settings"
                :key="setting.path"
              >
                <th scope="row">
                  <code>{{ setting.path }}</code>
                </th>
                <td
                  v-for="column in [setting.type, setting.default]"
                  :key="column"
                >
                  <template
                    v-for="(segment, index) in codeSegments(column)"
                    :key="index"
                  >
                    <code v-if="segment.code">{{ segment.text }}</code>
                    <template v-else>
                      {{ segment.text }}
                    </template>
                  </template>
                </td>
                <td>
                  <template
                    v-for="(segment, index) in codeSegments(setting.doc ?? '')"
                    :key="index"
                  >
                    <code v-if="segment.code">{{ segment.text }}</code>
                    <template v-else>
                      {{ segment.text }}
                    </template>
                  </template>
                  <div v-if="setting.env">
                    {{ labels.env }} <code>{{ setting.env }}</code>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.config-filter {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 1rem 0 0.5rem;

  input {
    border: 1px solid var(--vp-c-border);
    border-radius: 6px;
    padding: 0.4rem 0.6rem;
  }
}

.config-count {
  color: var(--vp-c-text-2);
  margin-inline-start: 0.5rem;
}

.config-scroll {
  overflow-x: auto;

  table {
    display: table;
    margin: 0.5rem 0 1rem;
  }

  th,
  td {
    vertical-align: top;
  }

  tbody th {
    font-weight: normal;
    text-align: start;
  }
}

summary {
  cursor: pointer;
  padding: 0.25rem 0;
}
</style>
