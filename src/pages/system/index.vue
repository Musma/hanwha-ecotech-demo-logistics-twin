<script setup lang="ts">
import SystemAlarmView from '@/features/logged/system/components/system-alarm-view.vue'
import LoggedPageHead from '@/shared/components/logged-page-head.vue'
import LoggedPageShell from '@/shared/components/logged-page-shell.vue'
</script>

<template>
  <LoggedPageShell>
    <LoggedPageHead title="시스템 관리" />
    <SystemAlarmView />
  </LoggedPageShell>
</template>
