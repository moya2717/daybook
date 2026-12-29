// Your days as a small book: a PDF made on the phone, half-letter pages, so it reads well on a screen and prints two
// pages to a sheet. Each page is painted on a canvas and stored as a picture, so it looks the same everywhere.
import { longDate, weekday } from './dates.js'
import { felt, moodsOf, painting } from './moods.js'
import { WEEKLY } from './questions.js'
import { openLarge } from './photos.js'
import { tally } from './tea.js'

const PAGE = { w: 396, h: 612 }, SCALE = 2.6 // points, 72 to the inch; about 190 dots per inch on paper
const EDGE = { x: 44, y: 50 }, WIDTH = PAGE.w - 2 * EDGE.x, FLOOR = PAGE.h - EDGE.y
const INK = '#211c18', SOFT = '#6b6155', RED = '#b8321f'
const BRUSH = '"Yuji Boku", serif', BODY = '11.5px ui-serif, "New York", Georgia, serif', LEADING = 17.5, ASK = `13px ${BRUSH}`

// Breaks text into lines that fit. A word longer than a line (a web address, say) is cut where it must be.
export function wrap(text, width, measure) {
  return String(text).split('\n').flatMap(paragraph => {
    const lines = []
    let line = ''
    paragraph.split(/\s+/).filter(Boolean).forEach(word => {
      if (measure(line ? line + ' ' + word : word) <= width) { line = line ? line + ' ' + word : word; return }
      if (line) lines.push(line)
      line = ''
      for (const c of word) { if (line && measure(line + c) > width) { lines.push(line); line = '' } line += c }
    })
    return [...lines, line]
  })
}

// Two pictures share a row at the same height, whatever their shapes. An odd one out gets a row of its own.
export function rows(photos, width, tallest = 250, gap = 6) {
  const pairs = []
  for (let i = photos.length % 2; i < photos.length; i += 2) pairs.push(photos.slice(i, i + 2))
  if (photos.length % 2) pairs.unshift([photos[0]])
  return pairs.map(row => {
    const shapes = row.map(p => p.w / p.h), h = Math.min(tallest, (width - gap * (row.length - 1)) / shapes.reduce((a, b) => a + b))
    let x = (width - shapes.reduce((a, b) => a + b) * h - gap * (row.length - 1)) / 2
    return { h, photos: row.map((p, i) => { const at = { id: p.id, x, w: shapes[i] * h, h }; x += at.w + gap; return at }) }
  })
}

// Lays the days out as pages, each a list of things to draw. Nothing here touches a canvas, so it can be tested.
// measure(text, font) is the width of a line.
export function layOut(days, title, measure) {
  const pages = [[{ kind: 'cover', title, note: `${days.length} ${days.length === 1 ? 'day' : 'days'}` }]]
  let page, y
  const turn = () => { page = []; pages.push(page); y = EDGE.y }
  const room = h => { if (y + h > FLOOR && page.length) turn() }
  const write = (text, font, color, leading) => wrap(text.trim(), WIDTH, t => measure(t, font)).forEach((line, i, lines) => {
    room(i === lines.length - 2 ? 2 * leading : leading); y += leading // the last line never lands on a page alone
    if (line) page.push({ kind: 'text', text: line, x: EDGE.x, y, font, color })
  })
  turn()
  days.forEach((day, i) => {
    // A day's name never sits alone at the foot of a page.
    if (i) { y += 26; room(150) }
    const moods = moodsOf(day), size = moods.length > 1 ? 58 : 74
    moods.forEach((mood, i) => page.push({ kind: 'art', src: painting(mood), x: PAGE.w - EDGE.x - size * (moods.length - i), y: y - 8, w: size, h: size }))
    page.push({ kind: 'text', text: weekday(day.date), x: EDGE.x, y: y + 24, font: `26px ${BRUSH}`, color: INK })
    const under = [...(moods.length > 1 ? [longDate(day.date), felt(day)] : [`${longDate(day.date)}  ·  ${felt(day)}`]), tally(day.drinks)].filter(Boolean)
    under.forEach((text, i) => page.push({ kind: 'text', text, x: EDGE.x, y: y + 42 + 15 * i, font: `10px ${BRUSH}`, color: SOFT }))
    y += 70 + 15 * Math.max(0, under.length - 2)
    rows(day.photos, WIDTH).forEach(row => { room(row.h + 8); row.photos.forEach(p => page.push({ kind: 'photo', ...p, x: EDGE.x + p.x, y })); y += row.h + 8 })
    day.asks.filter(a => a.a.trim() && a.q !== WEEKLY).forEach(a => { room(20 + 2 * LEADING); y += 4; write(a.q, ASK, RED, 17); write(a.a, BODY, INK, LEADING); y += 8 })
    if (day.free.trim()) { y += 4; write(day.free, BODY, INK, LEADING); y += 8 }
    for (const [name, { text }] of [['Midday', day.later], ['Evening', day.evening]]) if (text.trim()) { room(20 + 2 * LEADING); y += 4; write(name, ASK, RED, 17); write(text, BODY, INK, LEADING); y += 8 }
    day.sits.forEach(s => { room(20 + 2 * LEADING); y += 4; write(`Meditated for ${s.minutes} ${s.minutes === 1 ? 'minute' : 'minutes'}`, ASK, RED, 17); write(`“${s.quote}”`, BODY, INK, LEADING); write(s.by, `10px ${BRUSH}`, SOFT, 15); y += 8 })
  })
  return pages
}

const picture = async src => { const img = new Image(); img.src = src; await img.decode(); return img }

async function paint(ctx, items, number) {
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PAGE.w, PAGE.h)
  const put = (text, x, y, font, color, align = 'left') => { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(text, x, y, PAGE.w - EDGE.x) }
  for (const i of items) {
    if (i.kind === 'text') put(i.text, i.x, i.y, i.font, i.color)
    else if (i.kind === 'art') ctx.drawImage(await picture(i.src), i.x, i.y, i.w, i.h)
    else if (i.kind === 'photo') { const img = await openLarge(i.id).catch(() => null); if (img) ctx.drawImage(img, i.x, i.y, i.w, i.h) }
    else {
      ctx.drawImage(await picture('art/garden-today.webp'), -158, 250, 603, 362)
      put(i.title, PAGE.w / 2, 150, `${i.title.length > 16 ? 22 : 38}px ${BRUSH}`, INK, 'center')
      put(i.note, PAGE.w / 2, 178, `13px ${BRUSH}`, SOFT, 'center')
    }
  }
  if (number) put(String(number), PAGE.w / 2, PAGE.h - 24, `10px ${BRUSH}`, SOFT, 'center')
}

// The smallest PDF there is: a catalog, a list of pages, and one picture filling each page.
export async function makePDF(pictures, title) {
  const parts = [Uint8Array.from('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n', c => c.charCodeAt(0))], at = []
  let size = parts[0].length
  const add = part => { const p = typeof part === 'string' ? new TextEncoder().encode(part) : part; parts.push(p); size += p.size ?? p.length }
  const object = (n, dict, stream) => { at[n] = size; add(`${n} 0 obj\n${dict}\n`); if (stream) { add('stream\n'); add(stream); add('\nendstream\n') } add('endobj\n') }
  // Titles go in as UTF-16, so any language works.
  const hex = ('\ufeff' + title).split('').map(c => c.charCodeAt(0).toString(16).padStart(4, '0')).join('')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  object(2, `<< /Type /Pages /Count ${pictures.length} /Kids [${pictures.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}] >>`)
  object(3, `<< /Title <${hex}> >>`)
  pictures.forEach(({ blob, width, height }, i) => {
    const n = 4 + i * 3, show = `q ${PAGE.w} 0 0 ${PAGE.h} 0 0 cm /P Do Q`
    object(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.w} ${PAGE.h}] /Resources << /XObject << /P ${n + 1} 0 R >> >> /Contents ${n + 2} 0 R >>`)
    object(n + 1, `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${blob.size} >>`, blob)
    object(n + 2, `<< /Length ${show.length} >>`, show)
  })
  const start = size, count = 4 + pictures.length * 3
  add(`xref\n0 ${count}\n0000000000 65535 f \n${at.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${start}\n%%EOF\n`)
  return new Blob(parts, { type: 'application/pdf' })
}

export async function makeBooklet(days, title, onPage = () => {}) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')
  canvas.width = Math.round(PAGE.w * SCALE); canvas.height = Math.round(PAGE.h * SCALE)
  await document.fonts.load(`26px ${BRUSH}`)
  const pages = layOut(days, title, (text, font) => { ctx.font = font; return ctx.measureText(text).width }), pictures = []
  for (const [i, items] of pages.entries()) {
    onPage(i + 1, pages.length)
    await paint(ctx, items, i)
    const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', .85))
    if (!blob) throw new Error('No memory left for this page')
    pictures.push({ blob, width: canvas.width, height: canvas.height })
  }
  canvas.width = canvas.height = 0 // hands the memory back at once, which iPhones need
  return new File([await makePDF(pictures, `WarriorGarden, ${title}`)], `WarriorGarden ${title}.pdf`, { type: 'application/pdf' })
}
