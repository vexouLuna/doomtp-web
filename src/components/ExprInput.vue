<script setup lang="ts">
// A text box for an expression, in the bot's own editor: colours, completions and the bot's error as you type.
import { onMounted, useTemplateRef, watch } from 'vue'
import { loadEditor } from '@/lib/editor'

/** `context` is where the expression runs, which decides what its placeholders may name; `channel` adds that channel's commands. */
withDefaults(defineProps<{ id?: string; context?: 'body' | 'trigger' | 'listener' | 'callback'; channel?: string; placeholder?: string }>(), {
  context: 'body',
})
const model = defineModel<string>({ required: true })
const editor = useTemplateRef<HTMLElement & { value?: string }>('editor')
// Typing comes back through here too; the editor ignores a text it already has.
watch(model, (text) => {
  if (editor.value) editor.value.value = text
})
onMounted(loadEditor)
</script>

<template>
  <dtb-editor ref="editor" :context="context" :channel="channel || undefined" :hint="placeholder" @dtb-change="(e: CustomEvent<{ value: string }>) => (model = e.detail.value)">
    <!-- :value, not v-model, which fills it in only after the editor has read it. -->
    <textarea :id="id" :value="model" @input="model = ($event.target as HTMLTextAreaElement).value" rows="3" spellcheck="false" :placeholder="placeholder"></textarea>
  </dtb-editor>
</template>
