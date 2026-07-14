<script setup lang="ts">
import { computed } from 'vue'

import { Button } from '@/shared/components/ui/button'

import { buildJibunDetailRows } from '../utils/jibun-detail-rows'

import type { Jibun } from '../types/jibun'

// 선택된 지번의 고정 컬럼 목록을 라벨/값 표로 표시한다.
// 표시할 컬럼과 값 포맷은 jibun-detail-rows 헬퍼가 소유한다.

interface Props {
  jibun: Jibun | null
  jibuns: Jibun[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  delete: [id: number]
  close: []
}>()

const rows = computed(() =>
  props.jibun ? buildJibunDetailRows(props.jibun, props.jibuns) : [],
)
</script>

<template>
  <div
    class="flex h-full flex-col overflow-hidden rounded-sm border border-hw-white-darker bg-hw-white-main"
  >
    <div
      class="flex shrink-0 items-center justify-between gap-2 border-b border-hw-white-dark bg-hw-white-light px-3 py-2"
    >
      <h6 class="m-0 text-s2 font-semibold text-hw-gray-darker">지번 상세</h6>
      <div class="flex items-center gap-1.5">
        <template v-if="jibun">
          <!-- 편집 모달이 아직 없어 비활성 상태로 둔다. -->
          <Button variant="brand-outline" size="brand-sm" disabled>
            <i class="ti ti-pencil" /> 수정
          </Button>
          <Button
            variant="brand-danger"
            size="brand-sm"
            @click="emit('delete', jibun.id)"
          >
            <i class="ti ti-trash" /> 삭제
          </Button>
        </template>
        <Button
          variant="brand-ghost"
          size="brand-icon"
          title="닫기"
          @click="emit('close')"
        >
          <i class="ti ti-x" />
        </Button>
      </div>
    </div>

    <div
      v-if="!jibun"
      class="px-5 py-15 text-center text-s2 font-light text-hw-gray-main"
    >
      <i class="ti ti-arrow-left mb-2 block text-2xl" />
      좌측 트리 또는 도면에서<br />지번을 선택해 주십시오.
    </div>

    <dl
      v-else
      class="grid min-h-0 flex-1 auto-rows-min grid-cols-[7rem_minmax(0,1fr)] content-start overflow-auto"
    >
      <template v-for="row in rows" :key="row.label">
        <dt
          class="flex items-center border-b border-hw-white-main bg-hw-gray-lighter px-3 py-2.5 text-s2 font-semibold whitespace-pre-line text-hw-gray-darker"
        >
          {{ row.label }}
        </dt>
        <dd
          class="m-0 flex flex-col justify-center border-b border-hw-white-darker px-3 py-2.5 text-s2 break-words text-hw-gray-darker"
        >
          <span>{{ row.value }}</span>
          <span v-if="row.note" class="text-c2 text-hw-gray-main">
            {{ row.note }}
          </span>
        </dd>
      </template>
    </dl>
  </div>
</template>
