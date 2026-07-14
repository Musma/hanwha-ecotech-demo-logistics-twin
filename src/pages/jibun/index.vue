<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import JibunDetail from '@/features/logged/jibun/components/jibun-detail.vue'
import JibunMapOverlay from '@/features/logged/jibun/components/jibun-map-overlay.vue'
import JibunTree from '@/features/logged/jibun/components/jibun-tree.vue'
import JibunYardMap from '@/features/logged/jibun/components/jibun-yard-map.vue'
import { useJibunStore } from '@/features/logged/jibun/composables/use-jibun-store'
import LoggedPageHead from '@/shared/components/logged-page-head.vue'
import LoggedPageShell from '@/shared/components/logged-page-shell.vue'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { DEFAULT_MAP_STYLE } from '@/shared/constants/map'

// 지번 관리 상세 화면이다.
// 트리, 지도, 상세 패널을 같은 store 상태로 묶어 선택/수정/삭제 흐름을 연결한다.

const store = useJibunStore()
const { deleteTarget, jibuns, mapFocusRequest, selectedId, selectedJibun } =
  storeToRefs(store)

const mapStyle = ref(DEFAULT_MAP_STYLE)
const fixedOverlayVisible = ref(false)
const gridVisible = ref(false)
const parcelVisible = ref(true)
const roadJibunVisible = ref(false)
const materialVisible = ref(false)
const blockVisible = ref(false)
const obstacleVisible = ref(false)
const transportVisible = ref(false)
</script>

<template>
  <LoggedPageShell>
    <LoggedPageHead title="지번 관리" />
    <div
      class="grid h-[calc(100vh-174px)] min-h-[480px] grid-cols-[320px_minmax(0,1fr)] gap-3 [&>*]:min-h-0"
    >
      <JibunTree
        :jibuns="jibuns"
        :selected-id="selectedId"
        @select="store.selectJibun"
      />
      <JibunYardMap
        :jibuns="jibuns"
        :selected-jibun-id="selectedId"
        :selected-jibun-focus-request="mapFocusRequest"
        :map-style="mapStyle"
        :fixed-overlay-visible="fixedOverlayVisible"
        :grid-visible="gridVisible"
        :parcel-visible="parcelVisible"
        :material-visible="materialVisible"
        @select-jibun="store.selectJibun"
      >
        <JibunMapOverlay
          v-model:map-style="mapStyle"
          v-model:fixed-overlay-visible="fixedOverlayVisible"
          v-model:grid-visible="gridVisible"
          v-model:parcel-visible="parcelVisible"
          v-model:road-jibun-visible="roadJibunVisible"
          v-model:material-visible="materialVisible"
          v-model:block-visible="blockVisible"
          v-model:obstacle-visible="obstacleVisible"
          v-model:transport-visible="transportVisible"
        />

        <div
          v-if="selectedJibun"
          class="absolute top-3 right-3 z-40 flex max-h-[calc(100%-24px)] w-[360px] flex-col overflow-hidden rounded-md shadow-[0_12px_32px_rgba(0,0,0,0.28)]"
        >
          <JibunDetail
            class="min-h-0 flex-1"
            :jibun="selectedJibun"
            :jibuns="jibuns"
            @delete="store.requestDeleteJibun"
            @close="store.selectJibun(null)"
          />
        </div>
      </JibunYardMap>
    </div>

    <ConfirmDialog
      v-if="deleteTarget"
      :open="true"
      tone="danger"
      title="지번 삭제"
      :title-suffix="deleteTarget.abbr"
      :message="`${deleteTarget.name} (${deleteTarget.abbr}) 구역을 삭제하시겠습니까?`"
      :warning="
        deleteTarget.descendantCount > 0
          ? `해당 구역을 포함한 모든 하위 구역 ${deleteTarget.descendantCount}개 데이터가 삭제됩니다.`
          : undefined
      "
      note="데이터 PK값(ID)은 유지되며 복구할 수 없습니다."
      cancel-label="아니오"
      confirm-label="네, 삭제합니다"
      @update:open="(value: boolean) => !value && store.cancelDeleteJibun()"
      @cancel="store.cancelDeleteJibun"
      @confirm="store.confirmDeleteJibun"
    />
  </LoggedPageShell>
</template>
