<script setup lang="ts">
// A trigger's two cooldowns (ADR-0031), as both trigger forms show them. It edits the form's own reactive object.
import { VxField, VxStepper } from '@vex/ui'

defineProps<{ form: { cooldown: number; userCooldown: number }; hasChatter: boolean; help: string }>()
</script>

<template>
  <div class="cooldowns">
    <VxField label="Cooldown" :help="help">
      <template #default="{ id }"><VxStepper :id="id" v-model="form.cooldown" :min="0" :max="86400" :step="5" /></template>
    </VxField>
    <VxField
      label="Per chatter"
      :help="hasChatter ? 'Seconds before the same chatter sets it off again. 0 is none.' : 'Nobody sets this one off, so only the channel cooldown applies.'"
    >
      <template #default="{ id }"><VxStepper :id="id" v-model="form.userCooldown" :min="0" :max="86400" :step="5" :disabled="!hasChatter" /></template>
    </VxField>
  </div>
</template>

<style scoped>
.cooldowns { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
</style>
