// The spirit garden: every animal you finish painting comes to live by the pond. Each month has a pond of its own, worked out
// from that month's sittings, so an old one is always there to go back to.
import { ANIMALS } from './brush.js'

// Where each kind lives, how big it can be there, and into how many places across that splits at the least.
const AIR = { x: 20, y: 6, wide: 920, high: 344, across: 4 }, WATER = { x: 130, y: 350, wide: 660, high: 210, across: 3 }, BANK = { x: 0, y: 530, wide: 960, high: 134, across: 5 }
const HOME = { koi: WATER, snail: BANK }, homeOf = animal => HOME[animal] || AIR
const SIZE = { snail: 130, dragon: 228, phoenix: 228 }, sizeOf = animal => SIZE[animal] || 176
const AWAKE = 12 // the newest move; the rest have settled in

export const spirits = days => days.flatMap(day => day.sits).filter(s => ANIMALS.includes(s.spirit)).sort((a, b) => a.at - b.at)

// How many came each month of a year, kind by kind. Months without any are left out.
export function yearOfSpirits(days, year) {
  const months = [...new Set(days.map(day => day.date.slice(0, 7)))].filter(month => month.startsWith(year)).sort()
  return months.map(month => {
    const came = spirits(days.filter(day => day.date.startsWith(month)))
    return { month, n: came.length, kinds: ANIMALS.map(animal => ({ animal, n: came.filter(s => s.spirit === animal).length })).filter(kind => kind.n) }
  }).filter(({ n }) => n)
}

// Gives everyone a place in their own part of the pond, from the edges in. The more there are, the smaller they get, so nobody is left out.
export function settle(all) {
  return [AIR, WATER, BANK].flatMap(home => {
    const here = all.filter(s => homeOf(s.spirit) === home), roomy = across => Math.min(home.wide / across, home.high / Math.ceil(here.length / across))
    let across = home.across
    for (let more = across; more <= here.length; more++) if (roomy(more) > roomy(across)) across = more
    const wide = home.wide / across, high = home.high / Math.ceil(here.length / across), room = Math.min(1, roomy(across) / Math.min(home.wide / home.across, home.high)) ** .8
    return here.map(({ spirit, at }, i) => {
      const size = sizeOf(spirit) * room, nth = i % across, column = nth % 2 ? across - 1 - (nth - 1) / 2 : nth / 2
      const place = (start, step, n, seed) => start + step * (n + .5) - size / 2 + Math.max(0, step - size) / 2 * wobble(at, seed)
      return { spirit, at, size, x: place(home.x, wide, column, 7), y: Math.max(0, place(home.y, high, Math.floor(i / across), 13)) }
    })
  })
}
// Off to one side or the other, by the same bit every time you look.
const wobble = (at, seed) => Math.sin(at % 1e6 * seed)

const layer = (name, size) => `<g data-layer="${name}"><image href="art/night-${name}.webp" width="${size}" height="${size}"/></g>`
export function pond(all) {
  const newest = all.slice(-AWAKE)
  const drawn = settle(all).map(({ spirit, at, size, x, y }) => `<g ${newest.some(s => s.at === at) ? '' : 'class="settled"'} transform="translate(${x.toFixed()} ${y.toFixed()})">${layer(spirit, size.toFixed())}${spirit === 'hummingbird' ? layer('wings', size.toFixed()) : ''}</g>`)
  return `<svg class="pond" viewBox="0 0 960 668" role="img" aria-label="A pond at night, with your spirits around it"><image href="art/pond.webp" width="960" height="668"/>${drawn.join('')}</svg>`
}
