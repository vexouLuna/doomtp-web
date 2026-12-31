<script setup lang="ts">
// When a timer or a cron fires: the fields both trigger forms share. It edits the form's own reactive object.
import { VxCheckbox, VxField, VxInput, VxSelect, VxStepper } from '@vex/ui'

interface Fields { every: number; unit: string; cron: string; onlyLive: boolean; minLines: number; jitter: number }
defineProps<{
  form: Fields
  timer: boolean
  units: { value: string; label: string }[]
  min: number
  max: number
  everyHelp: string
  cronHelp: string
}>()
</script>

<template>
  <template v-if="timer">
    <VxField label="Every" :help="everyHelp">
      <template #default="{ id }">
        <span class="every">
          <VxStepper :id="id" v-model="form.every" :min="min" :max="max" />
          <VxSelect v-model="form.unit" :options="units" width="140px" />
        </span>
      </template>
    </VxField>
    <VxField label="Jitter, in minutes" help="Waits up to this much longer each time, so timers don't line up. 0 is none.">
      <template #default="{ id }"><VxStepper :id="id" v-model="form.jitter" :min="0" :max="1440" /></template>
    </VxField>
  </template>
  <VxField v-else label="When" :help="cronHelp">
    <template #default="{ id }"><VxInput :id="id" v-model="form.cron" mono placeholder="0 18 * * fri" /></template>
  </VxField>
  <VxCheckbox v-model="form.onlyLive" label="Only while the stream is live" />
  <VxField label="Chat lines needed since it last ran" help="0 fires whatever chat does.">
    <template #default="{ id }"><VxStepper :id="id" v-model="form.minLines" :min="0" :max="1000" /></template>
  </VxField>
</template>

<style scoped>
.every { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
</style>
