// Last night's sleep and a few habits. All of it is optional: a day you skip stays blank, which is not the same as a no, and nothing keeps score.
export const HABITS = {
  read: ['Read', 'read'], smoke: ['Smoked', 'smoked'], junk: ['Ate junk', 'ate junk'],
  stretch: ['Stretched', 'stretched'], train: ['Training', 'trained'], work: ['Important work', 'did important work'],
  water: ['Drank water', 'drank water'], clean: ['Cleaned', 'cleaned'], squats: ['100 squats', 'did 100 squats'],
  drink: ['Drank', 'drank'],
}
// Drank made room for Read. It's never asked again, but a day that already has an answer keeps it, and shows it.
export const asked = habits => Object.keys(HABITS).filter(kind => kind !== 'drink' || habits.drink !== undefined)
export const HOURS = [3, 4, 5, 6, 7, 8, 9, 10]

// The first tap on an hour picks it, the second adds the half, the third clears it.
export const tapHour = (sleep, hour) => sleep === hour ? hour + .5 : sleep === hour + .5 ? null : hour

// One tap is a yes, two a no, and three leaves it blank again. An old Drank only turns from one to the other, since blank would lose it for good.
export function tapHabit(habits, kind) {
  const { [kind]: now, ...rest } = habits
  return now === undefined ? { ...rest, [kind]: true } : now || kind === 'drink' ? { ...rest, [kind]: !now } : rest
}
export const blank = habits => asked(habits).filter(kind => habits[kind] === undefined)
export const noToTheRest = habits => ({ ...habits, ...Object.fromEntries(blank(habits).map(kind => [kind, false])) })
export const answered = habits => Object.keys(habits).length
export const logged = day => day.sleep !== null || answered(day.habits) > 0

const half = n => Math.round(n * 2) / 2
export const inHours = n => `${Math.floor(half(n)) || ''}${half(n) % 1 ? '½' : ''}`
export const slept = days => { const nights = days.filter(day => day.sleep !== null); return nights.length ? nights.reduce((n, day) => n + day.sleep, 0) / nights.length : null }
export const did = (days, kind) => days.filter(day => day.habits[kind]).length

// A stretch of days in one sentence, for the story.
export function toldOf(days) {
  const nights = slept(days), habits = Object.keys(HABITS).map(kind => [HABITS[kind][1], did(days, kind)]).filter(([, n]) => n)
  const parts = [nights && `slept about ${inHours(nights)} hours a night`, ...habits.map(([name, n], i) => `${name} on ${n}${i ? '' : n === 1 ? ' day' : ' days'}`)].filter(Boolean)
  return parts.length ? `You ${parts.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''
}
