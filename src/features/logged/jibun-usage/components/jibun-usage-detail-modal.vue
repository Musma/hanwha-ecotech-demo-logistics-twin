<script setup lang="ts">
// 지번 활용계획 상세 모달(dc detailModal, HEL04-03). 대상 행이 있으면 열린다.

import { computed } from 'vue'

import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
} from '@/shared/components/ui/dialog'
import { StatusBadge } from '@/shared/components/ui/status-badge'

import { STATUS_KIND_MAP } from '../constants/jibun-usage-data'

import type { UsageRow } from '../types/jibun-usage'

const props = defineProps<{ row: UsageRow | null }>()
const emit = defineEmits<{ close: [] }>()

const open = computed({
  get: () => props.row !== null,
  set: (value) => {
    if (!value) emit('close')
  },
})

const rows = computed(() => {
  const r = props.row
  if (!r) return []
  return [
    { label: '관리조직', value: r.org },
    { label: '용도구분', value: r.use },
    { label: '생산품 PCG', value: r.product },
    { label: '공종 / 단계', value: `${r.gong} · ${r.stage}` },
    { label: '적치종류', value: r.stack },
    { label: '사용기간', value: `${r.start} ~ ${r.end}` },
    { label: '최근수정일', value: r.mod },
  ]
})
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="w-full gap-0 overflow-hidden rounded-sm p-0 sm:max-w-[460px]"
      :show-close-button="false"
    >
      <div
        v-if="row"
        class="flex items-center gap-2 border-b border-hw-white-dark px-6 py-5"
      >
        <span class="text-lg leading-none text-hw-gray-darker">
          지번 {{ row.jibun }} 상세
        </span>
        <span class="text-xs leading-none text-hw-gray-main">HEL04-03</span>
        <StatusBadge :status="STATUS_KIND_MAP[row.status]" class="ml-auto">
          {{ row.status }}
        </StatusBadge>
      </div>

      <div class="px-6 pt-1 pb-3">
        <div
          v-for="item in rows"
          :key="item.label"
          class="flex border-b border-hw-white-dark py-[11px]"
        >
          <span class="w-[120px] flex-none text-[13px] text-hw-gray-main">
            {{ item.label }}
          </span>
          <span class="text-[13px] text-hw-gray-darker">{{ item.value }}</span>
        </div>
      </div>

      <div class="flex justify-end gap-2 px-6 pt-3 pb-5">
        <DialogClose as-child>
          <Button
            variant="brand-outline"
            size="brand"
            class="h-[42px] px-[26px]"
          >
            닫기
          </Button>
        </DialogClose>
      </div>
    </DialogContent>
  </Dialog>
</template>
