import type {
  UsageRow,
  UsageStatusFilter,
  UsageUseFilter,
} from '../types/jibun-usage'

/** 활용계획 목록 필터 조건. */
export interface UsageFilter {
  status: UsageStatusFilter
  use: UsageUseFilter
  query: string
}

/** 필터 초기값(dc resetUsage 와 동일). */
export const DEFAULT_USAGE_FILTER: UsageFilter = {
  status: '전체',
  use: '전체',
  query: '',
}

/**
 * 상태/용도/검색어로 활용계획 행을 거른다(순수 함수, 테스트 가능).
 * 검색은 지번·관리조직·ID 를 대소문자 무시로 부분 일치.
 */
export function filterUsageRows(
  rows: UsageRow[],
  filter: UsageFilter,
): UsageRow[] {
  const query = filter.query.trim().toLowerCase()
  return rows.filter((row) => {
    if (filter.status !== '전체' && row.status !== filter.status) return false
    if (filter.use !== '전체' && row.use !== filter.use) return false
    if (
      query &&
      !`${row.jibun}${row.org}${row.id}`.toLowerCase().includes(query)
    )
      return false
    return true
  })
}
