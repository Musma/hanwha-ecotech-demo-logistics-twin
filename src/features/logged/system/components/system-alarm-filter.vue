<script setup lang="ts">
import { Button } from '@/shared/components/ui/button'
import { Select } from '@/shared/components/ui/select'

import {
  ALARM_GRADE_OPTIONS,
  ALARM_STATUS_OPTIONS,
  ALARM_TYPE_OPTIONS,
} from '../constants/system-alarm-data'

import type { AlarmFilter } from '../types/system-alarm'

const filter = defineModel<AlarmFilter>('filter', { required: true })
defineEmits<{ search: []; reset: [] }>()

const fieldClass =
  'h-10 w-full rounded-[4px] border border-hw-gray-light bg-hw-white-main px-3 text-b3 text-hw-gray-dark outline-none transition-colors placeholder:text-hw-gray-main focus:border-hw-orange-main'
</script>

<template>
  <section
    class="rounded-lg border border-hw-white-darker bg-hw-white-main p-5 shadow-xs"
    aria-label="알람 검색 조건"
  >
    <div class="mb-4 flex items-center gap-2">
      <span
        class="flex size-7 items-center justify-center rounded-md bg-hw-orange-main/10 text-hw-orange-main"
      >
        <i class="ti ti-adjustments-horizontal text-base" aria-hidden="true" />
      </span>
      <h2 class="text-s2 font-bold text-hw-gray-darker">검색 조건</h2>
    </div>

    <div class="grid grid-cols-1 gap-x-6 gap-y-4 lg:grid-cols-2 xl:grid-cols-3">
      <label class="flex min-w-0 flex-col gap-1.5">
        <span class="text-c1 font-bold text-hw-gray-dark">알람등급</span>
        <Select
          v-model="filter.grade"
          :options="ALARM_GRADE_OPTIONS"
          placeholder=""
          class="h-10"
        />
      </label>

      <label class="flex min-w-0 flex-col gap-1.5">
        <span class="text-c1 font-bold text-hw-gray-dark">알람유형</span>
        <Select
          v-model="filter.type"
          :options="ALARM_TYPE_OPTIONS"
          placeholder=""
          class="h-10"
        />
      </label>

      <label class="flex min-w-0 flex-col gap-1.5">
        <span class="text-c1 font-bold text-hw-gray-dark">발생시간</span>
        <span
          class="flex h-10 min-w-0 items-center rounded-[4px] border border-hw-gray-light bg-hw-white-main px-3 text-b3 whitespace-nowrap text-hw-gray-dark transition-colors hover:border-hw-orange-main"
        >
          <span
            class="min-w-0 flex-1 overflow-hidden text-ellipsis tabular-nums"
          >
            {{ filter.dateFrom.replaceAll('-', '/') }}~{{
              filter.dateTo.replaceAll('-', '/')
            }}
          </span>
          <i
            class="ti ti-calendar-event ml-2 text-base text-hw-gray-main"
            aria-hidden="true"
          />
        </span>
      </label>

      <label class="flex min-w-0 flex-col gap-1.5">
        <span class="text-c1 font-bold text-hw-gray-dark">알람내용</span>
        <input
          v-model="filter.content"
          type="text"
          placeholder=""
          :class="fieldClass"
        />
      </label>

      <label class="flex min-w-0 flex-col gap-1.5">
        <span class="text-c1 font-bold text-hw-gray-dark">담당자</span>
        <input
          v-model="filter.manager"
          type="text"
          placeholder=""
          :class="fieldClass"
        />
      </label>

      <label class="flex min-w-0 flex-col gap-1.5">
        <span class="text-c1 font-bold text-hw-gray-dark">상태</span>
        <Select
          v-model="filter.status"
          :options="ALARM_STATUS_OPTIONS"
          placeholder=""
          class="h-10"
        />
      </label>
    </div>

    <div class="mt-5 flex justify-end gap-2">
      <Button
        variant="brand-outline"
        size="brand"
        class="h-10 px-5 text-b3"
        @click="$emit('reset')"
      >
        <i class="ti ti-refresh text-base" aria-hidden="true" />
        초기화
      </Button>
      <Button
        variant="brand"
        size="brand"
        class="h-10 px-6 text-b3"
        @click="$emit('search')"
      >
        <i class="ti ti-search text-base" aria-hidden="true" />
        조회
      </Button>
    </div>
  </section>
</template>
