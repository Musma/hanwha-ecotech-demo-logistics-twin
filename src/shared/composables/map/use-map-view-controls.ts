import type { Ref, ShallowRef } from 'vue'

import type { Map as MapLibreMap } from 'maplibre-gl'

interface UseMapViewControlsOptions {
  /** 제어 대상 MapLibre 인스턴스 */
  mapRef: ShallowRef<MapLibreMap | null>
  /** 전체 화면 전환 대상 컨테이너 */
  shellRef: Readonly<ShallowRef<HTMLElement | null>> | Ref<HTMLElement | null>
  /** 방향 초기화 시 되돌아갈 bearing */
  bearing: () => number
  /** 사용자에게 노출할 안내 메시지 처리 */
  onNotice?: (message: string) => void
}

/**
 * 지도 우하단 컨트롤(내 위치/방향 초기화/전체 화면/확대/축소) 동작을 제공한다.
 * MapLibre 인스턴스 조작만 담당하며 UI는 map-controls.vue가 담당한다.
 */
export function useMapViewControls({
  mapRef,
  shellRef,
  bearing,
  onNotice,
}: UseMapViewControlsOptions) {
  function notify(message: string) {
    onNotice?.(message)
  }

  function focusUserLocation() {
    const map = mapRef.value
    if (!map) return

    if (!navigator.geolocation) {
      notify('이 브라우저에서는 현재 위치를 가져올 수 없습니다.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        map.easeTo({
          center: [longitude, latitude],
          zoom: Math.max(map.getZoom(), 17),
          pitch: 0,
          duration: 900,
        })
      },
      () => {
        notify('현재 위치 권한을 허용한 뒤 다시 시도하세요.')
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10_000,
        timeout: 10_000,
      },
    )
  }

  function resetMapDirection() {
    const map = mapRef.value
    if (!map) return
    map.easeTo({ bearing: bearing(), pitch: 0, duration: 500 })
  }

  function zoomInMap() {
    mapRef.value?.zoomIn({ duration: 180 })
  }

  function zoomOutMap() {
    mapRef.value?.zoomOut({ duration: 180 })
  }

  async function toggleMapFullscreen() {
    const container = shellRef.value
    if (!container) return
    if (document.fullscreenElement) await document.exitFullscreen()
    else await container.requestFullscreen()
    window.setTimeout(() => mapRef.value?.resize(), 120)
  }

  return {
    focusUserLocation,
    resetMapDirection,
    toggleMapFullscreen,
    zoomInMap,
    zoomOutMap,
  }
}
