// A backup is one readable file with every day in it. You choose where it goes; the app never sends it anywhere.
import { days, keep } from './store.js'
import { merge } from './journal.js'
import { MOODS } from './faces.js'
import { calendarDay } from './dates.js'

const LAST = 'daybook-last-backup'
export const lastBackup = () => { try { return Number(localStorage.getItem(LAST)) || 0 } catch { return 0 } }
export const changedSince = time => [...days.values()].filter(day => day.updatedAt > time).length

export function backupFile() {
  const json = JSON.stringify({ app: 'daybook', version: 1, savedAt: new Date().toISOString(), days: [...days.values()] }, null, 1)
  return new File([json], `Daybook-backup-${calendarDay()}.json`, { type: 'application/json' })
}

// On iPhone the share sheet offers "Save to Files". False means you closed it.
export async function backUp() {
  const file = backupFile(), at = Date.now()
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }) } catch (e) { if (e.name === 'AbortError') return false; throw e }
  } else {
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name })
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  }
  try { localStorage.setItem(LAST, at) } catch {}
  return true
}

const text = v => typeof v === 'string' ? v : ''
const sound = d => /^\d{4}-\d\d-\d\d$/.test(d?.date) && Object.hasOwn(MOODS, d.mood) && Array.isArray(d.asks) && d.asks.length > 0
const tidy = d => ({ date: d.date, mood: d.mood, asks: d.asks.map(a => ({ q: text(a?.q), a: text(a?.a) })), free: text(d.free), createdAt: Number(d.createdAt) || 1, updatedAt: Number(d.updatedAt) || 1 })

// Adds what's missing and never puts older words over newer ones. Returns how many days changed.
export async function restore(file) {
  const data = JSON.parse(await file.text())
  if (data?.app !== 'daybook' || !Array.isArray(data.days)) throw new Error('Not a Daybook backup')
  const found = data.days.filter(sound).map(tidy)
  const changed = found.map(d => merge(days.get(d.date), d)).filter(d => d !== days.get(d.date))
  if (changed.length) await keep(changed)
  return { found: found.length, changed: changed.length }
}
