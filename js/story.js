// What your days say when you put them side by side. All of it is counted or copied from your own entries, on the phone.
import { addDays, addMonths, period } from './dates.js'
import { newestFirst, written } from './journal.js'
import { feelings, felt, latest, lighter, LIGHTER, MOODS, moodsOf } from './moods.js'
import { tally, total } from './tea.js'
import { seated } from './sit.js'
import { toldOf } from './habits.js'

// Days the app doesn't joke about: a heavy mood, or words like these, whatever the mood. Too many is better than one too few.
const HEAVY = ['down', 'heartbroken']
const GRAVE = /(?<!\p{L})(died|dead|death|dying|funeral|buried|grief|griev\w+|mourn\w*|passed away|lost (him|her|them)|hospital|hospice|emergency|surgery|cancer|tumor|biopsy|diagnos\w+|miscarr\w+|stillb\w+|suicid\w+|overdos\w+|relaps\w+|abus\w+|assault\w*|rape\w*|divorc\w+|crash\w*|muri\p{L}+|falleci\p{L}+|muerte|entierro|c[aá]ncer)(?!\p{L})/iu
export const grave = text => GRAVE.test(text)
export const heavy = day => moodsOf(day).some(mood => HEAVY.includes(mood)) || grave(written(day).join('\n'))

const gap = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5)
const NUMBERS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

// Each mood with how many days it had, the most common first.
export const often = list => Object.keys(MOODS).map(mood => ({ mood, n: list.filter(d => moodsOf(d).includes(mood)).length })).filter(m => m.n).sort((a, b) => b.n - a.n)

// The closer words, the most common first.
const closers = day => feelings(day).map(part => part.closer).filter(Boolean)
export const closest = list => [...new Set(list.flatMap(closers))].map(word => ({ word, n: list.filter(d => closers(d).includes(word)).length })).sort((a, b) => b.n - a.n)

// The last day before this one with the same closer word, or else the same mood, and some words on it. And, for the
// heavier moods, how long until something lighter came.
export function lastTime(days, day) {
  const { mood, closer } = latest(day)
  const before = newestFirst(days).filter(d => d.date < day.date), told = before.filter(d => written(d).length)
  const near = closer && told.find(d => closers(d).includes(closer)), then = near || told.find(d => moodsOf(d).includes(mood))
  if (!then) return null
  const after = !LIGHTER.includes(mood) && before.filter(d => d.date > then.date && lighter(d)).at(-1), n = after && gap(then.date, after.date)
  return { then, name: near ? `were ${closer.toLowerCase()}` : `felt ${MOODS[mood].toLowerCase()}`, after: after ? `${n === 1 ? 'The next day' : `${NUMBERS[n] ? NUMBERS[n][0].toUpperCase() + NUMBERS[n].slice(1) : n} days later`} you were ${felt(after).toLowerCase()}.` : '' }
}

// On this day: what you wrote years, a month or a week ago, the longest ago first. Only lighter days, or ones
// you starred, come back by themselves. A hard one waits in Look back until you go and find it.
export function backThen(days, today) {
  const year = Number(today.slice(0, 4)), first = Number([...days.keys()].sort()[0]?.slice(0, 4))
  const years = Array.from({ length: Math.max(0, year - first) || 0 }, (_, i) => year - first - i)
  return [...years.map(n => [n === 1 ? 'A year ago today' : `${n} years ago today`, `${year - n}${today.slice(4)}`]),
    ['A month ago today', addMonths(today.slice(0, 7), -1) + today.slice(7)], ['A week ago today', addDays(today, -7)]]
    .map(([when, date]) => ({ when, day: days.get(date) })).find(({ day }) => day && (day.starred || lighter(day)) && (written(day).length || day.photos.length))
}

// Days you sat beside days you didn't, since the first time you sat. It waits for five of each, because less than that is only chance.
export const ENOUGH = 5
export function sitting(days) {
  const first = newestFirst(days).filter(d => d.sits.length).at(-1)
  const since = [...days.values()].filter(d => first && d.date >= first.date)
  const group = list => {
    return { days: list.length, lighter: list.filter(lighter).length, often: often(list) }
  }
  const sat = group(since.filter(d => d.sits.length)), not = group(since.filter(d => !d.sits.length))
  return { sat, not, ready: sat.days >= ENOUGH && not.days >= ENOUGH }
}

// Every week with something in it is a chapter, named for whoever visited most. Ties go to the latest visitor.
const VISITORS = {
  fired: 'the Nine-Tailed Fox', happy: 'the Laughing Lion', calm: 'the Crane', okay: 'the Mountain Toad', tired: 'the Sleeping Cat',
  stressed: 'the One-Eyed Umbrella', anxious: 'the Worried Raccoon', down: 'the Crow', heartbroken: 'the Broken Heart', angry: 'the Red Tiger',
  grateful: 'the Bowing Turtle', confused: 'the Tilted Owl',
}
export function chapters(days) {
  const weeks = new Map()
  for (const day of newestFirst(days).reverse()) {
    const week = period('week', day.date)
    if (!weeks.has(week.from)) weeks.set(week.from, { ...week, days: [] })
    weeks.get(week.from).days.push(day)
  }
  return [...weeks.values()].map(({ title, from, to, days: list }, i) => {
    const visits = list.flatMap(moodsOf).reverse(), count = mood => visits.filter(m => m === mood).length
    const mood = visits.reduce((a, b) => count(b) > count(a) ? b : a)
    return { from, to, days: list, number: i + 1, name: `The Week of ${VISITORS[mood]}`, dates: title, mood, count: [tally(total(list)), seated(list)].filter(Boolean).join(', '), told: toldOf(list) }
  })
}
