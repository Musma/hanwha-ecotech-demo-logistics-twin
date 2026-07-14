<script setup lang="ts">
// 지번 활용계획 필터바(dc usageFilterBar): 지번코드 검색 + 셀렉트 4종 +
// 사용기간 + 조회/초기화. 검색어/용도는 v-model 로 부모 상태와 양방향
// 바인딩(라이브 필터)하고, 조회는 no-op, 초기화는 emit 한다.

import { computed, ref } from 'vue'

import { Button } from '@/shared/components/ui/button'
import { Select } from '@/shared/components/ui/select'

import {
  SELECT_FILTER_OPTIONS,
  USE_FILTERS,
} from '../constants/jibun-usage-data'

import type { UsageUseFilter } from '../types/jibun-usage'

const query = defineModel<string>('query', { default: '' })
const use = defineModel<UsageUseFilter>('use', { default: '전체' })
defineEmits<{ reset: [] }>()

const useOptions = USE_FILTERS.map((v) => ({ label: v, value: v }))

// Select 의 model 은 string 이므로 도메인 유니온과 사이에 프록시를 둔다.
const useSelect = computed<string>({
  get: () => use.value,
  set: (value) => {
    use.value = value as UsageUseFilter
  },
})

// dc 상 placeholder 만 있는(파일럿 no-op) 셀렉트들.
const product = ref('')
const stage = ref('')
const stack = ref('')
</script>

<template>
  <div
    class="flex flex-wrap items-end gap-3 rounded-sm border border-hw-white-dark bg-hw-white-main p-4"
  >
    <label class="flex min-w-[200px] flex-[1.4] flex-col gap-1.5">
      <span class="text-xs text-hw-gray-dark">지번코드</span>
      <span
        class="flex h-10 items-center gap-2 rounded-[4px] border border-hw-gray-light bg-hw-white-main px-3"
      >
        <i class="ti ti-search text-base text-hw-gray-main" />
        <input
          v-model="query"
          type="text"
          placeholder="지번 또는 조직 검색"
          class="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-hw-gray-darker outline-none placeholder:text-hw-gray-light"
        />
      </span>
    </label>

    <label class="flex min-w-[150px] flex-1 flex-col gap-1.5">
      <span class="text-xs text-hw-gray-dark">용도구분</span>
      <Select
        v-model="useSelect"
        :options="useOptions"
        placeholder="선택"
        class="h-10"
      />
    </label>

    <label class="flex min-w-[150px] flex-1 flex-col gap-1.5">
      <span class="text-xs text-hw-gray-dark">생산품 PCG</span>
      <Select
        v-model="product"
        :options="SELECT_FILTER_OPTIONS.product"
        placeholder="선택"
        class="h-10"
      />
    </label>

    <label class="flex min-w-[150px] flex-1 flex-col gap-1.5">
      <span class="text-xs text-hw-gray-dark">생산단계</span>
      <Select
        v-model="stage"
        :options="SELECT_FILTER_OPTIONS.stage"
        placeholder="선택"
        class="h-10"
      />
    </label>

    <label class="flex min-w-[150px] flex-1 flex-col gap-1.5">
      <span class="text-xs text-hw-gray-dark">적치종류</span>
      <Select
        v-model="stack"
        :options="SELECT_FILTER_OPTIONS.stack"
        placeholder="선택"
        class="h-10"
      />
    </label>

    <label class="flex min-w-[220px] flex-col gap-1.5">
      <span class="text-xs text-hw-gray-dark">사용기간</span>
      <span
        class="flex h-10 items-center gap-2 rounded-[4px] border border-hw-gray-light bg-hw-white-main px-3 text-[13px] text-hw-gray-darker"
      >
        <i class="ti ti-calendar text-base text-hw-gray-main" />
        <span class="tabular-nums">2026/05/01 ~ 2026/05/20</span>
      </span>
    </label>

    <div class="flex gap-2">
      <Button variant="brand" size="brand" class="h-10 px-5">조회</Button>
      <Button
        variant="brand-outline"
        size="brand"
        class="h-10 px-4"
        @click="$emit('reset')"
      >
        초기화
      </Button>
    </div>
  </div>
</template>
