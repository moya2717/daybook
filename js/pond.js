// The spirit garden: every animal you finish painting comes to live by the pond. Each has its own part of it, and the
// newest are out while the rest are asleep in the reeds.
import { ANIMALS } from './brush.js'

const AIR = [[250, 120], [560, 78], [52, 236], [420, 214], [730, 226], [96, 36], [300, 0]], WATER = [[450, 440], [190, 400], [660, 360]], BANK = [[640, 540], [24, 530]], SKY = [[672, 14], [40, 14]]
const HOME = { koi: WATER, snail: BANK, moth: AIR, lantern: AIR, hummingbird: AIR, dragon: SKY, phoenix: SKY }
const SIZE = { snail: 130, dragon: 228, phoenix: 228 }

export const spirits = days => days.flatMap(day => day.sits).filter(s => ANIMALS.includes(s.spirit)).sort((a, b) => b.at - a.at).map(s => s.spirit)

// Who's out, newest first, and where.
export function outside(all) {
  const taken = new Map()
  return all.flatMap(animal => {
    const home = HOME[animal], n = taken.get(home) || 0
    taken.set(home, n + 1)
    return home[n] ? [{ animal, x: home[n][0], y: home[n][1] }] : []
  })
}

const layer = (name, size) => `<g data-layer="${name}"><image href="art/night-${name}.webp" width="${size}" height="${size}"/></g>`
const spirit = ({ animal, x, y }) => {
  const size = SIZE[animal] || 176
  return `<g transform="translate(${x} ${y})">${layer(animal, size)}${animal === 'hummingbird' ? layer('wings', size) : ''}</g>`
}
export const pond = all => `<svg class="pond" viewBox="0 0 960 668" role="img" aria-label="A pond at night, with your spirits around it"><image href="art/pond.webp" width="960" height="668"/>${outside(all).map(spirit).join('')}</svg>`
