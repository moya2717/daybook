// What tends to go together across your days: sleep, habits and meditation beside your moods, your nights and your work.
// It says that two things keep company, never that one causes the other, and it stays quiet until there's enough to go on.
import { addDays } from './dates.js'
import { inHours, logged } from './habits.js'
import { newestFirst, written } from './journal.js'
import { LIGHTER } from './moods.js'

// A pattern needs this many days on each side, a gap you'd notice, and a gap that chance alone would show
// less than once in three hundred tries. It looks at many pairs, so anything looser would keep finding things that aren't there.
export const ENOUGH = 7
const RARE = 3, MOST = 3

// What a day can be split by. Each says yes, no, or nothing at all when you left it blank.
const habit = (name, did, kind) => ({ name, on: `you ${did}`, off: 'you didn’t', of: day => day.habits[kind] })
const HABIT_SIDES = {
  read: habit('Reading', 'read', 'read'), smoke: habit('Smoking', 'smoked', 'smoke'), junk: habit('Junk food', 'ate junk', 'junk'),
  stretch: habit('Stretching', 'stretched', 'stretch'), train: habit('Training', 'trained', 'train'), work: habit('Important work', 'did important work', 'work'),
  water: habit('Water', 'drank water', 'water'), clean: habit('Cleaning', 'cleaned', 'clean'), squats: habit('100 squats', 'did 100 squats', 'squats'),
  drink: habit('Drinking', 'drank', 'drink'),
}
const sidesOf = list => ({ ...HABIT_SIDES, sleep: longNights(list), sit: sittings(list) })

// Long nights are long for you: split at your own middle, not at a number from a book.
function longNights(list) {
  const nights = list.map(day => day.sleep).filter(n => n !== null).sort((a, b) => a - b), middle = nights[Math.floor(nights.length / 2)]
  const usual = middle > nights[0] ? middle : nights.find(n => n > nights[0])
  return { name: 'Sleep', full: [`After ${inHours(usual)} hours of sleep or more`, 'After less'], of: day => day.sleep === null ? undefined : day.sleep >= usual }
}

// Days without meditating count only from the first time you did.
function sittings(list) {
  const first = list.filter(day => day.sits.length).at(-1)?.date
  return { name: 'Meditating', on: 'you meditated', off: 'you didn’t', of: day => first && day.date >= first ? day.sits.length > 0 : undefined }
}

// What it's set beside: a number for each day, and how to say it for both groups.
const mean = list => list.reduce((n, v) => n + v, 0) / list.length
const times = list => `${list.filter(Boolean).length} of ${list.length} times`
const OUTCOMES = {
  mood: { name: 'your mood', gap: .2, of: day => Number(LIGHTER.includes(day.mood)), say: (on, off) => [`you were happy, grateful, calm, okay or fired up ${times(on)}`, times(off)] },
  work: { name: 'important work', gap: .2, of: day => day.habits.work === undefined ? undefined : Number(day.habits.work), say: (on, off) => [`you did important work ${times(on)}`, times(off)] },
  sleep: { name: 'your sleep', gap: .5, of: day => day.sleep ?? undefined, say: (on, off) => [`you slept about ${inHours(mean(on))} hours`, `about ${inHours(mean(off))}`] },
}

// Which to compare. The last two kinds look at the day after, where a day's sleep is the night in between.
const pair = (sides, outcome, when = 'On days', next = false) => sides.map(side => ({ side, outcome, when, next }))
const PAIRS = [
  ...pair(['sleep', 'sit', 'drink', 'smoke', 'junk', 'stretch', 'train', 'work', 'read', 'water', 'clean', 'squats'], 'mood'),
  ...pair(['sleep', 'sit', 'stretch', 'train'], 'work'),
  ...pair(['sit', 'drink', 'smoke', 'junk', 'stretch', 'train', 'read', 'squats'], 'sleep', 'On # nights after', true),
  ...pair(['drink'], 'mood', 'On days after', true),
]

export function patterns(days) {
  const list = newestFirst(days), sides = sidesOf(list)
  const ready = PAIRS.map(p => compare(days, list, { ...p, side: sides[p.side], outcome: OUTCOMES[p.outcome] })).filter(p => p.on.length >= ENOUGH && p.off.length >= ENOUGH)
  const found = ready.filter(standsOut).sort((a, b) => apart(b.on, b.off) - apart(a.on, a.off)).slice(0, MOST)
  const shown = new Set()
  return { found: found.map(p => ({ ...tell(p), example: example(p, shown) })), ready: ready.length > 0, started: list.some(logged) }
}

// Puts every day that has both answers on one side or the other.
function compare(days, list, { side, outcome, when, next }) {
  const both = list.map(day => ({ yes: side.of(day), day: next ? days.get(addDays(day.date, 1)) : day, from: day }))
    .filter(d => d.yes !== undefined && d.day && outcome.of(d.day) !== undefined).map(d => ({ ...d, value: outcome.of(d.day) }))
  const values = yes => both.filter(d => d.yes === yes).map(d => d.value)
  return { side, outcome, when, on: values(true), off: values(false), yeses: both.filter(d => d.yes) }
}

const standsOut = ({ outcome, on, off }) => Math.abs(mean(on) - mean(off)) >= outcome.gap && apart(on, off) >= RARE

// How far apart two groups are, next to how far apart shuffling the same days would usually put them.
function apart(on, off) {
  const all = [...on, ...off], middle = mean(all), spread = mean(all.map(v => (v - middle) ** 2))
  return spread ? Math.abs(mean(on) - mean(off)) / Math.sqrt(spread * all.length / (all.length - 1) * (1 / on.length + 1 / off.length)) : 0
}

function tell({ side, outcome, when, on, off }) {
  const [yes, no] = side.full || [`${when.replace('#', on.length)} ${side.on}`, `${when.replace('#', off.length)} ${side.off}`], [first, second] = outcome.say(on, off)
  return { name: `${side.name} and ${outcome.name}`, text: `${yes}, ${first}. ${no}, ${second}.` }
}

// The newest of your own days that shows it, and a different day for each pattern where there is one.
// For a night's sleep, that's the day before the night.
function example({ outcome, on, off, yeses }, shown) {
  const middle = mean([...on, ...off]), more = mean(on) > mean(off)
  const fits = yeses.filter(d => d.value > middle === more && d.value !== middle).map(d => outcome === OUTCOMES.sleep ? d.from : d.day).filter(day => written(day).length)
  const day = fits.find(day => !shown.has(day)) || fits[0]
  shown.add(day)
  return day
}
