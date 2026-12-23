// Small formatters the Manage pages share.

import { isoDateTime } from '@vex/ui/utils'

/** A whole number of 0 or more typed in a field (a number field's model is a number, others a string), else null. */
export function count(raw: string | number): number | null {
  const text = String(raw).trim()
  return /^\d+$/.test(text) ? Number(text) : null
}

/** A stored value as one line: strings as they are, anything else as JSON. */
export function shown(value: unknown): string {
  if (typeof value === 'string') return value
  return value === undefined ? '' : JSON.stringify(value)
}

/** What someone typed as a variable's value: JSON when it reads as JSON (`3`, `true`, `[1,2]`, `"x"`), else the text. */
export function typedValue(text: string): unknown {
  const t = text.trim()
  if (!t) return ''
  try {
    return JSON.parse(t)
  } catch {
    return text
  }
}

/** Seconds as the largest whole unit: 90 → "90s", 3600 → "1h", 86400 → "1d". */
export function span(seconds: number): string {
  for (const [unit, size] of [['d', 86400], ['h', 3600], ['m', 60]] as const) {
    if (seconds >= size && seconds % size === 0) return `${seconds / size}${unit}`
  }
  return `${seconds}s`
}

/** A running time in its two largest units: 45 → "45s", 7500 → "2h 5m", 280000 → "3d 5h". */
export function uptime(seconds: number): string {
  const parts: string[] = []
  let left = Math.max(0, Math.floor(seconds))
  for (const [unit, size] of [['d', 86400], ['h', 3600], ['m', 60], ['s', 1]] as const) {
    if (left >= size || (unit === 's' && !parts.length)) {
      parts.push(`${Math.floor(left / size)}${unit}`)
      left %= size
    }
    if (parts.length === 2) break
  }
  return parts.join(' ')
}

/** A Twitch login as typed: trimmed, without a leading `@`. */
export const loginOf = (typed: string) => typed.trim().replace(/^@/, '')

/** `@login`, or the user id when the login isn't known. */
export const atName = (login: string | null | undefined, id: string) => (login ? `@${login}` : id)

/** A time → a `datetime-local` input's value, in the viewer's own zone. */
export const localInput = (at: string | number): string => isoDateTime(new Date(at))

/** A time as "Oct 9, 2026, 3:41 PM", in the viewer's own zone. */
export const dateTime = (at: string | number) => new Date(at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

/** What a command, a pack or a role may be called. */
export const NAME = /^[a-z0-9_]{1,32}$/

/** A run's chip: cancelled, failed with a code, or fine. */
export const runOutcome = (r: { cancelled_reason?: string | null; code?: string | null }): { label: string; tone: 'ok' | 'bad' | 'warn' } =>
  r.cancelled_reason ? { label: r.cancelled_reason, tone: 'warn' } : r.code ? { label: r.code, tone: 'bad' } : { label: 'ok', tone: 'ok' }

/** `set` with `key` flipped in or out: a new set, so a ref holding it notices. */
export function toggled<T>(set: Set<T>, key: T): Set<T> {
  const next = new Set(set)
  if (!next.delete(key)) next.add(key)
  return next
}
