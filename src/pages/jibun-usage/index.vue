<script setup lang="ts">
// 지번 관리 > 활용계획 화면(dc HEL04-01). 라우트 엔트리로서 셸/헤더/탭바를
// 조립하고 활용계획 feature container 를 렌더한다. 지번정보/지번목록 탭은
// 후속 단계에서 연결한다(현재 placeholder).

import { ref } from 'vue'

import JibunUsageView from '@/features/logged/jibun-usage/components/jibun-usage-view.vue'
import LoggedPageHead from '@/shared/components/logged-page-head.vue'
import LoggedPageShell from '@/shared/components/logged-page-shell.vue'

const tabs = [
  { key: 'info', label: '지번정보', enabled: false },
  { key: 'list', label: '지번목록', enabled: false },
  { key: 'usage', label: '활용계획', enabled: true },
] as const

const activeTab = ref<(typeof tabs)[number]['key']>('usage')
</script>

<template>
  <LoggedPageShell>
    <LoggedPageHead title="지번 관리" />

    <div class="mb-4 flex gap-6 border-b border-hw-white-dark">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="-mb-px cursor-pointer border-b-2 px-0.5 pb-3 text-[15px] leading-none transition-colors"
        :class="[
          activeTab === tab.key
            ? 'border-hw-orange-main text-hw-gray-darker'
            : 'border-transparent text-hw-gray-main',
          !tab.enabled && 'cursor-not-allowed opacity-60',
        ]"
        :disabled="!tab.enabled"
        @click="tab.enabled && (activeTab = tab.key)"
      >
        {{ tab.label }}
      </button>
    </div>

    <JibunUsageView v-if="activeTab === 'usage'" />
  </LoggedPageShell>
</template>
