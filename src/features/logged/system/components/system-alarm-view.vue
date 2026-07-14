<script setup lang="ts">
import { Button } from '@/shared/components/ui/button'

import SystemAlarmFilter from './system-alarm-filter.vue'
import SystemAlarmSummary from './system-alarm-summary.vue'
import SystemAlarmTable from './system-alarm-table.vue'
import { useSystemAlarms } from '../composables/use-system-alarms'

const {
  filter,
  filteredRows,
  pageRows,
  selectedIds,
  page,
  allPageRowsSelected,
  applyFilter,
  resetFilter,
  toggleRow,
  togglePageRows,
  updateSelectedStatus,
} = useSystemAlarms()

const pages = [1, 2, 3, 4, 9, 10]
</script>

<template>
  <div class="flex flex-col gap-5">
    <SystemAlarmSummary />

    <SystemAlarmFilter
      v-model:filter="filter"
      @search="applyFilter"
      @reset="resetFilter"
    />

    <section
      class="overflow-hidden rounded-lg border border-hw-white-darker bg-hw-white-main shadow-xs"
      aria-labelledby="alarm-list-title"
    >
      <div
        class="flex items-center justify-between border-b border-hw-white-darker px-5 py-4"
      >
        <div class="flex items-center gap-2.5">
          <span
            class="flex size-8 items-center justify-center rounded-md bg-hw-orange-main/10 text-hw-orange-main"
          >
            <i class="ti ti-list-details text-lg" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="alarm-list-title"
              class="text-s1 font-bold text-hw-gray-darker"
            >
              알람목록
            </h2>
            <p class="text-c1 text-hw-gray-main">
              최근 발생한 알람과 처리 상태를 확인합니다.
            </p>
          </div>
        </div>
        <span
          class="rounded-full bg-hw-white-dark px-3 py-1 text-c1 text-hw-gray-dark tabular-nums"
        >
          <strong class="text-hw-orange-main">{{ filteredRows.length }}</strong>
          / 522건
        </span>
      </div>

      <div class="p-4">
        <SystemAlarmTable
          :rows="pageRows"
          :selected-ids="selectedIds"
          :all-selected="allPageRowsSelected"
          @toggle-row="toggleRow"
          @toggle-all="togglePageRows"
        />

        <div class="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div class="flex gap-2">
            <Button
              variant="brand-outline"
              size="brand"
              class="h-9 px-4 text-b3"
              :disabled="selectedIds.length === 0"
              @click="updateSelectedStatus('처리중')"
              >확인</Button
            >
            <Button
              variant="brand"
              size="brand"
              class="h-9 px-4 text-b3"
              :disabled="selectedIds.length === 0"
              @click="updateSelectedStatus('처리완료')"
              >처리완료</Button
            >
          </div>

          <nav
            aria-label="알람 목록 페이지"
            class="flex items-center gap-1 text-b3 text-hw-gray-dark"
          >
            <button
              type="button"
              class="flex size-8 cursor-pointer items-center justify-center rounded-md hover:bg-hw-white-dark"
              aria-label="이전 페이지"
              @click="page = Math.max(1, page - 1)"
            >
              <i class="ti ti-chevron-left" aria-hidden="true" />
            </button>
            <template v-for="pageNumber in pages" :key="pageNumber">
              <span v-if="pageNumber === 9" class="px-1 text-hw-gray-main"
                >…</span
              >
              <button
                type="button"
                class="flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors"
                :class="
                  page === pageNumber
                    ? 'bg-hw-orange-main font-bold text-hw-white-main'
                    : 'hover:bg-hw-white-dark'
                "
                @click="page = pageNumber"
              >
                {{ pageNumber }}
              </button>
            </template>
            <button
              type="button"
              class="flex size-8 cursor-pointer items-center justify-center rounded-md hover:bg-hw-white-dark"
              aria-label="다음 페이지"
              @click="page = Math.min(10, page + 1)"
            >
              <i class="ti ti-chevron-right" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    </section>
  </div>
</template>
