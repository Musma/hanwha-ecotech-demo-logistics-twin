import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'

import { GPS_SEED, JIBUN_SEED, OPS_SEED } from '../constants/jibun-data'
import { findById } from '../utils/jibun-utils'

import type {
  BlockFocusRequest,
  DeleteJibunTarget,
  GpsCell,
  Jibun,
  MapFocusRequest,
  OperationStrategy,
  RouteFocusRequest,
} from '../types/jibun'

export const useJibunStore = defineStore('jibun', () => {
  const jibuns = ref<Jibun[]>([...JIBUN_SEED])
  const ops = ref<OperationStrategy[]>([...OPS_SEED])
  const gps = ref<GpsCell[]>([...GPS_SEED])

  const selectedId = ref<number | null>(null)
  const mapFocusRequest = ref<MapFocusRequest | null>(null)
  const blockFocusRequest = ref<BlockFocusRequest | null>(null)
  const routeFocusRequest = ref<RouteFocusRequest | null>(null)

  const selectedJibun = computed(() => findById(jibuns.value, selectedId.value))

  const counts = computed(() => ({
    tree: jibuns.value.length,
    master: jibuns.value.length,
    materialBlock: 20,
    transport: 42,
    driverTablet: 10,
    ops: ops.value.length,
    gps: gps.value.length,
  }))

  function selectJibun(id: number | null) {
    selectedId.value = id
    mapFocusRequest.value = null
  }

  function focusJibunOnMap(id: number) {
    selectedId.value = id
    mapFocusRequest.value = { id, requestedAt: Date.now() }
  }

  function showToast(message: string) {
    toast.success(message)
  }

  /** 자신과 모든 하위 지번의 id를 모은다. */
  function collectWithDescendants(id: number): Set<number> {
    const toDelete = new Set<number>([id])
    let grew = true
    while (grew) {
      grew = false
      jibuns.value.forEach((j) => {
        if (j.parent != null && toDelete.has(j.parent) && !toDelete.has(j.id)) {
          toDelete.add(j.id)
          grew = true
        }
      })
    }
    return toDelete
  }

  /** 삭제 확인 모달에 표시할 대상. null이면 모달을 닫는다. */
  const deleteTarget = ref<DeleteJibunTarget | null>(null)

  function requestDeleteJibun(id: number) {
    const target = findById(jibuns.value, id)
    if (!target) return
    deleteTarget.value = {
      id,
      name: target.name,
      abbr: target.abbr,
      descendantCount: collectWithDescendants(id).size - 1,
    }
  }

  function cancelDeleteJibun() {
    deleteTarget.value = null
  }

  function confirmDeleteJibun() {
    const target = deleteTarget.value
    deleteTarget.value = null
    if (!target) return

    const toDelete = collectWithDescendants(target.id)
    jibuns.value = jibuns.value.filter((j) => !toDelete.has(j.id))
    selectedId.value = null
    blockFocusRequest.value = null
    routeFocusRequest.value = null
    showToast(
      toDelete.size > 1
        ? `지번 ${toDelete.size}개 삭제 완료`
        : '지번 삭제 완료',
    )
  }

  function importJibuns(result: { jibuns?: Jibun[]; error?: string } | null) {
    if (!result || result.error) {
      showToast(result?.error || 'CSV를 불러오지 못했습니다')
      return
    }
    if (result.jibuns) {
      jibuns.value = result.jibuns
      selectedId.value = null
      blockFocusRequest.value = null
      routeFocusRequest.value = null
      showToast(`CSV ${result.jibuns.length}건 반영 완료`)
    }
  }

  return {
    jibuns,
    ops,
    gps,
    selectedId,
    selectedJibun,
    mapFocusRequest,
    blockFocusRequest,
    routeFocusRequest,
    counts,
    deleteTarget,
    selectJibun,
    focusJibunOnMap,
    showToast,
    requestDeleteJibun,
    cancelDeleteJibun,
    confirmDeleteJibun,
    importJibuns,
  }
})
