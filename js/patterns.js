// What tends to go together across your days: sleep, habits and meditation beside your moods, your nights and your work.
// It says that two things keep company, never that one causes the other, and it stays quiet until there's enough to go on.
import { addDays } from './dates.js'
import { inHours, logged } from './habits.js'
import { newestFirst, written } from './journal.js'
import { LIGHTER } from './story.js'

// A pattern needs this many days on each side, a gap you'd notice, and a gap that chance alone would
// show less than once in three hundred tries. It looks at many pairs, so anything looser would keep finding things that aren't there.
export const ENOUGH = 7
const RARE = 3, MOST = 3

const mean = list => list.reduce((n, v) => n + v, 0) / list.length

// How far apart two groups are, next to how far apart shuffling the same days would usually put them.
export function apart(on, off) {
  const all = [...on, ...off], middle = mean(all), spread = mean(all.map(v => (v - middle) ** 2))
  return spread ? Math.abs(mean(on) - mean(off)) / Math.sqrt(spread * all.length / (all.length - 1) * (1 / on.length + 1 / off.length)) : 0
}

// Each side of a pattern says yes, no, or nothing at all when you left it blank.
const habit = (name, did, kind) => ({ name, on: `you ${did}`, off: 'you didn’t', of: day => day.habits[kind] })
function sides(days) {
  const nights = days.map(day => day.sleep).filter(n => n !== null).sort((a, b) => a - b), middle = nights[Math.floor(nights.length / 2)]
  const usual = middle > nights[0] ? middle : nights.find(n => n > nights[0])
  const firstSat = days.filter(day => day.sits.length).at(-1)?.date
  return {
    // Long nights are long for you: split at your own middle, not at a number from a book.
    sleep: { name: 'Sleep', full: [`After ${inHours(usual)} hours of sleep or more`, 'After less'], of: day => day.sleep === null ? undefined : day.sleep >= usual },
    sit: { name: 'Meditating', on: 'you meditated', off: 'you didn’t', of: day => firstSat && day.date >= firstSat ? day.sits.length > 0 : undefined },
    drink: habit('Drinking', 'drank', 'drink'), smoke: habit('Smoking', 'smoked', 'smoke'), junk: habit('Junk food', 'ate junk', 'junk'),
    stretch: habit('Stretching', 'stretched', 'stretch'), train: habit('Training', 'trained', 'train'), work: habit('Important work', 'did important work', 'work'),
  }
}

const times = (list, what) => `${what}${list.filter(Boolean).length} of ${list.length} times`
const OUTCOMES = {
  mood: { name: 'your mood', gap: .2, of: day => Number(LIGHTER.includes(day.mood)), say: (on, off) => [times(on, 'you were happy, calm, okay or fired up '), times(off, '')] },
  work: { name: 'important work', gap: .2, of: day => day.habits.work === undefined ? undefined : Number(day.habits.work), say: (on, off) => [times(on, 'you did important work '), times(off, '')] },
  sleep: { name: 'your sleep', gap: .5, of: day => day.sleep ?? undefined, say: (on, off) => [`you slept about ${inHours(mean(on))} hours`, `about ${inHours(mean(off))}`] },
}

// What to set side by side. "Next" looks at the day after, where a day's sleep is the night in between.
const PAIRS = [
  ...['sleep', 'sit', 'drink', 'smoke', 'junk', 'stretch', 'train', 'work'].map(side => [side, 'mood']),
  ...['sleep', 'sit', 'stretch', 'train'].map(side => [side, 'work']),
  ...['sit', 'drink', 'smoke', 'junk', 'stretch', 'train'].map(side => [side, 'sleep', 'On # nights after']),
  ['drink', 'mood', 'On days after'],
]

export function patterns(days) {
  const list = newestFirst(days), all = sides(list)
  const compared = PAIRS.map(([a, b, next]) => {
    const side = all[a], outcome = OUTCOMES[b], groups = { true: [], false: [] }
    for (const day of list) {
      const later = next ? days.get(addDays(day.date, 1)) : day, yes = side.of(day), value = later && outcome.of(later)
      if (yes !== undefined && value !== undefined) groups[yes].push({ day: b === 'mood' ? later : day, value })
    }
    const on = groups.true.map(g => g.value), off = groups.false.map(g => g.value)
    return { side, outcome, next, on, off, days: groups.true, ready: on.length >= ENOUGH && off.length >= ENOUGH }
  }).filter(p => p.ready)
  const found = compared.map(p => ({ ...p, gap: mean(p.on) - mean(p.off), apart: apart(p.on, p.off) }))
    .filter(p => p.apart >= RARE && Math.abs(p.gap) >= p.outcome.gap).sort((a, b) => b.apart - a.apart).slice(0, MOST).map(tell)
  const shown = new Set() // each pattern shows a different day, where there is one
  for (const p of found) { p.example = p.examples.find(day => !shown.has(day)) || p.examples[0]; shown.add(p.example) }
  return { found, ready: compared.length > 0, started: list.some(logged) }
}

// The pattern in words, and your own days that show it, the newest first.
function tell({ side, outcome, next = 'On days', on, off, days, gap }) {
  const when = (list, what) => `${next.replace('#', list.length)} ${what}`
  const [yes, no] = side.full || [when(on, side.on), when(off, side.off)], [first, second] = outcome.say(on, off), middle = mean([...on, ...off])
  return { name: `${side.name} and ${outcome.name}`, text: `${yes}, ${first}. ${no}, ${second}.`,
    examples: days.filter(({ day, value }) => written(day).length && (value - middle) * gap > 0).map(({ day }) => day) }
}
