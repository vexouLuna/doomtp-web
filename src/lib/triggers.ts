// How a trigger reads in a list: what sets it off, its timing conditions and its cooldowns. Shared by a channel's
// Triggers tab and the triggers on My packs.

type Timed = { match: Record<string, unknown>; schedule: Record<string, unknown> }

/** `90s`, `15m`, `2h`. */
export const every = (s: number) => (s % 3600 === 0 ? `${s / 3600}h` : s % 60 === 0 ? `${s / 60}m` : `${s}s`)

/** A listener's pattern, a cron's schedule, a timer's interval, or an event's conditions. */
export function matches(t: Timed) {
  if (typeof t.match.regex === 'string') return t.match.regex
  if (typeof t.schedule.cron === 'string') return t.schedule.cron
  if (typeof t.schedule.every_s === 'number') {
    // The bot only ever adds jitter: each wait is the interval plus a random part of it.
    const jitter = typeof t.schedule.jitter_s === 'number' && t.schedule.jitter_s
    return `every ${every(t.schedule.every_s)}${jitter ? `, plus up to ${every(jitter)}` : ''}`
  }
  const rest = { ...t.match, ...t.schedule }
  return Object.keys(rest).length ? JSON.stringify(rest) : ''
}

export const conditions = (t: Timed) =>
  [t.schedule.only_live && 'only live', t.schedule.min_chat_lines && `${t.schedule.min_chat_lines}+ lines`]
    .filter(Boolean)
    .join(' · ')

export const cooldowns = (t: { cooldown_s?: number; user_cooldown_s?: number }) =>
  [t.cooldown_s && `${every(t.cooldown_s)} cooldown`, t.user_cooldown_s && `${every(t.user_cooldown_s)} per chatter`].filter(Boolean).join(' · ')

/** Events that need something the channel granted the bot (ADR-0007). */
export const NEEDS: Record<string, string> = { follow: 'followers', redemption: 'redemptions', cheer: 'bits' }

export const UNIT_S = { s: 1, m: 60, h: 3600 }
export type Unit = keyof typeof UNIT_S

/** A schedule as a trigger form's timing fields. The interval reads in the largest unit that holds it whole, else in `smallest`. */
export function timingFields(schedule: Record<string, unknown>, fallbackS: number, smallest: 's' | 'm') {
  const everyS = typeof schedule.every_s === 'number' ? schedule.every_s : fallbackS
  const unit: Unit = everyS % 3600 === 0 ? 'h' : everyS % 60 === 0 ? 'm' : smallest
  return {
    every: everyS / UNIT_S[unit],
    unit,
    cron: typeof schedule.cron === 'string' ? schedule.cron : '',
    onlyLive: !!schedule.only_live,
    minLines: typeof schedule.min_chat_lines === 'number' ? schedule.min_chat_lines : 0,
    jitter: typeof schedule.jitter_s === 'number' ? schedule.jitter_s : 0,
  }
}

/** The schedule's conditions, left out when unset. */
export const timingBody = (f: { onlyLive: boolean; minLines: number }) => ({
  ...(f.onlyLive ? { only_live: true } : {}),
  ...(f.minLines ? { min_chat_lines: f.minLines } : {}),
})
