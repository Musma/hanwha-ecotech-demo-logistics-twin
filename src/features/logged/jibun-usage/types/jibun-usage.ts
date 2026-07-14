import type { StatusBadgeVariants } from '@/shared/components/ui/status-badge'

/** 지번 활용계획의 현재 상태(도메인 라벨). */
export type UsageStatus = '운영중' | '예정' | '종료'

/** 상태 필터 값(전체 포함). */
export type UsageStatusFilter = '전체' | UsageStatus

/** 용도구분 필터 값. */
export type UsageUseFilter = '전체' | '생산' | '적치'

/** StatusBadge 의 시각 상태 종류. */
export type UsageStatusKind = NonNullable<StatusBadgeVariants['status']>

/** 지번 활용계획 테이블 한 행. */
export interface UsageRow {
  id: string
  jibun: string
  org: string
  start: string
  end: string
  use: string
  product: string
  gong: string
  stage: string
  stack: string
  mod: string
  status: UsageStatus
}

/** 상단 KPI 카드 한 장. */
export interface UsageKpi {
  label: string
  value: string
  unit: string
  /** Tabler 아이콘 클래스(`ti ti-*`). */
  icon: string
  caption?: string
}

/** 테이블 컬럼 정의. */
export interface UsageColumn {
  key: keyof UsageRow | 'detail'
  label: string
  /** 숫자 컬럼이면 tabular-nums 적용. */
  numeric?: boolean
  /** 가운데 정렬 여부(상태/상세). */
  center?: boolean
}
