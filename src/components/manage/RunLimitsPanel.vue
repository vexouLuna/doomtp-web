<script setup lang="ts">
// How much one run may do (ADR-0043), the same as `admin limit` in chat.
import { VxButton, VxField, VxInput, VxLoadState } from '@vex/ui'
import { computed, reactive, watch } from 'vue'
import { useResource } from '@vex/ui/utils'
import { errorText } from '@vex/platform-web'
import { admin, type RunLimits } from '@/lib/admin'
import { count } from '@/lib/format'
import { useAct } from '@/lib/useAct'

const FIELDS: { key: keyof RunLimits; label: string }[] = [
  { key: 'commands', label: 'Commands in one run' },
  { key: 'nesting', label: 'Custom commands inside each other' },
]
const { data, error, reload } = useResource(() => admin.runLimits())
const { busy, act } = useAct(reload)
const form = reactive<Record<keyof RunLimits, string | number>>({ commands: '', nesting: '' })
watch(data, (d) => {
  if (d) for (const { key } of FIELDS) form[key] = String(d[key])
})
/** What changed, or null when a field doesn't hold a number the bot takes. */
const patch = computed<Partial<RunLimits> | null>(() => {
  const out: Partial<RunLimits> = {}
  for (const { key } of FIELDS) {
    const n = count(form[key])
    if (!data.value || n === null || n < 1 || n > data.value.max[key]) return null
    if (n !== data.value[key]) out[key] = n
  }
  return out
})
const save = () => patch.value && act('save', () => admin.setRunLimits(patch.value!), 'Run limits saved')
</script>

<template>
  <div class="mtab">
    <VxLoadState :error="error" :stale="!!data" :loading="!data" error-title="Couldn't load the run limits" :error-text="errorText" :rows="1" @retry="reload">
      <form v-if="data" class="add vx-form-row vx-panel" @submit.prevent="save">
        <VxField v-for="f in FIELDS" :key="f.key" :label="f.label" :help="`1 to ${data.max[f.key]}`">
          <template #default="{ id }"><VxInput :id="id" v-model="form[f.key]" type="number" mono /></template>
        </VxField>
        <VxButton type="submit" variant="primary" :loading="busy.has('save')" :disabled="!patch || !Object.keys(patch).length">Save limits</VxButton>
      </form>
    </VxLoadState>
  </div>
</template>
