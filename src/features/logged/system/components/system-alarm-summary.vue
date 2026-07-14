<script setup lang="ts">
const summaryCards = [
  {
    icon: 'ti ti-bell-ringing',
    rows: [
      { label: '전체 알람 건수 (30일)', value: '50 건' },
      { label: '미확인 알람 건수 (30일)', value: '10 건' },
    ],
  },
  {
    icon: 'ti ti-calendar-stats',
    rows: [
      { label: '금일 발생 알람 건수', value: '10 건' },
      { label: '처리 완료 알람 건수', value: '10 건' },
    ],
  },
  {
    icon: 'ti ti-clock-hour-4',
    rows: [{ label: '평균 조치 소요 시간', value: '5 시간' }],
    caption: '알람 확인 후 처리까지 완료 시간 기준',
  },
  {
    icon: 'ti ti-alert-triangle',
    rows: [{ label: '긴급/주의 알람 발생 건', value: '5 건' }],
    trend: '전월 대비 2건',
  },
]
</script>

<template>
  <section
    aria-label="알람 현황 요약"
    class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
  >
    <article
      v-for="card in summaryCards"
      :key="card.rows[0].label"
      class="relative flex min-h-[132px] flex-col justify-center overflow-hidden rounded-lg border border-hw-white-darker bg-hw-white-main p-4 shadow-xs"
    >
      <div class="mb-2.5 flex items-center justify-between">
        <span
          class="flex size-8 items-center justify-center rounded-md bg-hw-orange-main/10 text-lg text-hw-orange-main"
        >
          <i :class="card.icon" aria-hidden="true" />
        </span>
        <span class="text-c1 text-hw-gray-main">최근 30일</span>
      </div>
      <div
        v-for="row in card.rows"
        :key="row.label"
        class="flex items-center justify-between gap-2 py-1"
      >
        <span class="text-b3 text-hw-gray-dark">{{ row.label }}</span>
        <strong
          class="text-h4 font-bold whitespace-nowrap text-hw-gray-darker tabular-nums"
          >{{ row.value }}</strong
        >
      </div>
      <p v-if="card.caption" class="mt-1 text-c1 text-hw-gray-main">
        {{ card.caption }}
      </p>
      <p
        v-if="card.trend"
        class="mt-1 flex items-center gap-1.5 text-c1 text-hw-gray-dark"
      >
        <i
          class="ti ti-alert-triangle-filled text-hw-red-main"
          aria-hidden="true"
        />
        전월 대비 <strong class="text-hw-red-main">2건</strong>
      </p>
    </article>
  </section>
</template>
