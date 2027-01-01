// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'

const { session } = vi.hoisted(() => ({ session: { user: { id: '1' } as { id: string } | null } }))
vi.mock('../src/lib/session', () => ({ session }))
import { keepUnsaved, storeUnsaved } from '../src/lib/unsaved'

function page() {
  const form = reactive({ open: false, body: '' })
  const wrapper = mount(
    defineComponent({
      setup() {
        keepUnsaved('form', () => (form.open ? form : null), (kept) => Object.assign(form, kept))
        return () => h('div')
      },
    }),
  )
  return { form, leave: () => wrapper.unmount() }
}

describe('unsaved text', () => {
  beforeEach(() => {
    sessionStorage.clear()
    session.user = { id: '1' }
  })

  /** A form with text in it when the session ends; the user is already gone by then. */
  function signedOutWhileEditing(open = true) {
    const before = page()
    Object.assign(before.form, { open, body: 'echo {$item}' })
    session.user = null
    storeUnsaved()
    before.leave()
  }

  it('comes back once after signing in again', () => {
    signedOutWhileEditing()
    session.user = { id: '1' }
    const back = page()
    expect(back.form).toEqual({ open: true, body: 'echo {$item}' })
    back.leave()
    expect(page().form.open).toBe(false)
  })

  it("doesn't show one person's text to another", () => {
    signedOutWhileEditing()
    session.user = { id: '2' }
    expect(page().form.body).toBe('')
  })

  it('keeps nothing from a closed form', () => {
    signedOutWhileEditing(false)
    expect(sessionStorage.length).toBe(0)
  })
})
