<script setup lang="ts">
import {
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui'
import { computed } from 'vue'

import { Button } from '@/shared/components/ui/button'
import {
  APP_NOTIFICATIONS,
  NOTIFICATION_DOT_CLASS,
} from '@/shared/constants/notifications'

// 헤더 bell 버튼과 알림 목록 팝오버.

const notifications = computed(() => APP_NOTIFICATIONS)

/** 점이 붙은 알림만 읽지 않은 것으로 본다. */
const unreadCount = computed(
  () => notifications.value.filter((item) => item.tone !== 'none').length,
)
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger as-child>
      <Button
        type="button"
        variant="brand-ghost"
        size="brand-icon"
        class="relative"
        title="알림"
      >
        <i class="ti ti-bell" />
        <span
          v-if="unreadCount > 0"
          class="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-[3px] rounded-md bg-hw-red-main text-white font-numeric font-semibold text-[10px] leading-[15px] text-center"
          >{{ unreadCount }}</span
        >
      </Button>
    </PopoverTrigger>

    <PopoverPortal>
      <PopoverContent
        :side-offset="8"
        align="end"
        class="z-50 w-[380px] max-w-[calc(100vw-24px)] overflow-hidden rounded-md border border-hw-white-darker bg-hw-white-main shadow-lg outline-none"
      >
        <div
          class="flex items-center justify-between border-b border-hw-white-dark bg-hw-white-light px-4 py-2.5"
        >
          <h6 class="m-0 text-s2 font-semibold text-hw-gray-darker">알림</h6>
          <span class="text-c1 text-hw-gray-main"
            >{{ notifications.length }}건</span
          >
        </div>

        <p
          v-if="notifications.length === 0"
          class="m-0 px-4 py-10 text-center text-s2 font-light text-hw-gray-main"
        >
          새로운 알림이 없습니다.
        </p>

        <ul v-else class="m-0 max-h-[360px] list-none overflow-y-auto p-0">
          <li
            v-for="item in notifications"
            :key="item.id"
            class="flex gap-2.5 border-b border-hw-white-dark px-4 py-3 last:border-b-0"
          >
            <span class="flex w-2 shrink-0 justify-center pt-1.5">
              <span
                v-if="item.tone !== 'none'"
                class="size-2 rounded-full"
                :class="NOTIFICATION_DOT_CLASS[item.tone]"
                aria-hidden="true"
              />
            </span>
            <span class="flex min-w-0 flex-col gap-1">
              <span class="text-s2 break-words text-hw-gray-darker">
                {{ item.message }}
              </span>
              <span class="text-c1 text-hw-gray-main">{{ item.time }}</span>
            </span>
          </li>
        </ul>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
