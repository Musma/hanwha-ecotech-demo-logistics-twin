<script setup lang="ts">
import { CheckIcon } from '@lucide/vue'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'

import type { AlarmRow, AlarmStatus } from '../types/system-alarm'

const props = defineProps<{
  rows: AlarmRow[]
  selectedIds: number[]
  allSelected: boolean
}>()

defineEmits<{ toggleRow: [id: number]; toggleAll: [] }>()

function statusClass(status: AlarmStatus): string {
  if (status === '처리완료') return 'bg-hw-blue-lighter text-hw-blue-dark'
  if (status === '처리중') return 'bg-hw-green-lighter text-hw-green-dark'
  return 'bg-hw-red-lighter text-hw-red-dark'
}

function gradeClass(grade: AlarmRow['grade']): string {
  if (grade === '긴급') return 'bg-hw-red-lighter text-hw-red-dark'
  if (grade === '주의') return 'bg-hw-orange-main/10 text-hw-orange-darker'
  return 'bg-hw-white-dark text-hw-gray-dark'
}

function isSelected(id: number): boolean {
  return props.selectedIds.includes(id)
}
</script>

<template>
  <div class="overflow-x-auto">
    <Table class="min-w-[1000px] border-0">
      <TableHeader>
        <TableRow class="bg-hw-gray-dark">
          <TableHead
            class="w-[54px] border-hw-white-main p-0 text-hw-white-main"
          >
            <button
              type="button"
              class="mx-auto flex size-5 cursor-pointer items-center justify-center rounded-xs border border-hw-white-main bg-hw-white-main text-hw-orange-main"
              :aria-label="allSelected ? '전체 선택 해제' : '전체 선택'"
              @click="$emit('toggleAll')"
            >
              <CheckIcon
                v-if="allSelected"
                class="size-4"
                :stroke-width="2.5"
              />
            </button>
          </TableHead>
          <TableHead class="border-hw-white-main text-hw-white-main"
            >알람등급</TableHead
          >
          <TableHead class="border-hw-white-main text-hw-white-main"
            >알람유형</TableHead
          >
          <TableHead class="border-hw-white-main text-hw-white-main"
            >알람내용</TableHead
          >
          <TableHead class="border-hw-white-main text-hw-white-main"
            >발생시간</TableHead
          >
          <TableHead class="border-hw-white-main text-hw-white-main"
            >처리완료 시간</TableHead
          >
          <TableHead class="border-hw-white-main text-hw-white-main"
            >담당자</TableHead
          >
          <TableHead class="border-hw-white-main text-hw-white-main"
            >상태</TableHead
          >
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-if="rows.length === 0">
          <TableCell colspan="8" class="py-14 text-center text-hw-gray-main"
            >조건에 맞는 알람이 없습니다.</TableCell
          >
        </TableRow>
        <TableRow
          v-for="row in rows"
          :key="row.id"
          class="bg-hw-white-main transition-colors hover:bg-hw-orange-lighter/10"
        >
          <TableCell class="p-0 text-center">
            <button
              type="button"
              class="mx-auto flex size-5 cursor-pointer items-center justify-center rounded-xs border border-hw-gray-light bg-hw-white-main text-hw-orange-main transition-colors hover:border-hw-orange-main"
              :aria-label="`${row.content} 선택`"
              @click="$emit('toggleRow', row.id)"
            >
              <CheckIcon
                v-if="isSelected(row.id)"
                class="size-4"
                :stroke-width="2.5"
              />
            </button>
          </TableCell>
          <TableCell class="text-center text-b3 text-hw-gray-darker">
            <span
              :class="[
                'inline-flex min-w-12 justify-center rounded-full px-2.5 py-1 text-c1 font-bold',
                gradeClass(row.grade),
              ]"
            >
              {{ row.grade }}
            </span>
          </TableCell>
          <TableCell class="text-center text-b3 text-hw-gray-darker">{{
            row.type
          }}</TableCell>
          <TableCell class="text-left text-b3 text-hw-gray-darker">{{
            row.content
          }}</TableCell>
          <TableCell
            class="text-center text-b3 whitespace-nowrap text-hw-gray-dark tabular-nums"
            >{{ row.occurredAt }}</TableCell
          >
          <TableCell
            class="text-center text-b3 whitespace-nowrap text-hw-gray-dark tabular-nums"
            >{{ row.completedAt }}</TableCell
          >
          <TableCell
            class="text-center text-b3 whitespace-nowrap text-hw-gray-darker"
            >{{ row.manager }}</TableCell
          >
          <TableCell :class="['text-center text-b3 whitespace-nowrap']">
            <span
              :class="[
                'inline-flex rounded-full px-2.5 py-1 text-c1 font-bold',
                statusClass(row.status),
              ]"
            >
              {{ row.status }}
            </span>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
