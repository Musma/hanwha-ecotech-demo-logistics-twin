<script setup lang="ts">
// 지번 활용계획 등록 모달(dc registerModal, HEL04-02). 레포 Dialog 로 조립하되
// 헤더/바디/푸터 구획은 dc 레이아웃(w640, 2-col 폼)에 맞춰 직접 구성한다.
// 파일럿 단계라 폼 필드는 시각 재현 위주(검증/저장 로직은 후속).

import { XIcon } from '@lucide/vue'
import { ref } from 'vue'

import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
} from '@/shared/components/ui/dialog'
import { Select } from '@/shared/components/ui/select'

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ submit: [] }>()

const toOptions = (values: string[]) =>
  values.map((v) => ({ label: v, value: v }))

const OPTIONS = {
  org: toOptions(['기획팀', '선각생산팀', '의장생산팀', 'PE생산팀']),
  use: toOptions(['생산', '적치', '시설물']),
  product: toOptions(['HC1', 'WO1']),
  gong: toOptions(['취부', '의장']),
  stage: toOptions(['소조립', '중조립']),
  stack: toOptions(['강재', '의장재']),
}

const form = ref({
  jibun: '',
  org: '',
  use: '',
  product: '',
  gong: '',
  stage: '',
  stack: '',
  start: '',
  end: '',
})
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="w-full gap-0 overflow-hidden rounded-sm p-0 sm:max-w-[640px]"
      :show-close-button="false"
    >
      <!-- header -->
      <div
        class="flex items-center gap-2 border-b border-hw-white-dark px-6 py-5"
      >
        <span class="text-lg leading-none text-hw-gray-darker">
          지번 활용계획 등록
        </span>
        <span class="text-xs leading-none text-hw-gray-main">HEL04-02</span>
        <DialogClose
          class="ml-auto flex cursor-pointer text-hw-gray-main"
          aria-label="닫기"
        >
          <XIcon class="size-[22px]" />
        </DialogClose>
      </div>

      <!-- body -->
      <div class="grid grid-cols-2 gap-4 p-6">
        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-hw-gray-dark">
            지번코드<span class="ml-0.5 text-hw-red-main">*</span>
          </span>
          <input
            v-model="form.jibun"
            type="text"
            placeholder="예) I1B4"
            class="h-10 rounded-[4px] border border-hw-gray-light bg-hw-white-main px-3 text-[13px] text-hw-gray-darker outline-none placeholder:text-hw-gray-light"
          />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-hw-gray-dark">
            관리조직<span class="ml-0.5 text-hw-red-main">*</span>
          </span>
          <Select
            v-model="form.org"
            :options="OPTIONS.org"
            placeholder="부서 선택"
            class="h-10"
          />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-hw-gray-dark">
            용도구분<span class="ml-0.5 text-hw-red-main">*</span>
          </span>
          <Select
            v-model="form.use"
            :options="OPTIONS.use"
            placeholder="생산 / 적치 / 시설물"
            class="h-10"
          />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-hw-gray-dark">생산품 PCG</span>
          <Select
            v-model="form.product"
            :options="OPTIONS.product"
            placeholder="생산품 선택"
            class="h-10"
          />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-hw-gray-dark">공종</span>
          <Select
            v-model="form.gong"
            :options="OPTIONS.gong"
            placeholder="취부 / 의장 …"
            class="h-10"
          />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-hw-gray-dark">생산단계</span>
          <Select
            v-model="form.stage"
            :options="OPTIONS.stage"
            placeholder="소조립 / 중조립 …"
            class="h-10"
          />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-hw-gray-dark">적치종류</span>
          <Select
            v-model="form.stack"
            :options="OPTIONS.stack"
            placeholder="강재 / 의장재 …"
            class="h-10"
          />
        </label>

        <div class="grid grid-cols-2 gap-2.5">
          <label class="flex flex-col gap-1.5">
            <span class="text-xs text-hw-gray-dark">
              시작일<span class="ml-0.5 text-hw-red-main">*</span>
            </span>
            <input
              v-model="form.start"
              type="text"
              placeholder="2026-06-01"
              class="h-10 rounded-[4px] border border-hw-gray-light bg-hw-white-main px-3 text-[13px] text-hw-gray-darker outline-none placeholder:text-hw-gray-light"
            />
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="text-xs text-hw-gray-dark">
              종료일<span class="ml-0.5 text-hw-red-main">*</span>
            </span>
            <input
              v-model="form.end"
              type="text"
              placeholder="2026-12-31"
              class="h-10 rounded-[4px] border border-hw-gray-light bg-hw-white-main px-3 text-[13px] text-hw-gray-darker outline-none placeholder:text-hw-gray-light"
            />
          </label>
        </div>
      </div>

      <!-- footer -->
      <div
        class="flex justify-end gap-2 border-t border-hw-white-dark px-6 py-4"
      >
        <DialogClose as-child>
          <Button
            variant="brand-outline"
            size="brand"
            class="h-[42px] px-[22px]"
          >
            취소
          </Button>
        </DialogClose>
        <Button
          variant="brand"
          size="brand"
          class="h-[42px] px-[26px]"
          @click="emit('submit')"
        >
          등록
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
