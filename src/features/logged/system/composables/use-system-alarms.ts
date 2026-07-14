import { computed, ref, shallowRef } from 'vue'

import { ALARM_ROWS } from '../constants/system-alarm-data'
import { formatAlarmDateTime } from '../utils/system-alarm-date'

import type { AlarmFilter, AlarmRow, AlarmStatus } from '../types/system-alarm'

const PAGE_SIZE = 7

function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getCurrentMonthRange(today = new Date()) {
  const year = today.getFullYear()
  const month = today.getMonth()

  return {
    dateFrom: formatLocalDate(new Date(year, month, 1)),
    dateTo: formatLocalDate(new Date(year, month + 1, 0)),
  }
}

function defaultFilter(): AlarmFilter {
  const { dateFrom, dateTo } = getCurrentMonthRange()

  return {
    grade: '',
    type: '',
    content: '',
    manager: '',
    status: '',
    dateFrom,
    dateTo,
  }
}

export function useSystemAlarms() {
  const filter = ref<AlarmFilter>(defaultFilter())
  const rows = ref<AlarmRow[]>(ALARM_ROWS.map((row) => ({ ...row })))
  const appliedFilter = ref<AlarmFilter>(defaultFilter())
  const selectedIds = ref<number[]>([])
  const page = shallowRef(1)

  const filteredRows = computed(() => {
    const query = appliedFilter.value

    return rows.value.filter((row) => {
      const occurredDate = row.occurredAt.slice(0, 10).replaceAll('/', '-')
      const matchesDate =
        occurredDate >= query.dateFrom && occurredDate <= query.dateTo
      return (
        (!query.grade || row.grade === query.grade) &&
        (!query.type || row.type === query.type) &&
        (!query.status || row.status === query.status) &&
        (!query.content || row.content.includes(query.content.trim())) &&
        (!query.manager || row.manager.includes(query.manager.trim())) &&
        matchesDate
      )
    })
  })

  const pageRows = computed(() => {
    const start = (page.value - 1) * PAGE_SIZE
    return filteredRows.value.slice(start, start + PAGE_SIZE)
  })

  const allPageRowsSelected = computed(
    () =>
      pageRows.value.length > 0 &&
      pageRows.value.every((row) => selectedIds.value.includes(row.id)),
  )

  function applyFilter() {
    appliedFilter.value = { ...filter.value }
    page.value = 1
    selectedIds.value = []
  }

  function resetFilter() {
    filter.value = defaultFilter()
    appliedFilter.value = defaultFilter()
    page.value = 1
    selectedIds.value = []
  }

  function toggleRow(id: number) {
    selectedIds.value = selectedIds.value.includes(id)
      ? selectedIds.value.filter((selectedId) => selectedId !== id)
      : [...selectedIds.value, id]
  }

  function togglePageRows() {
    const pageIds = pageRows.value.map((row) => row.id)
    selectedIds.value = allPageRowsSelected.value
      ? selectedIds.value.filter((id) => !pageIds.includes(id))
      : [...new Set([...selectedIds.value, ...pageIds])]
  }

  function updateSelectedStatus(status: AlarmStatus) {
    rows.value = rows.value.map((row) =>
      selectedIds.value.includes(row.id)
        ? {
            ...row,
            status,
            manager: row.manager === '-' ? '김민수' : row.manager,
            completedAt:
              status === '처리완료'
                ? formatAlarmDateTime(new Date())
                : row.completedAt,
          }
        : row,
    )
    selectedIds.value = []
  }

  return {
    filter,
    filteredRows,
    pageRows,
    selectedIds,
    page,
    allPageRowsSelected,
    applyFilter,
    resetFilter,
    toggleRow,
    togglePageRows,
    updateSelectedStatus,
  }
}
