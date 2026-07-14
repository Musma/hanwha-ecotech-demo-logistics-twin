<script setup lang="ts">
// 지번 활용계획 테이블(dc usageTable). 레포 Table 세트로 조립하고, 상태 컬럼은
// StatusBadge, 상세 컬럼은 텍스트 버튼으로 렌더한다. 숫자 컬럼은 tabular-nums.

import { StatusBadge } from '@/shared/components/ui/status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'

import { STATUS_KIND_MAP, USAGE_COLUMNS } from '../constants/jibun-usage-data'

import type { UsageColumn, UsageRow } from '../types/jibun-usage'

defineProps<{ rows: UsageRow[] }>()
defineEmits<{ detail: [row: UsageRow] }>()

function cellClass(col: UsageColumn): string {
  return [col.center ? 'text-center' : '', col.numeric ? 'tabular-nums' : '']
    .filter(Boolean)
    .join(' ')
}
</script>

<template>
  <div class="overflow-x-auto rounded-sm border border-hw-gray-lighter">
    <Table class="border-0">
      <TableHeader>
        <TableRow>
          <TableHead
            v-for="col in USAGE_COLUMNS"
            :key="col.key"
            class="whitespace-nowrap"
          >
            {{ col.label }}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-if="rows.length === 0">
          <TableCell
            :colspan="USAGE_COLUMNS.length"
            class="py-12 text-center text-hw-gray-main"
          >
            조건에 해당하는 지번이 없습니다.
          </TableCell>
        </TableRow>
        <TableRow v-for="row in rows" :key="row.id">
          <TableCell
            v-for="col in USAGE_COLUMNS"
            :key="col.key"
            :class="['whitespace-nowrap', cellClass(col)]"
          >
            <StatusBadge
              v-if="col.key === 'status'"
              :status="STATUS_KIND_MAP[row.status]"
            >
              {{ row.status }}
            </StatusBadge>
            <button
              v-else-if="col.key === 'detail'"
              type="button"
              class="cursor-pointer text-hw-orange-main underline"
              @click="$emit('detail', row)"
            >
              보기
            </button>
            <template v-else>{{ row[col.key] }}</template>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
