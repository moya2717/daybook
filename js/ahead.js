// Plans, and how they come back to you: last night's in the morning, and a week's on Sunday. Heavy days are left alone.
import { addDays, period } from './dates.js'
import { clip, sentences } from './journal.js'
import { NIGHTLY, PRIORITIES, WEEKLY } from './questions.js'
import { tender } from './reborn.js'
import { heavy } from './story.js'

const answer = (day, q) => day?.asks.find(a => a.q === q)?.a.trim() || ''
const planOf = week => week.map(day => answer(day, WEEKLY)).find(Boolean) || ''

// The nightly question asks two things in one box. What you'll do better starts at the first sentence that looks ahead,
// and when none does, it's all of it.
const AHEAD = /(?<!\p{L})(tomorrow|next time|i['’]?ll|i will|going to|mañana|la próxima)(?!\p{L})/iu
export function lookingAhead(text) {
  const all = sentences(text), from = all.findIndex(s => AHEAD.test(s))
  return all.slice(Math.max(0, from)).join(' ')
}

// What this morning opens with: last night's words, or else what you picked for the week.
export function carried(days, date) {
  if (heavy(days.get(date))) return null
  const night = days.get(addDays(date, -1)), better = night && !heavy(night) && lookingAhead(answer(night, NIGHTLY))
  if (better) return { when: 'Last night', text: clip(better, 140) }
  const { from, to } = period('week', addDays(date, -7)), week = [...days.values()].filter(day => day.date >= from && day.date <= to), plan = !tender(week) && planOf(week)
  return plan ? { when: 'For this week', text: clip(plan, 140) } : null
}

// A finished week, looked over: what you set out to do each day and what you said that night. It asks for one thing for
// the next week while that week is still going.
export function review(all, chapter, today) {
  const { from, to, days: week } = chapter
  if (to >= today || tender(week)) return null
  const told = week.filter(day => !heavy(day)).map(day => ({ date: day.date, set: answer(day, PRIORITIES).split(/\s*\n\s*/).filter(Boolean), night: answer(day, NIGHTLY) })).filter(day => day.set.length || day.night)
  const before = all.find(c => c.to === addDays(from, -1))
  return told.length ? { told, picked: before && !tender(before.days) ? planOf(before.days) : '', plan: planOf(week), asking: today <= addDays(to, 7) } : null
}

// The plan is kept with the week's last day you wrote, like any other answer.
export function planWeek(week, text) {
  const day = week.find(d => answer(d, WEEKLY)) || week.at(-1), others = day.asks.filter(a => a.q !== WEEKLY)
  return { ...day, asks: text.trim() ? [...others, { q: WEEKLY, a: text }] : others }
}
