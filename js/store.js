// The preview keeps days in memory only, and starts with made-up ones. The real app's store.js keeps yours on the phone.
import { today } from './dates.js'
import { madeUpDays } from './days.js'
export const days = new Map()
const listeners = [], photos = new Map()
export const onSaving = fn => listeners.push(fn)
const saved = async () => listeners.forEach(fn => fn('saved'))
export function save(day) { const now = Date.now(); days.set(day.date, { ...day, createdAt: day.createdAt || now, updatedAt: now }); return saved() }
export function keep(list) { list.forEach(day => days.set(day.date, day)); return saved() }
export function erase(date) { days.delete(date); return saved() }
export const getPhoto = async id => photos.get(id)
export const putPhotos = async list => list.forEach(p => photos.set(p.id, p))
export async function load() { const row = Number(location.hash.slice(1)); if (row) { const { addDays } = await import('./dates.js'); for (let i = 0; i < row; i++) { const date = addDays(today(), -i); days.set(date, { date, mood: 'calm', asks: [{ q: 'Q', a: 'A line.' }], free: '', photos: [], drinks: {}, sits: [] }) } return } madeUpDays(today()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, { '#none': 0, '#few': 2 }[location.hash] ?? 999).forEach(day => days.set(day.date, day)) }
