import type {
  UsageColumn,
  UsageKpi,
  UsageRow,
  UsageStatus,
  UsageStatusFilter,
  UsageStatusKind,
  UsageUseFilter,
} from '../types/jibun-usage'

/** 상단 운영 KPI 카드(4종). */
export const USAGE_KPIS: UsageKpi[] = [
  {
    label: '총 운영 작업장',
    value: '24',
    unit: '개소',
    icon: 'ti ti-building-warehouse',
  },
  {
    label: '현재 활성 작업장',
    value: '10',
    unit: '개소',
    icon: 'ti ti-player-play',
  },
  {
    label: '현재 비활성 작업장',
    value: '14',
    unit: '개소',
    icon: 'ti ti-player-pause',
  },
  {
    label: '현재 관리조직',
    value: '4',
    unit: '개 부서',
    icon: 'ti ti-users-group',
    caption: '기획 · 선각생산 · 의장생산 · PE생산',
  },
]

/** 지번 활용계획 더미 데이터. */
export const USAGE_ROWS: UsageRow[] = [
  {
    id: '0',
    jibun: 'HWG',
    org: '기획팀',
    start: '2026-01-01',
    end: '2026-12-31',
    use: '생산',
    product: 'HC1',
    gong: '취부',
    stage: '소조립',
    stack: '-',
    mod: '2026-05-22 00:00',
    status: '운영중',
  },
  {
    id: '11',
    jibun: 'I1B1',
    org: '선각생산팀',
    start: '2026-01-01',
    end: '2026-12-31',
    use: '생산',
    product: 'WO1',
    gong: '취부',
    stage: '소조립',
    stack: '강재',
    mod: '2026-05-21 12:00',
    status: '운영중',
  },
  {
    id: '111',
    jibun: 'I1B2',
    org: '선각생산팀',
    start: '2025-10-01',
    end: '2025-12-31',
    use: '생산',
    product: 'WO1',
    gong: '취부',
    stage: '중조립',
    stack: '강재',
    mod: '2026-05-20 11:00',
    status: '예정',
  },
  {
    id: '12',
    jibun: 'I1B3',
    org: '선각생산팀',
    start: '2025-09-01',
    end: '2025-09-30',
    use: '생산',
    product: 'WO1',
    gong: '-',
    stage: '-',
    stack: '강재',
    mod: '2026-05-20 10:00',
    status: '예정',
  },
  {
    id: '121',
    jibun: 'I1N1',
    org: '의장생산팀',
    start: '2025-01-01',
    end: '2026-06-30',
    use: '적치',
    product: 'HC1',
    gong: '의장',
    stage: '소조립',
    stack: '의장재',
    mod: '2026-05-18 09:00',
    status: '종료',
  },
  {
    id: '122',
    jibun: 'I1N2',
    org: '의장생산팀',
    start: '2025-01-01',
    end: '2026-06-30',
    use: '적치',
    product: 'HC1',
    gong: '의장',
    stage: '소조립',
    stack: '의장재',
    mod: '2026-05-17 10:00',
    status: '종료',
  },
]

/** 도메인 상태 → StatusBadge 시각 상태. */
export const STATUS_KIND_MAP: Record<UsageStatus, UsageStatusKind> = {
  운영중: 'progress',
  예정: 'wait',
  종료: 'hold',
}

/** 상태 필터 칩 목록. */
export const STATUS_FILTERS: UsageStatusFilter[] = [
  '전체',
  '운영중',
  '예정',
  '종료',
]

/** 용도구분 필터 옵션. */
export const USE_FILTERS: UsageUseFilter[] = ['전체', '생산', '적치']

/** 테이블 컬럼 정의(dc HEL04-01 순서 그대로). */
export const USAGE_COLUMNS: UsageColumn[] = [
  { key: 'id', label: 'ID', numeric: true },
  { key: 'jibun', label: '지번' },
  { key: 'org', label: '관리조직' },
  { key: 'start', label: '시작일자', numeric: true },
  { key: 'end', label: '종료일자', numeric: true },
  { key: 'use', label: '용도구분' },
  { key: 'product', label: '생산품' },
  { key: 'gong', label: '공종' },
  { key: 'stage', label: '생산단계' },
  { key: 'stack', label: '적치종류' },
  { key: 'mod', label: '최근수정일', numeric: true },
  { key: 'status', label: '현재상태', center: true },
  { key: 'detail', label: '상세', center: true },
]

/** 필터 셀렉트(용도구분/생산품/생산단계/적치종류) 옵션. dc 는 placeholder 만. */
export const SELECT_FILTER_OPTIONS = {
  product: [
    { label: 'HC1', value: 'HC1' },
    { label: 'WO1', value: 'WO1' },
  ],
  stage: [
    { label: '소조립', value: '소조립' },
    { label: '중조립', value: '중조립' },
  ],
  stack: [
    { label: '강재', value: '강재' },
    { label: '의장재', value: '의장재' },
  ],
}
