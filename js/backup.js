// A backup is one .zip with every day in it as readable text, and every picture. You choose where it goes; the app never sends it anywhere.
// WarriorGarden began as Daybook, and backups and the phone's storage still say so inside: that's how the old ones open.
import { days, getPhoto, keep, putPhotos } from './store.js'
import { merge, whole } from './journal.js'
import { MOODS } from './moods.js'
import { DRINKS } from './tea.js'
import { HABITS } from './habits.js'
import { ANIMALS } from './brush.js'
import { ENDINGS } from './jar.js'
import { calendarDay } from './dates.js'
import { share } from './share.js'
import { makeZip, readZip } from './zip.js'

const LAST = 'daybook-last-backup'
export const lastBackup = () => { try { return Number(localStorage.getItem(LAST)) || 0 } catch { return 0 } }
export const changedSince = time => [...days.values()].filter(day => day.updatedAt > time).length

export async function backupFile() {
  const json = JSON.stringify({ app: 'daybook', version: 2, savedAt: new Date().toISOString(), days: [...days.values()] }, null, 1)
  const files = [{ name: 'backup.json', blob: new Blob([json], { type: 'application/json' }) }]
  for (const { id } of [...days.values()].flatMap(day => day.photos)) {
    const photo = await getPhoto(id)
    if (photo) files.push({ name: `photos/${id}.jpg`, blob: photo.large }, { name: `photos/${id}-small.jpg`, blob: photo.small })
  }
  return new File([await makeZip(files)], `WarriorGarden-backup-${calendarDay()}.zip`, { type: 'application/zip' })
}

// Sharing right after a tap is all an iPhone allows, so the file is made first and handed over on the next tap.
export async function handOver(file, madeAt) {
  if (!await share(file)) return false
  try { localStorage.setItem(LAST, madeAt) } catch {}
  return true
}

const text = v => typeof v === 'string' ? v : ''
const isDate = v => /^\d{4}-\d\d-\d\d$/.test(v)
const sound = d => isDate(d?.date) && Object.hasOwn(MOODS, d.mood) && Array.isArray(d.asks) && d.asks.length > 0
const picture = p => /^[\w-]+$/.test(p?.id) && p.w > 0 && p.h > 0
const part = p => ({ mood: Object.hasOwn(MOODS, p?.mood) ? p.mood : '', closer: text(p?.closer), text: text(p?.text) })
const tidy = d => ({
  date: d.date, mood: d.mood, asks: d.asks.map(a => ({ q: text(a?.q), a: text(a?.a) })), free: text(d.free), closer: text(d.closer),
  photos: (Array.isArray(d.photos) ? d.photos : []).filter(picture).map(({ id, w, h }) => ({ id, w, h })),
  drinks: Object.fromEntries(Object.keys(DRINKS).filter(k => d.drinks?.[k] > 0).map(k => [k, Math.round(d.drinks[k])])),
  sits: (Array.isArray(d.sits) ? d.sits : []).filter(s => s?.minutes > 0 && s.at > 0).map(s => ({ at: Number(s.at), minutes: Math.round(s.minutes), quote: text(s.quote), by: text(s.by), ...(ANIMALS.includes(s.spirit) && { spirit: s.spirit }) })),
  sleep: d.sleep >= .5 && d.sleep <= 24 ? Math.round(d.sleep * 2) / 2 : null,
  habits: Object.fromEntries(Object.keys(HABITS).filter(k => typeof d.habits?.[k] === 'boolean').map(k => [k, d.habits[k]])),
  worries: (Array.isArray(d.worries) ? d.worries : []).filter(w => w?.at > 0 && text(w.text) && isDate(w.opens)).map(w => ({ at: Number(w.at), text: w.text, opens: w.opens, ended: Object.hasOwn(ENDINGS, w.ended) ? w.ended : '' })),
  starred: d.starred === true,
  later: part(d.later), evening: part(d.evening),
  createdAt: Number(d.createdAt) || 1, updatedAt: Number(d.updatedAt) || 1,
})

// The first backups were a single text file, before there were pictures. Both kinds can be read.
async function read(file) {
  if (await file.slice(0, 2).text() !== 'PK') return { data: JSON.parse(await file.text()), files: new Map() }
  const files = new Map((await readZip(file)).map(entry => [entry.path, entry]))
  return { data: JSON.parse(await (await files.get('backup.json').blob()).text()), files }
}

// Adds what's missing and never puts older words over newer ones. Returns how many days changed.
export async function restore(file) {
  const { data, files } = await read(file)
  if (data?.app !== 'daybook' || !Array.isArray(data.days)) throw new Error('Not a WarriorGarden backup')
  const found = data.days.filter(sound).map(whole).map(tidy)
  for (const day of found) {
    const here = []
    for (const photo of day.photos) {
      const large = files.get(`photos/${photo.id}.jpg`), small = files.get(`photos/${photo.id}-small.jpg`)
      if (large && small) await putPhotos([{ id: photo.id, large: await jpeg(large), small: await jpeg(small) }])
      if (large && small || await getPhoto(photo.id)) here.push(photo)
    }
    day.photos = here
  }
  const changed = found.map(d => merge(days.get(d.date), d)).filter(d => d !== days.get(d.date))
  if (changed.length) await keep(changed)
  return { found: found.length, changed: changed.length }
}
// A fresh copy, so the picture outlives the file it came from.
const jpeg = async entry => new Blob([await (await entry.blob()).arrayBuffer()], { type: 'image/jpeg' })
