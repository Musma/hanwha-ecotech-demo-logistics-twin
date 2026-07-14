<script setup lang="ts">
// 지번 활용계획 상단 운영 KPI 카드 4장(dc usageKpiRow).

import { USAGE_KPIS } from '../constants/jibun-usage-data'
</script>

<template>
  <div class="grid grid-cols-4 gap-4">
    <div
      v-for="kpi in USAGE_KPIS"
      :key="kpi.label"
      class="flex flex-col gap-2.5 rounded-sm border border-hw-white-dark bg-hw-white-main p-4"
    >
      <div class="flex items-center gap-1.5 text-sm text-hw-gray-dark">
        <i :class="kpi.icon" class="text-[17px] text-hw-orange-main" />
        {{ kpi.label }}
      </div>
      <div class="flex items-baseline gap-1">
        <span
          class="text-3xl font-bold leading-none tracking-[-0.6px] tabular-nums text-hw-gray-darker"
        >
          {{ kpi.value }}
        </span>
        <span class="text-sm text-hw-gray-dark">{{ kpi.unit }}</span>
      </div>
      <div
        v-if="kpi.caption"
        class="text-[11px] leading-[1.4] text-hw-gray-main"
      >
        {{ kpi.caption }}
      </div>
    </div>
  </div>
</template>
