<script setup lang="ts">
// What else one of your packs may call (ADR-0042), as `cc pack require` manages it in chat: other packs, or single
// commands. The bot reads the list on every run, so a call to anything that isn't on it is refused.
import { VxButton, VxChip, VxField, VxInput, VxSelect, VxTable, type TableColumn } from '@vex/ui'
import { computed, reactive } from 'vue'
import { admin, type MyPack, type PackRequirement } from '@/lib/admin'
import { useAct } from '@/lib/useAct'

const props = defineProps<{ pack: MyPack; reload: () => Promise<unknown> }>()
const { busy, act } = useAct(props.reload)

const KINDS = [
  { value: 'pack', label: 'Pack' },
  { value: 'command', label: 'Command' },
]
const form = reactive({ kind: 'pack' as PackRequirement['kind'], name: '', owner: '' })
const name = computed(() => form.name.trim().toLowerCase())
const id = (r: PackRequirement) => `${r.kind}:${r.owner}:${r.name}`
const rows = computed(() => (props.pack.requires ?? []).map((r) => ({ ...r, id: id(r) })))

async function add() {
  if (!name.value) return
  const owner = form.owner.trim().replace(/^@/, '')
  if (await act('add', () => admin.requireInPack(props.pack.name, form.kind, name.value, owner || undefined), `${props.pack.name} can now call ${name.value}`)) {
    Object.assign(form, { name: '', owner: '' })
  }
}
/** One click for a call that's missing: yours, or one published everywhere. */
const addMissing = (command: string) =>
  act(`miss:${command}`, () => admin.requireInPack(props.pack.name, 'command', command), `${props.pack.name} can now call ${command}`)
const COLUMNS: TableColumn[] = [
  { key: 'name', label: 'Requires', mono: true, nowrap: true },
  { key: 'what', label: 'What it is', muted: true },
  { key: 'actions', label: '', class: 'end' },
]
</script>

<template>
  <div class="pack-requires">
    <h3 class="vx-eyebrow">Requires</h3>
    <div v-if="pack.undeclared?.length" class="missing small" role="status">
      <span>Its commands call these, which aren't in the pack or on this list, so they fail:</span>
      <span v-for="c in pack.undeclared" :key="c" class="call">
        <code>{{ c }}</code>
        <VxButton size="sm" :aria-label="`Require ${c}`" :loading="busy.has(`miss:${c}`)" @click="addMissing(c)">Require</VxButton>
      </span>
    </div>
    <p v-if="!rows.length" class="vx-muted small">Nothing yet. Add a pack or a command that this one's commands and triggers call.</p>
    <VxTable v-else wrap headless :columns="COLUMNS" :rows="rows" row-key="id">
      <template #cell-name="{ row: r }">{{ r.name }}</template>
      <template #cell-what="{ row: r }">
        {{ r.kind }} by @{{ r.owner }}
        <VxChip v-if="!r.commands.length" tone="warn">no longer available</VxChip>
        <div v-else-if="r.kind === 'pack'" class="vx-mono small">{{ r.commands.join(', ') }}</div>
      </template>
      <template #cell-actions="{ row: r }">
        <VxButton
          size="sm"
          variant="ghost"
          :aria-label="`Remove ${r.name}`"
          :loading="busy.has(`rm:${r.id}`)"
          @click="act(`rm:${r.id}`, () => admin.unrequireInPack(pack.name, r), `${pack.name} no longer requires ${r.name}`)"
        >Remove</VxButton>
      </template>
    </VxTable>
    <form class="add-req" @submit.prevent="add">
      <VxField label="Kind">
        <template #default="{ id: field }"><VxSelect :id="field" v-model="form.kind" :options="KINDS" width="130px" /></template>
      </VxField>
      <VxField label="Name">
        <template #default="{ id: field }"><VxInput :id="field" v-model="form.name" mono :placeholder="form.kind === 'pack' ? 'clocks' : 'clockstart'" /></template>
      </VxField>
      <VxField label="Owner (optional)">
        <template #default="{ id: field }"><VxInput :id="field" v-model="form.owner" placeholder="Twitch name" /></template>
      </VxField>
      <VxButton type="submit" :loading="busy.has('add')" :disabled="!name">Require</VxButton>
    </form>
    <p class="vx-muted small">Without an owner it's your own, or the one published everywhere. Someone else's has to be shared, and they can change it at any time.</p>
  </div>
</template>

<style scoped>
.pack-requires { margin-top: 12px; }
.pack-requires h3 { margin: 0 0 6px; }
.add-req { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px 12px; margin: 10px 0 6px; }
.missing { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin-bottom: 8px; color: var(--vx-warn); }
.missing .call { display: inline-flex; align-items: center; gap: 6px; }
</style>
