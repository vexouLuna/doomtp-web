// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ExprInput from '../src/components/ExprInput.vue'

const show = () =>
  mount(ExprInput, {
    props: { modelValue: 'echo a', context: 'listener' },
    global: { config: { compilerOptions: { isCustomElement: (tag) => tag === 'dtb-editor' } } },
  })

describe('ExprInput', () => {
  it('is an ordinary text box without the editor script', async () => {
    const w = show()
    await w.find('textarea').setValue('echo b')
    expect(w.emitted('update:modelValue')).toEqual([['echo b']])
  })

  it('takes edits from the editor and hands it a text changed elsewhere', async () => {
    const w = show()
    const editor = w.find('dtb-editor')
    expect(editor.attributes('context')).toBe('listener')
    editor.element.dispatchEvent(new CustomEvent('dtb-change', { detail: { value: 'echo c' } }))
    expect(w.emitted('update:modelValue')).toEqual([['echo c']])
    await w.setProps({ modelValue: '' })
    expect((editor.element as HTMLElement & { value?: string }).value).toBe('')
  })
})
