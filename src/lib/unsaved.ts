// What was typed in a form that is open when the session ends. Signing in again leaves the site, so each form hands
// its text over first, and takes it back when the same person returns to its page in this tab.
import { useToast } from '@vex/ui'
import { onMounted, onUnmounted } from 'vue'
import { session } from './session'

const open = new Map<string, () => unknown>()

/**
 * Keeps a form's text across a sign-in. `take` gives what to keep, or null while the form is closed; `restore` puts
 * it back and opens the form. Never for a form that holds a secret: the text waits in sessionStorage.
 */
export function keepUnsaved<T>(name: string, take: () => T | null, restore: (kept: T) => void) {
  // Whose text it is, read now: by the time the session has ended there is no user to ask.
  const key = `dtp:unsaved:${session.user?.id ?? 'admin'}:${name}`
  onMounted(() => {
    open.set(key, take)
    try {
      const kept = sessionStorage.getItem(key)
      if (!kept) return
      sessionStorage.removeItem(key)
      restore(JSON.parse(kept) as T)
      useToast().show('You were signed out before this was saved. Your text is back: save it again.', { kind: 'info', duration: 8000 })
    } catch {
      // no storage, or text from an older version of the form: start empty
    }
  })
  onUnmounted(() => open.delete(key))
}

/** Called when the session ends, before the page is left (main.ts). */
export function storeUnsaved() {
  for (const [key, take] of open) {
    const kept = take()
    if (!kept) continue
    try {
      sessionStorage.setItem(key, JSON.stringify(kept))
    } catch {
      // no storage: nothing can be kept
    }
  }
}
