import { cva } from 'class-variance-authority'

import type { VariantProps } from 'class-variance-authority'

export { default as StatusBadge } from './StatusBadge.vue'

/**
 * StatusBadge — 상태를 색 + 텍스트로 표기하는 pill 배지.
 *
 * 물류Twin DS(§3-4 Status)의 상태 5종을 그대로 옮긴다. 색만으로 구분하지
 * 않도록 항상 텍스트 라벨을 함께 넣는다(색약 대응). 틴트 배경 + dark 단계
 * 텍스트 조합이며, 웨이트는 프로젝트 확정값 400(font-normal)을 쓴다.
 *
 * DS 시맨틱 토큰 → hw-* 역매핑:
 * - wait     대기/예정  : `--status-wait-*`     → 오렌지 틴트(orange-main/10) + orange-dark
 * - progress 진행중/운영중: `--status-progress-*` → blue-lighter            + blue-dark
 * - done     완료       : `--status-done-*`     → green-lighter           + green-dark
 * - error    지연/오류/긴급: `--status-error-*`    → red-lighter             + red-dark
 * - hold     취소/보류/종료: `--status-hold-*`     → white-darker(=surface-disabled) + gray-main
 *
 * pill 반경(`--radius-full` 999px) → `rounded-full`.
 */
export const statusBadgeVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-0.5 text-c1 font-normal leading-none',
  {
    variants: {
      status: {
        wait: 'bg-hw-orange-main/10 text-hw-orange-dark',
        progress: 'bg-hw-blue-lighter text-hw-blue-dark',
        done: 'bg-hw-green-lighter text-hw-green-dark',
        error: 'bg-hw-red-lighter text-hw-red-dark',
        hold: 'bg-hw-white-darker text-hw-gray-main',
      },
    },
    defaultVariants: {
      status: 'hold',
    },
  },
)

export type StatusBadgeVariants = VariantProps<typeof statusBadgeVariants>
