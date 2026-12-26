// The climber. Where he stands is worked out from your entries each time, so nothing extra is kept, and deleting a day moves him.
import { addDays } from './dates.js'

export const RULES = { entry: 10, streak: 10, meditation: 5, slide: 3 }

// Walks through every day since your first. An entry takes him up, each day in a row adds a step more (ten at most),
// meditating pushes him further, and every night he slides back a little.
export function climb(days, today) {
  let date = [...days.keys()].sort()[0], height = 0, streak = 0, change = 0
  if (!date) return null
  for (; date <= today; date = addDays(date, 1)) {
    const day = days.get(date), slide = Math.min(height, RULES.slide)
    streak = day ? streak + 1 : date === today ? streak : 0 // today isn't over, so it can't break a streak yet
    const up = day ? RULES.entry + Math.min(streak - 1, RULES.streak) + (day.sits.length ? RULES.meditation : 0) : 0
    height += up - slide
    change = up - slide
  }
  // The top moves away faster than he climbs, so he gets closer and closer and never arrives.
  return { height, streak, change, top: Math.round(385 + height * 1.28) }
}

// The painted trail, as points on a mountain 1000 wide and 1000 tall, from the gate to the top.
const TRAIL = [[150, 905], [330, 868], [560, 842], [700, 795], [610, 738], [430, 703], [350, 655], [470, 604], [620, 564], [664, 514], [560, 468], [470, 432], [486, 382], [562, 346], [590, 302], [546, 258], [524, 214], [540, 120]]
const LEGS = TRAIL.slice(1).map((to, i) => ({ from: TRAIL[i], to, length: Math.hypot(to[0] - TRAIL[i][0], to[1] - TRAIL[i][1]) }))
const LENGTH = LEGS.reduce((n, leg) => n + leg.length, 0)

// Where he is on the picture, which way he's walking, and how big the mountain has grown: all shares of 1.
export function stand({ height, top }) {
  let left = height / top * LENGTH
  const leg = LEGS.find(l => l.length >= left || (left -= l.length, false)), part = left / leg.length
  return { x: (leg.from[0] + (leg.to[0] - leg.from[0]) * part) / 1000, y: (leg.from[1] + (leg.to[1] - leg.from[1]) * part) / 1000, left: leg.to[0] < leg.from[0], size: .62 + .38 * height / (height + 400) }
}
