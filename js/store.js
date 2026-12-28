// Your days and their pictures, kept on this phone in IndexedDB. The days are all loaded into memory at launch;
// every keystroke goes to memory at once and to the phone right behind it. Pictures stay on disk until they're shown.
// Nothing here talks to a network.
import { UNTOUCHED } from './journal.js'

export const days = new Map()

let db, opened = false
const request = r => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })
const finished = tx => new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = tx.onabort = () => reject(tx.error) })

// Version 1 had only the days. Moving up to 2 adds a place for pictures and touches nothing else.
async function open() {
  const opening = indexedDB.open('daybook', 2)
  opening.onupgradeneeded = e => {
    if (e.oldVersion < 1) opening.result.createObjectStore('days', { keyPath: 'date' })
    if (e.oldVersion < 2) opening.result.createObjectStore('photos', { keyPath: 'id' })
  }
  db = await request(opening)
  db.onversionchange = () => db.close()
}

export async function load() {
  await open()
  days.clear()
  for (const day of await request(db.transaction('days').objectStore('days').getAll())) days.set(day.date, { ...UNTOUCHED, ...day })
  opened = true
  await sweep().catch(() => {}) // tidying up can wait for the next launch, your days can't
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
      try { await twice(() => write(dates)) }
      catch (e) { dates.forEach(d => waiting.add(d)); tell('failed'); throw e }
    }
    tell('saved')
  } finally { writing = null }
})()

// iPhones sometimes drop the connection while the app is in the background. Open it again and try once more.
const twice = async work => { try { return await work() } catch { await open(); return work() } }

async function write(dates) {
  const tx = db.transaction('days', 'readwrite'), store = tx.objectStore('days')
  dates.forEach(date => days.has(date) ? store.put(days.get(date)) : store.delete(date))
  await finished(tx)
}

// Nothing is written until your days have been read, so an empty page can never be saved over a full one.
function queue(dates) {
  if (!opened) { tell('failed'); return Promise.reject(new Error('Your days aren’t open yet')) }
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

// A picture is { id, large, small }, two JPEGs. The day it belongs to holds its id and shape.
export const getPhoto = id => twice(() => request(db.transaction('photos').objectStore('photos').get(id)))
export const putPhotos = photos => twice(async () => {
  const tx = db.transaction('photos', 'readwrite')
  photos.forEach(photo => tx.objectStore('photos').put(photo))
  await finished(tx)
})

// A picture you remove, or whose day you erase, can still be undone. The next launch clears it for good.
async function sweep() {
  const wanted = new Set([...days.values()].flatMap(day => day.photos.map(p => p.id)))
  const tx = db.transaction('photos', 'readwrite'), store = tx.objectStore('photos')
  store.getAllKeys().onsuccess = e => e.target.result.filter(id => !wanted.has(id)).forEach(id => store.delete(id))
  await finished(tx)
}
