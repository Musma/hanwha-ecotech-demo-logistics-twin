<script setup lang="ts">
// 지번 활용계획(HEL04-01) feature container. 도메인 composable 과 section
// 컴포넌트(KPI/필터바/테이블/모달)를 조립하고 화면 흐름을 연결한다.
// dc usageVariantA 구성: KPI → 필터바 → (상태칩·건수·툴바) → 테이블 → 페이지네이션.

import { Button } from '@/shared/components/ui/button'
import { Pagination } from '@/shared/components/ui/pagination'

import JibunUsageDetailModal from './jibun-usage-detail-modal.vue'
import JibunUsageFilterBar from './jibun-usage-filter-bar.vue'
import JibunUsageKpiRow from './jibun-usage-kpi-row.vue'
import JibunUsageRegisterModal from './jibun-usage-register-modal.vue'
import JibunUsageTable from './jibun-usage-table.vue'
import { useJibunUsage } from '../composables/use-jibun-usage'
import { STATUS_FILTERS } from '../constants/jibun-usage-data'

const {
  filter,
  filteredRows,
  page,
  itemsPerPage,
  total,
  pageItems,
  registerOpen,
  detailRow,
  resetFilter,
  openRegister,
  submitRegister,
  openDetail,
  closeDetail,
} = useJibunUsage()
</script>

<template>
  <div class="flex flex-col gap-4">
    <JibunUsageKpiRow />

    <JibunUsageFilterBar
      v-model:query="filter.query"
      v-model:use="filter.use"
      @reset="resetFilter"
    />

    <div class="flex items-center gap-2.5">
      <div class="flex gap-2">
        <button
          v-for="status in STATUS_FILTERS"
          :key="status"
          type="button"
          class="h-[34px] cursor-pointer rounded-full border px-4 text-[13px] leading-none whitespace-nowrap transition-colors"
          :class="
            filter.status === status
              ? 'border-hw-orange-main bg-hw-orange-main/10 text-hw-orange-main'
              : 'border-hw-gray-light bg-hw-white-main text-hw-gray-dark'
          "
          @click="filter.status = status"
        >
          {{ status }}
        </button>
      </div>

      <span class="ml-1 text-[13px] text-hw-gray-main">
        총
        <b class="font-normal tabular-nums text-hw-gray-darker">
          {{ filteredRows.length }}
        </b>
        건
      </span>

      <div class="ml-auto flex gap-2">
        <Button
          variant="brand-outline"
          size="brand"
          class="h-10 gap-1.5 px-3.5"
        >
          <i class="ti ti-file-spreadsheet text-[17px]" />
          Excel Export
        </Button>
        <Button
          variant="brand"
          size="brand"
          class="h-10 gap-1.5 px-[18px]"
          @click="openRegister"
        >
          <i class="ti ti-plus text-[17px]" />
          등록
        </Button>
      </div>
    </div>

    <JibunUsageTable :rows="pageItems" @detail="openDetail" />

    <div class="flex justify-center pt-1">
      <Pagination
        v-model:page="page"
        v-model:items-per-page="itemsPerPage"
        :total="total"
        :show-rows-per-page="false"
      />
    </div>

    <JibunUsageRegisterModal
      v-model:open="registerOpen"
      @submit="submitRegister"
    />
    <JibunUsageDetailModal :row="detailRow" @close="closeDetail" />
  </div>
</template>
