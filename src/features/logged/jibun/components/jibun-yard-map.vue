<script setup lang="ts">
import { computed } from 'vue'

import YardMap from '@/shared/components/map/yard-map.vue'
import {
  YARD_DEFAULT_CENTER,
  YARD_JIBUN_KIND_COLORS,
  YARD_MATERIALS,
} from '@/shared/constants/map-yard'
import type { LatLng } from '@/shared/helpers/map/grid-utils'

import {
  createInitialJibunPolygons,
  getPriorityJibunId,
  getSelectableJibunPolygonId,
} from '../map/jibun-map-helpers'

import type { Jibun, MapFocusRequest } from '../types/jibun'

/**
 * 지번 도메인 야드 지도.
 * 공용 yard-map에 jibun 도메인 데이터를 주입하는 얇은 래퍼다.
 * - jibun→polygon 변환, 레벨 색상, 레벨 우선 선택을 여기서 소유한다.
 * - 추가 오버레이(검색 패널 등)는 기본 slot으로 각 페이지에서 주입한다.
 */
interface Props {
  jibuns: Jibun[]
  selectedJibunId: number | null
  selectedJibunFocusRequest: MapFocusRequest | null
  mapStyle?: string
  fixedOverlayVisible?: boolean
  gridVisible?: boolean
  parcelVisible?: boolean
  materialVisible?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  mapStyle: undefined,
  fixedOverlayVisible: false,
  gridVisible: false,
  parcelVisible: true,
  materialVisible: false,
})

// 표시항목의 '자재'가 켜졌을 때만 자재 태그와 사용중 셀을 표시한다.
const materials = computed(() => (props.materialVisible ? YARD_MATERIALS : []))

const emit = defineEmits<{
  selectJibun: [id: number]
}>()

// 부지 기준 원점. base에 주입하는 polygon 좌표 계산과 동일 origin을 사용한다.
const YARD_ORIGIN: LatLng = {
  lat: YARD_DEFAULT_CENTER[1],
  lng: YARD_DEFAULT_CENTER[0],
}

// jibun 목록을 base가 그릴 수 있는 범용 폴리곤(colorKey 포함)으로 변환한다.
const polygons = computed(() =>
  props.parcelVisible
    ? createInitialJibunPolygons(props.jibuns, YARD_ORIGIN)
    : [],
)

// 외부 선택(selectedJibunId)을 렌더 가능한 폴리곤 id로 환원한다(상위로 fallback).
const selectedPolygonId = computed(() =>
  getSelectableJibunPolygonId(props.jibuns, props.selectedJibunId),
)

// 포커스 요청이 현재 선택된 지번을 대상으로 할 때만 base에 focus를 흘린다.
const focusRequest = computed(() =>
  props.selectedJibunFocusRequest &&
  props.selectedJibunFocusRequest.id === props.selectedJibunId
    ? { requestedAt: props.selectedJibunFocusRequest.requestedAt }
    : null,
)

// 레벨 우선 클릭: base가 올린 폴리곤 id 목록에서 가장 깊은 레벨의 지번을 선택한다.
function handlePolygonsAtPoint(payload: { ids: string[]; point: LatLng }) {
  const jibunId = getPriorityJibunId(payload.ids, props.jibuns)
  if (jibunId != null) emit('selectJibun', jibunId)
}
</script>

<template>
  <YardMap
    :map-style="mapStyle"
    :fixed-overlay-visible="fixedOverlayVisible"
    :grid-visible="gridVisible"
    :polygons="polygons"
    :color-by-key="YARD_JIBUN_KIND_COLORS"
    :materials="materials"
    :selected-polygon-id="selectedPolygonId"
    :focus-request="focusRequest"
    @polygons-at-point="handlePolygonsAtPoint"
  >
    <!-- 페이지별 오버레이 주입 지점 -->
    <slot />
  </YardMap>
</template>
