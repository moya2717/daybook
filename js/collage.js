// The pictures you pick, on one sheet to print: a JPEG made on the phone, 8 by 10 inches at 300 dots to the inch.
import { openLarge } from './photos.js'

const LONG = 3000, SHORT = 2400, EDGE = 110, GAP = 26, FOOT = 170
export const MOST = 12

// Every way to break a list into rows, keeping its order.
const breaks = list => Array.from({ length: 2 ** (list.length - 1) }, (_, cuts) => list.reduce((rows, p, i) => {
  if (i && cuts >> (i - 1) & 1) rows.push([])
  rows.at(-1).push(p)
  return rows
}, [[]]))

// The way that fills the sheet with the least cut off the pictures, and with rows of about the same height.
export function arrange(photos, width, height, gap = GAP) {
  const shape = p => p.w / p.h, sum = list => list.reduce((a, b) => a + b)
  const tried = breaks(photos).map(rows => {
    const tall = rows.map(row => (width - gap * (row.length - 1)) / sum(row.map(shape))), stretch = (height - gap * (rows.length - 1)) / sum(tall)
    return { rows, tall, stretch, cost: Math.abs(Math.log(stretch)) + .2 * Math.log(Math.max(...tall) / Math.min(...tall)) }
  })
  const { rows, tall, stretch, cost } = tried.reduce((a, b) => b.cost < a.cost ? b : a)
  let y = 0
  const places = rows.flatMap((row, r) => {
    const h = tall[r] * stretch, top = y
    let x = 0
    y += h + gap
    return row.map(p => { const at = { id: p.id, x, y: top, w: shape(p) * tall[r], h }; x += at.w + gap; return at })
  })
  return { cost, places }
}

// Upright or lying down, whichever suits these pictures.
export function layOut(photos) {
  return [[SHORT, LONG], [LONG, SHORT]].map(([w, h]) => ({ w, h, ...arrange(photos, w - 2 * EDGE, h - 2 * EDGE - FOOT) })).reduce((a, b) => b.cost < a.cost ? b : a)
}

// Fills its place from the middle of the picture.
function hang(ctx, img, { x, y, w, h }) {
  const by = Math.max(w / img.naturalWidth, h / img.naturalHeight), cw = w / by, ch = h / by
  ctx.drawImage(img, (img.naturalWidth - cw) / 2, (img.naturalHeight - ch) / 2, cw, ch, EDGE + x, EDGE + y, w, h)
}

export async function makeCollage(photos, title) {
  const { w, h, places } = layOut(photos), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')
  canvas.width = w; canvas.height = h
  ctx.fillStyle = '#fbf7ed'; ctx.fillRect(0, 0, w, h)
  for (const place of places) hang(ctx, await openLarge(place.id), place)
  const font = '88px "Yuji Boku", serif', foot = h - EDGE - 6
  await document.fonts.load(font)
  ctx.font = font; ctx.fillStyle = '#211c18'; ctx.fillText(title, EDGE, foot)
  ctx.fillStyle = '#b8321f'; ctx.fillRect(w - EDGE - 100, foot - 88, 100, 100)
  ctx.fillStyle = '#f3ecdd'; ctx.textAlign = 'center'; ctx.font = font.replace('88', '72'); ctx.fillText('記', w - EDGE - 50, foot - 12)
  const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', .9))
  canvas.width = canvas.height = 0 // hands the memory back at once, which iPhones need
  if (!blob) throw new Error('No memory left for this collage')
  return new File([blob], `WarriorGarden ${title}.jpg`, { type: 'image/jpeg' })
}
