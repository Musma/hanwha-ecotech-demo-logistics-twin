<script setup lang="ts">
import maplibregl, {
  type GeoJSONSource,
  type LngLatBoundsLike,
  type Map as MapLibreMap,
  type MapMouseEvent,
  type Marker,
} from 'maplibre-gl'
import { computed, onMounted, onUnmounted, shallowRef, watch } from 'vue'

import 'maplibre-gl/dist/maplibre-gl.css'

import MapControls from '@/shared/components/map/map-controls.vue'
import { useMapViewControls } from '@/shared/composables/map/use-map-view-controls'
import { DEFAULT_MAP_STYLE, getMapLibreStyle } from '@/shared/constants/map'
import { DEFAULT_GRID_SIZE_METERS } from '@/shared/constants/map-common'
import {
  YARD_DEFAULT_BEARING,
  YARD_DEFAULT_CENTER,
  YARD_DEFAULT_GRID_ROTATION,
  YARD_GRID_BOUNDARY_COORDINATES,
  YARD_GRID_BOUNDARY_ROTATION_DEG,
  OCCUPIED_CELL_COLOR,
  YARD_IMAGE_OVERLAYS,
  YARD_VIEW_COORDINATES,
} from '@/shared/constants/map-yard'
import { buildGridGeoJson, type LatLng } from '@/shared/helpers/map/grid-utils'
import {
  createGridSelectionGeoJson,
  getGridCellSelectionCoordinates,
  normalizeGridBoundaryCoordinates,
} from '@/shared/helpers/map/map-geo-helpers'
import {
  formatPhysicalAddress,
  getPhysicalGridAddress,
  getPhysicalGridCell,
  type PhysicalGridCell,
} from '@/shared/helpers/map/physical-address'
import type { YardMapProps } from '@/shared/types/map/yard-map'

import type { FeatureCollection, Geometry } from 'geojson'

/**
 * 야드 지도 베이스 컴포넌트.
 * MapLibre 인스턴스 생성과 레이어/마커 동기화만 담당하는 조회용 지도다.
 * - 도메인 데이터(지번→폴리곤 변환 등)는 상위 래퍼가 소유한다.
 * - 폴리곤 클릭은 id 목록만 올려주고, 무엇을 선택할지는 래퍼가 판단한다.
 * - 지도 위 오버레이(검색 패널, 상세 패널 등)는 기본 slot으로 주입한다.
 */

type YardGeoJsonFeatureCollection = FeatureCollection<
  Geometry,
  Record<string, unknown>
>

const props = withDefaults(defineProps<YardMapProps>(), {
  mapStyle: DEFAULT_MAP_STYLE,
  fixedOverlayVisible: false,
  gridVisible: false,
  polygons: () => [],
  colorByKey: null,
  showPolygonLabels: true,
  selectedPolygonId: null,
  focusRequest: null,
  mapMarkers: () => [],
  materials: () => [],
})

const emit = defineEmits<{
  polygonsAtPoint: [payload: { ids: string[]; point: LatLng }]
}>()

const FIT_BOUNDS_PADDING = 20
/** fitBounds 결과 줌에서 추가로 확대할 단계 수 (초기 진입 시 1회만 적용한다) */
const INITIAL_ZOOM_OFFSET = 1.5
const FOCUS_PADDING = { top: 24, right: 24, bottom: 24, left: 24 }
const DEFAULT_POLYGON_COLOR = '#94A3B8'
/** 선택된 격자 셀 테두리 색 (hw-orange-main) */
const GRID_SELECTION_COLOR = '#f37321'

const YARD_GRID_SOURCE_ID = 'yard-grid'
const YARD_GRID_LAYER_ID = 'yard-grid'
const GRID_SELECTION_SOURCE_ID = 'yard-grid-selection'
const GRID_SELECTION_LAYER_ID = 'yard-grid-selection'
const OCCUPANCY_SOURCE_ID = 'yard-occupancy'
const OCCUPANCY_FILL_LAYER_ID = 'yard-occupancy-fill'
const POLYGON_SOURCE_ID = 'yard-polygons'
const POLYGON_FILL_LAYER_ID = 'yard-polygon-fill'
const POLYGON_LINE_LAYER_ID = 'yard-polygon-line'

const YARD_GRID_ORIGIN: LatLng = {
  lat: YARD_DEFAULT_CENTER[1],
  lng: YARD_DEFAULT_CENTER[0],
}

const YARD_GRID_BOUNDARY = normalizeGridBoundaryCoordinates(
  YARD_GRID_BOUNDARY_COORDINATES,
  YARD_GRID_ORIGIN,
  YARD_GRID_BOUNDARY_ROTATION_DEG,
)

const mapShellRef = shallowRef<HTMLDivElement | null>(null)
const mapRootRef = shallowRef<HTMLDivElement | null>(null)
const mapRef = shallowRef<MapLibreMap | null>(null)
const markerRefs = shallowRef<Marker[]>([])
const labelMarkerRefs = shallowRef<Marker[]>([])
const materialTagRefs = shallowRef<Marker[]>([])
const mapLoaded = shallowRef(false)
const noticeMessage = shallowRef('')
const lastFocusedRequestKey = shallowRef<string | null>(null)
/** 격자 클릭으로 선택된 셀의 외곽 좌표 */
const selectedGridCell = shallowRef<number[][]>([])
const gridPopupRef = shallowRef<maplibregl.Popup | null>(null)

let noticeTimer: number | undefined

const mapBounds = computed<LngLatBoundsLike>(() => {
  const lngs = YARD_VIEW_COORDINATES.map(([lng]) => lng)
  const lats = YARD_VIEW_COORDINATES.map(([, lat]) => lat)
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ]
})

const {
  focusUserLocation,
  resetMapDirection,
  toggleMapFullscreen,
  zoomInMap,
  zoomOutMap,
} = useMapViewControls({
  mapRef,
  shellRef: mapShellRef,
  bearing: () => YARD_DEFAULT_BEARING,
  onNotice: showNotice,
})

function showNotice(message: string) {
  noticeMessage.value = message
  window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => (noticeMessage.value = ''), 2600)
}

function createEmptyFeatureCollection(): YardGeoJsonFeatureCollection {
  return { type: 'FeatureCollection', features: [] }
}

function createGridFeatureCollection(): YardGeoJsonFeatureCollection {
  const corners = YARD_GRID_BOUNDARY.map(([lng, lat]) => ({ lat, lng }))
  const { data } = buildGridGeoJson({
    corners,
    origin: YARD_GRID_ORIGIN,
    gridWidth: DEFAULT_GRID_SIZE_METERS,
    gridHeight: DEFAULT_GRID_SIZE_METERS,
    rotationDeg: YARD_DEFAULT_GRID_ROTATION,
    maskPolygons: YARD_GRID_BOUNDARY.length >= 4 ? [YARD_GRID_BOUNDARY] : [],
  })
  return data as YardGeoJsonFeatureCollection
}

function createPolygonFeatureCollection(): YardGeoJsonFeatureCollection {
  const features: YardGeoJsonFeatureCollection['features'] = []

  for (const polygon of props.polygons) {
    if (polygon.points.length < 3) continue
    const coordinates = polygon.points.map((point) => [point.lng, point.lat])
    coordinates.push(coordinates[0])
    features.push({
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [coordinates] },
      properties: {
        id: polygon.id,
        name: polygon.name ?? '',
        fill:
          props.colorByKey?.[polygon.colorKey ?? ''] ?? DEFAULT_POLYGON_COLOR,
        selected: polygon.id === props.selectedPolygonId,
      },
    })
  }

  return { type: 'FeatureCollection', features }
}

function ensureImageOverlayLayers(map: MapLibreMap) {
  for (const overlay of YARD_IMAGE_OVERLAYS) {
    if (!map.getSource(overlay.sourceId)) {
      map.addSource(overlay.sourceId, {
        type: 'image',
        url: overlay.imageSrc,
        coordinates: overlay.coordinates as [
          [number, number],
          [number, number],
          [number, number],
          [number, number],
        ],
      })
    }
    if (!map.getLayer(overlay.layerId)) {
      map.addLayer({
        id: overlay.layerId,
        type: 'raster',
        source: overlay.sourceId,
        paint: { 'raster-opacity': 1 },
      })
    }
  }
}

function ensureGridLayer(map: MapLibreMap) {
  if (!map.getSource(YARD_GRID_SOURCE_ID)) {
    map.addSource(YARD_GRID_SOURCE_ID, {
      type: 'geojson',
      data: createGridFeatureCollection(),
    })
  }
  if (!map.getLayer(YARD_GRID_LAYER_ID)) {
    map.addLayer({
      id: YARD_GRID_LAYER_ID,
      type: 'line',
      source: YARD_GRID_SOURCE_ID,
      layout: { visibility: 'none' },
      paint: {
        'line-color': 'rgba(77, 240, 222, 0.58)',
        'line-width': 1.4,
      },
    })
  }
}

/** 자재가 적치된 셀. 물리지번 문자열로 조회한다. */
const occupiedCells = computed(() => {
  const cells = new Map<string, PhysicalGridCell>()
  for (const material of props.materials) {
    const [column, row] = material.phys
    const address = formatPhysicalAddress(column, row)
    if (cells.has(address)) continue
    const cell = getPhysicalGridCell(
      column,
      row,
      YARD_GRID_ORIGIN,
      DEFAULT_GRID_SIZE_METERS,
      DEFAULT_GRID_SIZE_METERS,
      YARD_GRID_BOUNDARY,
    )
    if (cell) cells.set(address, cell)
  }
  return cells
})

function createOccupiedCellsFeatureCollection(): YardGeoJsonFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: [...occupiedCells.value.entries()].map(([address, cell]) => ({
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [[...cell.coordinates, cell.coordinates[0]]],
      },
      properties: { address },
    })),
  }
}

/** 자재가 적치된 셀을 색으로 채운다. */
function ensureOccupancyLayers(map: MapLibreMap) {
  if (!map.getSource(OCCUPANCY_SOURCE_ID)) {
    map.addSource(OCCUPANCY_SOURCE_ID, {
      type: 'geojson',
      data: createOccupiedCellsFeatureCollection(),
    })
  }
  if (!map.getLayer(OCCUPANCY_FILL_LAYER_ID)) {
    map.addLayer({
      id: OCCUPANCY_FILL_LAYER_ID,
      type: 'fill',
      source: OCCUPANCY_SOURCE_ID,
      paint: { 'fill-color': OCCUPIED_CELL_COLOR, 'fill-opacity': 0.85 },
    })
  }
}

function syncOccupancySource() {
  const source = mapRef.value?.getSource(OCCUPANCY_SOURCE_ID) as
    | GeoJSONSource
    | undefined
  source?.setData(createOccupiedCellsFeatureCollection() as never)
}

/** 자재 코드 태그를 셀 중심에 띄운다. */
function updateMaterialTags() {
  const map = mapRef.value
  if (!map || !mapLoaded.value) return

  materialTagRefs.value.forEach((marker) => marker.remove())
  materialTagRefs.value = props.materials
    .map((material) => {
      const cell = occupiedCells.value.get(
        formatPhysicalAddress(material.phys[0], material.phys[1]),
      )
      if (!cell) return null
      const el = document.createElement('div')
      el.className = 'material-tag'
      el.innerHTML = `<i class="ti ti-package" aria-hidden="true"></i><span>${material.code}</span>`
      return new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([cell.center.lng, cell.center.lat])
        .addTo(map)
    })
    .filter((marker): marker is Marker => Boolean(marker))
}

/** 선택된 격자 셀은 채우지 않고 테두리만 강조한다. */
function ensureGridSelectionLayer(map: MapLibreMap) {
  if (!map.getSource(GRID_SELECTION_SOURCE_ID)) {
    map.addSource(GRID_SELECTION_SOURCE_ID, {
      type: 'geojson',
      data: createGridSelectionGeoJson(selectedGridCell.value) as never,
    })
  }
  if (!map.getLayer(GRID_SELECTION_LAYER_ID)) {
    map.addLayer({
      id: GRID_SELECTION_LAYER_ID,
      type: 'line',
      source: GRID_SELECTION_SOURCE_ID,
      paint: {
        'line-color': GRID_SELECTION_COLOR,
        'line-width': 3,
        'line-opacity': 0.95,
      },
    })
  }
}

function syncGridSelectionSource() {
  const source = mapRef.value?.getSource(GRID_SELECTION_SOURCE_ID) as
    | GeoJSONSource
    | undefined
  source?.setData(createGridSelectionGeoJson(selectedGridCell.value) as never)
}

function clearGridSelection() {
  selectedGridCell.value = []
  syncGridSelectionSource()
  gridPopupRef.value?.remove()
}

function gridAddressAt(lngLat: LatLng): string {
  return getPhysicalGridAddress(
    lngLat,
    YARD_GRID_ORIGIN,
    DEFAULT_GRID_SIZE_METERS,
    DEFAULT_GRID_SIZE_METERS,
    YARD_GRID_BOUNDARY,
  )
}

/** 격자 셀을 선택하고 물리지번 팝업을 띄운다. 선택 가능한 셀이 없으면 false. */
function selectGridCellAt(lngLat: LatLng): boolean {
  const map = mapRef.value
  if (!map) return false

  const coordinates = getGridCellSelectionCoordinates(
    lngLat,
    YARD_GRID_ORIGIN,
    DEFAULT_GRID_SIZE_METERS,
    DEFAULT_GRID_SIZE_METERS,
    YARD_GRID_BOUNDARY,
  )
  if (coordinates.length < 4) return false

  selectedGridCell.value = coordinates
  syncGridSelectionSource()

  const address = gridAddressAt(lngLat)
  const occupied = occupiedCells.value.has(address)
  const badgeClass = occupied ? 'is-occupied' : 'is-available'
  const badgeLabel = occupied ? '사용중' : '적치 가능'

  gridPopupRef.value
    ?.setLngLat([lngLat.lng, lngLat.lat])
    .setHTML(
      `<div class="grid-info-popup">` +
        `<span class="grid-info-popup__badge ${badgeClass}">${badgeLabel}</span>` +
        `<div><strong>좌표</strong>${lngLat.lng.toFixed(6)}, ${lngLat.lat.toFixed(6)}</div>` +
        `<div><strong>물리지번</strong>${address || '-'}</div>` +
        `</div>`,
    )
    .addTo(map)

  return true
}

function ensurePolygonLayers(map: MapLibreMap) {
  if (!map.getSource(POLYGON_SOURCE_ID)) {
    map.addSource(POLYGON_SOURCE_ID, {
      type: 'geojson',
      data: createEmptyFeatureCollection(),
    })
  }
  if (!map.getLayer(POLYGON_FILL_LAYER_ID)) {
    map.addLayer({
      id: POLYGON_FILL_LAYER_ID,
      type: 'fill',
      source: POLYGON_SOURCE_ID,
      paint: {
        'fill-color': ['get', 'fill'],
        'fill-opacity': ['case', ['get', 'selected'], 0.45, 0.22],
      },
    })
  }
  if (!map.getLayer(POLYGON_LINE_LAYER_ID)) {
    map.addLayer({
      id: POLYGON_LINE_LAYER_ID,
      type: 'line',
      source: POLYGON_SOURCE_ID,
      paint: {
        'line-color': ['get', 'fill'],
        'line-opacity': 0.9,
        'line-width': ['case', ['get', 'selected'], 3, 1.5],
      },
    })
  }
}

function ensureAllLayers() {
  const map = mapRef.value
  if (!map) return
  ensureImageOverlayLayers(map)
  ensureGridLayer(map)
  ensurePolygonLayers(map)
  ensureOccupancyLayers(map)
  // 선택 셀 테두리는 폴리곤 위에 그린다.
  ensureGridSelectionLayer(map)
}

function updateImageOverlayVisibility() {
  const map = mapRef.value
  if (!map || !mapLoaded.value) return
  for (const overlay of YARD_IMAGE_OVERLAYS) {
    if (!map.getLayer(overlay.layerId)) continue
    map.setLayoutProperty(
      overlay.layerId,
      'visibility',
      props.fixedOverlayVisible ? 'visible' : 'none',
    )
  }
}

function updateGridVisibility() {
  const map = mapRef.value
  if (!map || !mapLoaded.value || !map.getLayer(YARD_GRID_LAYER_ID)) return
  map.setLayoutProperty(
    YARD_GRID_LAYER_ID,
    'visibility',
    props.gridVisible ? 'visible' : 'none',
  )
}

function updatePolygonLayers() {
  const map = mapRef.value
  if (!map || !mapLoaded.value) return

  ensurePolygonLayers(map)
  ;(map.getSource(POLYGON_SOURCE_ID) as GeoJSONSource | undefined)?.setData(
    createPolygonFeatureCollection(),
  )
  updateLabelMarkers()
}

function clearMarkers() {
  markerRefs.value.forEach((marker) => marker.remove())
  markerRefs.value = []
}

function clearLabelMarkers() {
  labelMarkerRefs.value.forEach((marker) => marker.remove())
  labelMarkerRefs.value = []
}

function updateLabelMarkers() {
  const map = mapRef.value
  if (!map || !mapLoaded.value) return

  clearLabelMarkers()
  if (!props.showPolygonLabels) return

  labelMarkerRefs.value = props.polygons
    .map((polygon) => {
      if (polygon.points.length === 0 || !polygon.name) return null
      const centroid = polygon.points.reduce(
        (acc, point) => ({
          lat: acc.lat + point.lat,
          lng: acc.lng + point.lng,
        }),
        { lat: 0, lng: 0 },
      )
      const el = document.createElement('div')
      el.className =
        'rounded-sm bg-hw-gray-darker/75 px-1.5 py-0.5 text-c1 font-bold text-hw-white-main shadow-sm'
      el.textContent = polygon.name
      return new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([
          centroid.lng / polygon.points.length,
          centroid.lat / polygon.points.length,
        ])
        .addTo(map)
    })
    .filter((marker): marker is Marker => Boolean(marker))
}

function updateMarkers() {
  const map = mapRef.value
  if (!map || !mapLoaded.value) return

  clearMarkers()
  markerRefs.value = props.mapMarkers
    .map((marker) => {
      if (!Array.isArray(marker.phys) || marker.phys.length < 2) return null
      const el = document.createElement('div')
      el.className =
        'flex h-7 min-w-7 items-center justify-center rounded-full bg-hw-orange-main px-2 text-c1 font-bold text-hw-white-main shadow-sm'
      el.textContent = marker.label ?? marker.name ?? ''
      return new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([marker.phys[0], marker.phys[1]])
        .addTo(map)
    })
    .filter((marker): marker is Marker => Boolean(marker))
}

/**
 * 지도 클릭 처리.
 * 격자(적치 여부)가 켜져 있으면 다른 레이어보다 격자 셀 선택이 항상 우선한다.
 */
function handleMapClick(event: MapMouseEvent) {
  const point: LatLng = { lat: event.lngLat.lat, lng: event.lngLat.lng }

  if (props.gridVisible) {
    if (selectGridCellAt(point)) return
    clearGridSelection()
    return
  }

  clearGridSelection()
  handlePolygonClick(event)
}

/** 클릭 지점에 겹친 폴리곤 id를 모두 올려준다. 최종 선택은 래퍼가 결정한다. */
function handlePolygonClick(event: MapMouseEvent) {
  const map = mapRef.value
  if (!map || !map.getLayer(POLYGON_FILL_LAYER_ID)) return

  const features = map.queryRenderedFeatures(event.point, {
    layers: [POLYGON_FILL_LAYER_ID],
  })
  if (features.length === 0) return

  const ids = features
    .map((feature) => feature.properties?.id)
    .filter((id): id is string => typeof id === 'string' && id.length > 0)
  if (ids.length === 0) return

  emit('polygonsAtPoint', {
    ids,
    point: { lat: event.lngLat.lat, lng: event.lngLat.lng },
  })
}

/**
 * 선택된 폴리곤 중심으로 지도를 이동한다. 같은 요청은 한 번만 처리한다.
 * 줌은 바꾸지 않고 중심만 옮긴다(사용자가 맞춘 배율을 유지한다).
 */
function focusSelectedPolygon() {
  const map = mapRef.value
  const shapeId = props.selectedPolygonId
  if (!map || !mapLoaded.value || !shapeId) return

  const request = props.focusRequest
  const requestKey = request ? String(request.requestedAt) : null
  if (!requestKey || lastFocusedRequestKey.value === requestKey) return

  const polygon = props.polygons.find((item) => item.id === shapeId)
  if (!polygon || polygon.points.length === 0) return

  const center = polygon.points.reduce(
    (acc, point) => ({ lat: acc.lat + point.lat, lng: acc.lng + point.lng }),
    { lat: 0, lng: 0 },
  )

  lastFocusedRequestKey.value = requestKey
  map.easeTo({
    center: [
      center.lng / polygon.points.length,
      center.lat / polygon.points.length,
    ],
    padding: FOCUS_PADDING,
    duration: 700,
  })
}

function syncAll() {
  ensureAllLayers()
  updateImageOverlayVisibility()
  updateGridVisibility()
  updatePolygonLayers()
  updateMarkers()
  syncOccupancySource()
  updateMaterialTags()
}

function initializeMap() {
  if (!mapRootRef.value) return

  const map = new maplibregl.Map({
    container: mapRootRef.value,
    style: getMapLibreStyle(props.mapStyle),
    attributionControl: false,
    bounds: mapBounds.value,
    fitBoundsOptions: {
      bearing: YARD_DEFAULT_BEARING,
      padding: FIT_BOUNDS_PADDING,
    },
    bearing: YARD_DEFAULT_BEARING,
    pitch: 0,
    dragRotate: false,
    touchZoomRotate: false,
  })

  map.addControl(new maplibregl.AttributionControl({ compact: true }))

  // 생성자의 bounds fitting은 duration:0으로 즉시 반영되므로,
  // 첫 페인트 전에 줌 오프셋까지 확정해 진입 후 카메라가 다시 튀지 않게 한다.
  map.jumpTo({
    bearing: YARD_DEFAULT_BEARING,
    pitch: 0,
    zoom: map.getZoom() + INITIAL_ZOOM_OFFSET,
  })

  gridPopupRef.value = new maplibregl.Popup({
    className: 'grid-info-popup-wrap',
    closeButton: true,
    closeOnClick: false,
    anchor: 'bottom',
    offset: 12,
  })

  mapRef.value = map
  map.once('load', () => {
    mapLoaded.value = true
    syncAll()
    focusSelectedPolygon()
  })

  map.on('click', handleMapClick)
  map.on('mouseenter', POLYGON_FILL_LAYER_ID, () => {
    map.getCanvas().style.cursor = 'pointer'
  })
  map.on('mouseleave', POLYGON_FILL_LAYER_ID, () => {
    map.getCanvas().style.cursor = ''
  })
}

function syncMapStyle() {
  const map = mapRef.value
  if (!map) return

  mapLoaded.value = false
  // 스타일 교체는 카메라를 유지한다. 레이어만 다시 보장하면 된다.
  map.once('style.load', () => {
    mapLoaded.value = true
    syncAll()
  })
  // diff:true(기본)면 두 지도유형이 layout.visibility만 다르므로 MapLibre가
  // 스타일을 제자리에서 갱신하고 style.load를 발생시키지 않는다.
  // 그러면 mapLoaded가 false로 고정되어 이후 전환이 무시되고 custom layer도 복구되지 않는다.
  map.setStyle(getMapLibreStyle(props.mapStyle), { diff: false })
}

watch(() => props.mapStyle, syncMapStyle)
watch(() => props.fixedOverlayVisible, updateImageOverlayVisibility)
watch(
  () => props.gridVisible,
  (visible) => {
    updateGridVisibility()
    // 격자를 끄면 셀 선택과 팝업도 함께 정리한다.
    if (!visible) clearGridSelection()
  },
)
watch(() => props.mapMarkers, updateMarkers, { deep: true })
watch(
  () => props.materials,
  () => {
    syncOccupancySource()
    updateMaterialTags()
  },
  { deep: true },
)
watch(
  [() => props.polygons, () => props.selectedPolygonId],
  () => updatePolygonLayers(),
  { deep: true },
)
watch([() => props.focusRequest, () => props.selectedPolygonId], () =>
  focusSelectedPolygon(),
)

onMounted(() => {
  initializeMap()
})

onUnmounted(() => {
  window.clearTimeout(noticeTimer)
  clearMarkers()
  clearLabelMarkers()
  materialTagRefs.value.forEach((marker) => marker.remove())
  materialTagRefs.value = []
  gridPopupRef.value?.remove()
  gridPopupRef.value = null
  mapRef.value?.remove()
  mapRef.value = null
  mapLoaded.value = false
})
</script>

<template>
  <div
    ref="mapShellRef"
    class="relative flex min-w-0 min-h-0 overflow-hidden rounded-sm border border-hw-white-darker bg-hw-gray-darker"
  >
    <div ref="mapRootRef" class="h-full w-full" />

    <MapControls
      @locate-user="focusUserLocation"
      @secondary-action="resetMapDirection"
      @toggle-fullscreen="toggleMapFullscreen"
      @zoom-in="zoomInMap"
      @zoom-out="zoomOutMap"
    />

    <div
      v-if="noticeMessage"
      class="pointer-events-none absolute left-1/2 bottom-3 z-40 max-w-[min(360px,calc(100vw-24px))] -translate-x-1/2 rounded-[12px] border border-[rgba(144,240,183,0.2)] bg-[rgba(19,32,38,0.92)] px-4 py-3 text-center text-[13px] font-bold leading-[1.4] text-hw-white-dark shadow-[0_18px_42px_rgba(0,0,0,0.24)]"
    >
      {{ noticeMessage }}
    </div>

    <!-- 적치 여부가 켜진 동안만 상태 범례를 띄운다. -->
    <div
      v-if="gridVisible"
      class="pointer-events-none absolute bottom-3 left-3 z-30 flex items-center gap-4 rounded-sm bg-hw-white-main/95 px-3 py-2 shadow-sm"
      aria-label="적치 상태 범례"
    >
      <span class="flex items-center gap-2 text-s3 text-hw-gray-darker">
        <span
          class="size-4 rounded-xs border border-hw-gray-lighter"
          :style="{ background: OCCUPIED_CELL_COLOR }"
        />
        사용중
      </span>
      <span class="flex items-center gap-2 text-s3 text-hw-gray-darker">
        <span
          class="size-4 rounded-xs border border-hw-gray-lighter bg-hw-white-main"
        />
        적치 가능
      </span>
    </div>

    <!-- 페이지별 오버레이 주입 지점 -->
    <slot />
  </div>
</template>
