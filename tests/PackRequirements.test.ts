// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const admin = vi.hoisted(() => ({ requireInPack: vi.fn(async () => ({})), unrequireInPack: vi.fn(async () => ({})) }))
vi.mock('@/lib/admin', () => ({ admin }))

import PackRequirements from '../src/components/manage/PackRequirements.vue'

const clocks = { kind: 'pack', name: 'clocks', owner: 'bot', commands: ['clock', 'clockstart'] }
const show = (over: object) =>
  mount(PackRequirements, {
    props: { pack: { name: 'game', requires: [], undeclared: [], ...over } as never, reload: async () => {} },
  })

describe('PackRequirements', () => {
  beforeEach(() => vi.clearAllMocks())

  it('adds a pack, with the owner only when one is given', async () => {
    const w = show({})
    const [name, owner] = w.findAll('input')
    await name.setValue(' Clocks ')
    await w.find('form').trigger('submit')
    await flushPromises()
    expect(admin.requireInPack).toHaveBeenLastCalledWith('game', 'pack', 'clocks', undefined)
    await name.setValue('dice')
    await owner.setValue('@alice')
    await w.find('form').trigger('submit')
    await flushPromises()
    expect(admin.requireInPack).toHaveBeenLastCalledWith('game', 'pack', 'dice', 'alice')
  })

  it('lists, marks what is gone, and removes', async () => {
    const w = show({ requires: [clocks, { kind: 'command', name: 'old', owner: 'alice', commands: [] }] })
    expect(w.text()).toContain('clock, clockstart')
    expect(w.text()).toContain('no longer available')
    await w.find('[aria-label="Remove clocks"]').trigger('click')
    expect(admin.unrequireInPack).toHaveBeenCalledWith('game', expect.objectContaining(clocks))
  })

  it('offers what its commands call and it does not have', async () => {
    const w = show({ undeclared: ['loose'] })
    await w.find('[aria-label="Require loose"]').trigger('click')
    expect(admin.requireInPack).toHaveBeenCalledWith('game', 'command', 'loose')
  })
})
