import { describe, expect, it } from 'vitest'
import { conditions, cooldowns, every, matches, timingFields } from '../src/lib/triggers'

describe('how a trigger reads in a list', () => {
  it('says what sets it off', () => {
    expect(matches({ match: { regex: '^hi' }, schedule: {} })).toBe('^hi')
    expect(matches({ match: {}, schedule: { cron: '0 18 * * fri' } })).toBe('0 18 * * fri')
    expect(matches({ match: {}, schedule: { every_s: 1800 } })).toBe('every 30m')
    expect(matches({ match: {}, schedule: { every_s: 570, jitter_s: 60 } })).toBe('every 570s, plus up to 1m')
    expect(matches({ match: {}, schedule: {} })).toBe('')
  })
  it('names its conditions and cooldowns', () => {
    expect(conditions({ match: {}, schedule: { only_live: true, min_chat_lines: 5, jitter_s: 60 } })).toBe('only live · 5+ lines')
    expect(cooldowns({ cooldown_s: 30, user_cooldown_s: 7200 })).toBe('30s cooldown · 2h per chatter')
    expect(cooldowns({ cooldown_s: 0 })).toBe('')
    expect(every(90)).toBe('90s')
  })
  it('opens a timer in the form with its exact jitter', () => {
    expect(timingFields({ every_s: 570, jitter_s: 90 }, 900, 's')).toMatchObject({ every: 570, unit: 's', jitter: 90 })
    expect(timingFields({ every_s: 570 }, 900, 's').jitter).toBe(0)
  })
})
