<script setup lang="ts">
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'

import { confirmDialogIconVariants, type ConfirmDialogTone } from '.'

/**
 * 확인/취소를 받는 공용 모달.
 * window.confirm 대체용으로, 위험한 동작(삭제 등)에는 tone="danger"를 쓴다.
 */
interface Props {
  /** 제목 */
  title: string
  /** 제목 옆 보조 식별자(코드 등) */
  titleSuffix?: string
  /** 본문 주 질문 */
  message: string
  /** 강조해서 경고할 문구 */
  warning?: string
  /** 부연 설명 */
  note?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: ConfirmDialogTone
}

withDefaults(defineProps<Props>(), {
  titleSuffix: undefined,
  warning: undefined,
  note: undefined,
  confirmLabel: '확인',
  cancelLabel: '취소',
  tone: 'default',
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

// 액션을 먼저 알린 뒤 닫는다.
// 순서가 반대면 open=false로 발생한 update:open 처리(보통 취소)가
// confirm 핸들러보다 먼저 실행되어 대상 상태가 이미 비워진다.
function onCancel() {
  emit('cancel')
  open.value = false
}

function onConfirm() {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent data-slot="confirm-dialog" class="gap-5">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-2">
          <span class="text-h6 font-semibold text-hw-gray-darker">
            {{ title }}
          </span>
          <span v-if="titleSuffix" class="text-s2 text-hw-gray-main">
            {{ titleSuffix }}
          </span>
        </DialogTitle>
      </DialogHeader>

      <div class="flex items-start gap-3">
        <i :class="confirmDialogIconVariants({ tone })" aria-hidden="true" />
        <div class="flex flex-col gap-1">
          <DialogDescription class="text-s2 text-hw-gray-darker">
            {{ message }}
          </DialogDescription>
          <p v-if="warning" class="m-0 text-s2 text-hw-red-main">
            {{ warning }}
          </p>
          <p v-if="note" class="m-0 text-c1 text-hw-gray-main">
            {{ note }}
          </p>
        </div>
      </div>

      <DialogFooter>
        <Button variant="brand-outline" @click="onCancel">
          {{ cancelLabel }}
        </Button>
        <Button
          :variant="tone === 'danger' ? 'brand-danger' : 'brand'"
          @click="onConfirm"
        >
          {{ confirmLabel }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
