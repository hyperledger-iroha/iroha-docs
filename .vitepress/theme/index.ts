/// <reference types="vite/client" />

import ThemeDefault from 'vitepress/theme'
import { type EnhanceAppContext } from 'vitepress'
import StartPaths from './learn/StartPaths.vue'
import LayoutCustom from './components/LayoutCustom.vue'
import MermaidRenderWrap from './components/MermaidRenderWrap.vue'
import ByteLayout from './graphics/ByteLayout.vue'
import CommitteeBloom from './graphics/CommitteeBloom.vue'
import EpochTimeline from './graphics/EpochTimeline.vue'
import FlowScene from './graphics/FlowScene.vue'
import ShardRecovery from './graphics/ShardRecovery.vue'

import '@fontsource-variable/sora'
import 'virtual:uno.css'
import './style/index.scss'
import { defineAsyncComponent } from 'vue'

export default {
  extends: ThemeDefault,
  Layout: LayoutCustom,
  enhanceApp({ app }: EnhanceAppContext) {
    app.component('StartPaths', StartPaths)
    app.component(
      'DiagnosticGuide',
      defineAsyncComponent(() => import('./learn/DiagnosticGuide.vue')),
    )
    app.component(
      'TairaExplorer',
      defineAsyncComponent(() => import('./learn/TairaExplorer.vue')),
    )
    app.component(
      'PaymentPractice',
      defineAsyncComponent(() => import('./learn/PaymentPractice.vue')),
    )
    app.component(
      'AddressInspector',
      defineAsyncComponent(() => import('./learn/AddressInspector.vue')),
    )
    app.component(
      'ClientTemplate',
      defineAsyncComponent(() => import('./learn/ClientTemplate.vue')),
    )
    app.component('MermaidRenderWrap', MermaidRenderWrap)
    app.component('ByteLayout', ByteLayout)
    app.component('CommitteeBloom', CommitteeBloom)
    app.component('EpochTimeline', EpochTimeline)
    app.component('FlowScene', FlowScene)
    app.component('ShardRecovery', ShardRecovery)
    app.component(
      'CompatibilityMatrixTable',
      defineAsyncComponent(() => import('./components/CompatibilityMatrixTable.vue')),
    )
    app.component(
      'CompatibilityMatrixTableIcon',
      defineAsyncComponent(async () => import('./components/CompatibilityMatrixTableIcon.vue')),
    )
    app.component(
      'ConfigReferenceTable',
      defineAsyncComponent(() => import('./components/ConfigReferenceTable.vue')),
    )
    app.component(
      'ToriiApiConsole',
      defineAsyncComponent(() => import('./components/ToriiApiConsole.vue')),
    )
  },
} satisfies import('vitepress').Theme
