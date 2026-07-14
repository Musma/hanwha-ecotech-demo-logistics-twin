<script setup lang="ts">
// 아직 구현되지 않은 화면의 빈 상태 자리표시자다.

interface Props {
  /** 안내 문구 */
  message?: string
  /** Tabler 아이콘 클래스 */
  icon?: string
}

withDefaults(defineProps<Props>(), {
  message: '준비 중인 화면입니다.',
  icon: 'ti ti-layout-board',
})
</script>

<template>
  <div
    class="flex min-h-[360px] flex-1 flex-col items-center justify-center gap-2 rounded-sm border border-hw-white-darker bg-hw-white-main text-hw-gray-main"
  >
    <i :class="icon" class="text-4xl" aria-hidden="true" />
    <p class="m-0 text-s2 font-light">{{ message }}</p>
  </div>
</template>
