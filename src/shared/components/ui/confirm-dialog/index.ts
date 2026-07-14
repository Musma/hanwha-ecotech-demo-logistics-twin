import { cva } from 'class-variance-authority'

import type { VariantProps } from 'class-variance-authority'

export { default as ConfirmDialog } from './ConfirmDialog.vue'

/** 확인 모달의 강조 아이콘 톤 */
export const confirmDialogIconVariants = cva('ti text-2xl shrink-0', {
  variants: {
    tone: {
      default: 'ti-info-circle text-hw-blue-main',
      danger: 'ti-alert-triangle text-hw-red-main',
    },
  },
  defaultVariants: {
    tone: 'default',
  },
})

export type ConfirmDialogVariants = VariantProps<
  typeof confirmDialogIconVariants
>
export type ConfirmDialogTone = NonNullable<ConfirmDialogVariants['tone']>
