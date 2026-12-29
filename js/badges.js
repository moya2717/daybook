// Badges: a good habit earns them with a yes every day, a bad one with a no. All of it is worked out from your entries
// each time, so nothing extra is kept: filling in a day you missed mends a streak, and changing one can undo it.
import { addDays, monthsOn } from './dates.js'
import { HABITS } from './habits.js'

export const RINGS = {
  week: ['1 week', first => addDays(first, 7)], fortnight: ['2 weeks', first => addDays(first, 14)], month: ['1 month', first => monthsOn(first, 1)],
  season: ['3 months', first => monthsOn(first, 3)], half: ['6 months', first => monthsOn(first, 6)], year: ['1 year', first => monthsOn(first, 12)],
}
// Drank isn't here, because it's no longer asked, and a blank is not a no.
const GOOD = ['read', 'stretch', 'train', 'work', 'water', 'clean', 'squats'], BAD = { smoke: 'No smoking', junk: 'No junk food' }
export const isBad = kind => kind in BAD
export const nameOf = kind => BAD[kind] || HABITS[kind][0]
const ringsOf = kind => isBad(kind) ? Object.keys(RINGS) : ['week', 'month']

// Every stretch of days in a row with the right answer, oldest first.
function streaks(days, kind) {
  const all = []
  for (const date of [...days.values()].filter(day => day.habits[kind] === !isBad(kind)).map(day => day.date).sort()) {
    const now = all.at(-1)
    if (now && addDays(now.last, 1) === date) { now.last = date; now.length++ }
    else all.push({ first: date, last: date, length: 1 })
  }
  return all
}

const lastDay = (first, ring) => addDays(RINGS[ring][1](first), -1)
const between = (from, to) => (Date.parse(to) - Date.parse(from)) / 864e5

// What a habit has earned and on which day, how long you've kept it up, and how far the next badge is.
export function badges(days, kind, today) {
  const all = streaks(days, kind), now = all.at(-1)
  const earned = ringsOf(kind).map(ring => ({ kind, ring, on: all.map(s => lastDay(s.first, ring)).find((date, i) => date <= all[i].last) }))
  const waiting = days.get(today)?.habits[kind] === undefined // today isn't over, so a blank can't break a streak yet
  const going = now && (now.last >= today || waiting && now.last === addDays(today, -1)), next = earned.find(badge => !badge.on)?.ring
  return { earned, streak: going ? now.length : 0, next: going && next ? { ring: next, left: between(now.last, lastDay(now.first, next)) } : null }
}

export const allBadges = (days, today) => [...GOOD, ...Object.keys(BAD)].map(kind => ({ kind, ...badges(days, kind, today) }))

// What a change to your days has just earned.
export const justEarned = (before, after, today) => {
  const had = allBadges(before, today).flatMap(b => b.earned)
  return allBadges(after, today).flatMap(b => b.earned).filter((badge, i) => badge.on && !had[i].on)
}
