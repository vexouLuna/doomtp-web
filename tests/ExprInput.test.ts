// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ExprInput from '../src/components/ExprInput.vue'

const options = { global: { config: { compilerOptions: { isCustomElement: (tag: string) => tag === 'dtb-editor' } } } }
const show = () => mount(ExprInput, { ...options, props: { modelValue: 'echo a', context: 'listener' } })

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

  it('has its text ready when the editor script is already loaded', () => {
    // The real editor reads the textarea once, the moment it is put on the page.
    let seen: string | undefined
    customElements.define('dtb-editor', class extends HTMLElement {
      connectedCallback() {
        seen = this.querySelector('textarea')!.value
      }
    })
    mount(ExprInput, { ...options, props: { modelValue: 'echo second' }, attachTo: document.body })
    expect(seen).toBe('echo second')
  })
})
