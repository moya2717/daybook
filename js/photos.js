// Pictures: made smaller on the way in, and shown from the phone's own storage.
import { getPhoto } from './store.js'

const LARGE = 2048, SMALL = 360

async function open(blob) {
  const img = new Image(), url = URL.createObjectURL(blob)
  img.src = url
  try { await img.decode() } finally { URL.revokeObjectURL(url) }
  return img
}

async function shrink(img, longest) {
  const by = Math.min(1, longest / Math.max(img.naturalWidth, img.naturalHeight)), canvas = document.createElement('canvas')
  canvas.width = Math.round(img.naturalWidth * by); canvas.height = Math.round(img.naturalHeight * by)
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', .85)), size = { w: canvas.width, h: canvas.height }
  canvas.width = canvas.height = 0 // hands the memory back at once, which iPhones need
  if (!blob) throw new Error('No memory left for this picture')
  return { blob, ...size }
}

// Drawing a picture afresh also leaves behind where and when it was taken. Only the picture is kept.
export async function takeIn(file) {
  const img = await open(file), large = await shrink(img, LARGE), small = await shrink(img, SMALL)
  return { id: crypto.randomUUID(), large: large.blob, small: small.blob, w: large.w, h: large.h }
}

const sample = id => /^[a-z]+$/.test(id)
export async function openLarge(id) {
  if (!sample(id)) return open((await getPhoto(id)).large)
  const bytes = atob((await import('./samples.js')).default[id])
  return open(new Blob([Uint8Array.from(bytes, c => c.charCodeAt(0))], { type: 'image/jpeg' }))
}

const shown = new Map() // address by picture and size, until you move to another page
export function forget() { shown.forEach(url => URL.revokeObjectURL(url)); shown.clear() }
export function address(key, blob) {
  if (!shown.has(key)) shown.set(key, URL.createObjectURL(blob))
  return shown.get(key)
}

async function show(img) {
  if (sample(img.dataset.photo)) { img.src = `samples/${img.dataset.photo}${img.dataset.size === 'small' ? '-small' : ''}.jpg`; return }
  const { photo: id, size } = img.dataset, key = id + size, photo = shown.has(key) || await getPhoto(id).catch(() => null)
  if (photo) img.src = address(key, photo[size])
}

// Fills in every <img data-photo> on the page, each when it's nearly in sight, so a wall of them opens at once.
const near = globalThis.IntersectionObserver && new IntersectionObserver(seen => seen.filter(s => s.isIntersecting).forEach(({ target }) => { near.unobserve(target); show(target) }), { rootMargin: '600px' })
export const fill = root => root.querySelectorAll('img[data-photo]').forEach(img => near.observe(img))
