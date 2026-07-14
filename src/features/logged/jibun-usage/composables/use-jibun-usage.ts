import { computed, reactive, ref } from 'vue'
import { toast } from 'vue-sonner'

import { useClientPagination } from '@/shared/composables/use-client-pagination'

import { USAGE_ROWS } from '../constants/jibun-usage-data'
import {
  DEFAULT_USAGE_FILTER,
  filterUsageRows,
  type UsageFilter,
} from '../utils/jibun-usage-filter'

import type { UsageRow } from '../types/jibun-usage'

/**
 * 지번 활용계획 화면의 상태·side effect 를 담당하는 도메인 composable.
 * 필터, 필터링된 목록, 페이지네이션, 등록/상세 모달 상태와 액션을 묶는다.
 * (dc 프로토타입의 usage* state/handler 를 Vue 반응성으로 옮긴 것)
 */
export function useJibunUsage() {
  /** 필터 상태(상태/용도/검색어). */
  const filter = reactive<UsageFilter>({ ...DEFAULT_USAGE_FILTER })

  /** 필터가 적용된 목록. */
  const filteredRows = computed(() => filterUsageRows(USAGE_ROWS, filter))

  /** 클라이언트 페이지네이션(현재 페이지 슬라이스). */
  const { page, itemsPerPage, total, pageItems } = useClientPagination(
    filteredRows,
    { itemsPerPage: 10 },
  )

  /** 등록 모달 열림 상태. */
  const registerOpen = ref(false)
  /** 상세 모달 대상 행(없으면 닫힘). */
  const detailRow = ref<UsageRow | null>(null)

  function resetFilter() {
    Object.assign(filter, DEFAULT_USAGE_FILTER)
  }

  function openRegister() {
    registerOpen.value = true
  }

  function submitRegister() {
    registerOpen.value = false
    toast('지번 활용계획이 등록되었습니다.')
  }

  function openDetail(row: UsageRow) {
    detailRow.value = row
  }

  function closeDetail() {
    detailRow.value = null
  }

  return {
    filter,
    filteredRows,
    page,
    itemsPerPage,
    total,
    pageItems,
    registerOpen,
    detailRow,
    resetFilter,
    openRegister,
    submitRegister,
    openDetail,
    closeDetail,
  }
}
