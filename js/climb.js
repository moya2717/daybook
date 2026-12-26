// The climber. Where he stands is worked out from your entries each time, so nothing extra is kept, and deleting a day moves him.
import { addDays } from './dates.js'

export const RULES = { entry: 10, streak: 10, meditation: 5, slide: 3, summit: 100, short: 5 }

// Every 10th day in a row counts triple, every other 5th double.
export const times = streak => !streak || streak % 5 ? 1 : streak % 10 ? 2 : 3
const step = (streak, sat) => (RULES.entry + Math.min(streak - 1, RULES.streak) + (sat ? RULES.meditation : 0)) * times(streak)

// What writing every day would still add, from here to the next hundredth day in a row.
function ahead(streak) {
  const end = Math.max(1, Math.ceil(streak / RULES.summit)) * RULES.summit
  let steps = 0
  while (streak < end) steps += step(++streak) - RULES.slide
  return steps
}

// Walks through every day since your first. An entry takes him up, days in a row and meditating push him further,
// and every night he slides back a little.
export function climb(days, today) {
  let date = [...days.keys()].sort()[0], height = 0, streak = 0, change = 0
  if (!date) return null
  for (; date <= today; date = addDays(date, 1)) {
    const day = days.get(date), slide = Math.min(height, RULES.slide)
    streak = day ? streak + 1 : date === today ? streak : 0 // today isn't over, so it can't break a streak yet
    change = (day ? step(streak, day.sits.length) : 0) - slide
    height += change
  }
  // The top is always a hundred days in a row away. On the hundredth he's a few steps short of it, and then the mountain grows.
  return { height, streak, change, top: height + ahead(streak) + RULES.short }
}

// The painted trail, as points on a mountain 1000 wide and 1000 tall, from the gate to the snow.
// The paint goes on to the top, so there's always a bit of trail left above him.
const TRAIL = [[150, 905], [330, 868], [560, 842], [700, 795], [610, 738], [430, 703], [350, 655], [470, 604], [620, 564], [664, 514], [560, 468], [470, 432], [486, 382], [562, 346], [590, 302], [546, 258]]
const LEGS = TRAIL.slice(1).map((to, i) => ({ from: TRAIL[i], to, length: Math.hypot(to[0] - TRAIL[i][0], to[1] - TRAIL[i][1]) }))
const LENGTH = LEGS.reduce((n, leg) => n + leg.length, 0)

// Where he is on the picture, which way he's walking, and how much of the page the mountain has grown to fill.
export function stand({ height, top }) {
  let left = (height / top) ** .6 * LENGTH // the first steps show the most
  const leg = LEGS.find(l => l.length >= left || (left -= l.length, false)), part = left / leg.length
  return { x: leg.from[0] + (leg.to[0] - leg.from[0]) * part, y: leg.from[1] + (leg.to[1] - leg.from[1]) * part, left: leg.to[0] < leg.from[0], size: .62 + .38 * height / (height + 1500) }
}
