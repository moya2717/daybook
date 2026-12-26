// Your days, one record each, kept on this phone in IndexedDB. All of them are loaded into memory at launch;
// every keystroke goes to memory at once and to the phone right behind it. Nothing here talks to a network.
export const days = new Map()

let db
const request = r => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })
const finished = tx => new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = tx.onabort = () => reject(tx.error) })

async function open() {
  const opening = indexedDB.open('daybook', 1)
  opening.onupgradeneeded = () => opening.result.createObjectStore('days', { keyPath: 'date' })
  db = await request(opening)
}

export async function load() {
  await open()
  days.clear()
  for (const day of await request(db.transaction('days').objectStore('days').getAll())) days.set(day.date, day)
  navigator.storage?.persist?.()
}

const listeners = []
export const onSaving = fn => listeners.push(fn) // hears 'saving', 'saved' or 'failed'
const tell = state => listeners.forEach(fn => fn(state))

const waiting = new Set()
let writing = null

// Typing is faster than a phone's storage, so dates queue up and each trip writes the newest words of all of them.
const flush = () => writing ||= (async () => {
  try {
    while (waiting.size) {
      const dates = [...waiting]
      waiting.clear()
      try { await write(dates) }
      catch {
        // iPhones sometimes drop the connection while the app is in the background. Open it again and try once more.
        try { await open(); await write(dates) }
        catch (e) { dates.forEach(d => waiting.add(d)); tell('failed'); throw e }
      }
    }
    tell('saved')
  } finally { writing = null }
})()

async function write(dates) {
  const tx = db.transaction('days', 'readwrite'), store = tx.objectStore('days')
  dates.forEach(date => days.has(date) ? store.put(days.get(date)) : store.delete(date))
  await finished(tx)
}

function queue(dates) {
  dates.forEach(date => waiting.add(date))
  tell('saving')
  return flush()
}

export function save(day) {
  const now = Date.now()
  days.set(day.date, { ...day, createdAt: day.createdAt || now, updatedAt: now })
  return queue([day.date])
}
// Puts days back exactly as they were, with their own dates: for restores and for undo.
export function keep(list) {
  list.forEach(day => days.set(day.date, day))
  return queue(list.map(day => day.date))
}
export function erase(date) { days.delete(date); return queue([date]) }
