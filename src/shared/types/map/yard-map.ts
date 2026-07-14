import type { YardMaterial } from '@/shared/constants/map-yard'
import type { PolygonShape } from '@/shared/helpers/map/measurement-utils'

export interface FocusRequestBase {
  requestedAt: number
}

export interface MapEntityMarkerItem {
  id?: string
  label?: string
  name?: string
  phys?: number[]
  tone?: string
  popup?: unknown
}

export interface YardMapProps {
  /** 지도 유형 (vworld-base | vworld-satellite | osm) */
  mapStyle?: string
  /** CAD 도면 이미지 오버레이 표시 여부 */
  fixedOverlayVisible?: boolean
  /** 격자 표시 여부 */
  gridVisible?: boolean
  /** 지도에 그릴 폴리곤 목록 */
  polygons?: PolygonShape[]
  /** 폴리곤 colorKey → 색상 매핑 */
  colorByKey?: Record<string, string> | null
  /** 폴리곤 이름 라벨 표시 여부 */
  showPolygonLabels?: boolean
  /** 강조할 폴리곤 id */
  selectedPolygonId?: string | null
  /** 선택 폴리곤으로 지도를 이동시키는 요청 */
  focusRequest?: FocusRequestBase | null
  /** 지도에 표시할 엔티티 마커 */
  mapMarkers?: MapEntityMarkerItem[]
  /** 표시할 자재. 해당 물리지번 셀은 사용중으로 채워지고 코드 태그가 붙는다. */
  materials?: YardMaterial[]
}
