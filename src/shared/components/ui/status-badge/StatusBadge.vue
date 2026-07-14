<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import { Primitive } from 'reka-ui'

import { cn } from '@/shared/helpers/utils'

import { statusBadgeVariants } from '.'

import type { StatusBadgeVariants } from '.'
import type { PrimitiveProps } from 'reka-ui'

interface Props extends /* @vue-ignore */ PrimitiveProps {
  status?: StatusBadgeVariants['status']
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  as: 'span',
  status: 'hold',
  class: undefined,
})
</script>

<template>
  <Primitive
    data-slot="status-badge"
    :data-status="status"
    :as="as"
    :as-child="asChild"
    :class="cn(statusBadgeVariants({ status }), props.class)"
  >
    <slot />
  </Primitive>
</template>
