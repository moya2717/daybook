// What the app knows about your days: starting one, reading one, finding one, and bringing two copies together.
import { freshest, GRATITUDE, KEEP_GOING, nextPrompt, NIGHTLY, PRIORITIES, REGULARS, WEEKLY } from './questions.js'
import { answered } from './habits.js'
import { most, tally } from './tea.js'

// Every question you've been asked, oldest first, with the ones you just waved off at the end.
const asked = (days, skipped = []) => [...newestFirst(days).reverse().flatMap(day => day.asks.map(a => a.q)), ...skipped]

// Midday, saved as 'later', and the evening each have room for a mood and some words.
export const PARTS = ['later', 'evening']
const QUIET = { mood: '', closer: '', text: '' }

// Everything a day can hold besides its mood and words, before you've touched it.
export const UNTOUCHED = { closer: '', photos: [], drinks: {}, sits: [], sleep: null, habits: {}, worries: [], starred: false, later: QUIET, evening: QUIET }

// Gives a day from an older version what it's missing. Version 21 kept everything after the morning in 'later'. It came out
// on the evening of December 29, 2026, so what it kept up to then belongs to the evening.
export const whole = day => ({ ...UNTOUCHED, ...day, ...(day.later && !day.evening && day.date <= '2026-12-29' && { later: QUIET, evening: day.later }) })
export const start = (days, date, mood) => ({ date, mood, asks: [GRATITUDE, PRIORITIES, nextPrompt(mood, asked(days)), NIGHTLY].map(q => ({ q, a: '' })), free: '', ...UNTOUCHED })

// Where the day's own questions have got to, among the ones every day asks. Days from older versions have fewer of those, or none.
export const lately = day => day.asks.findLastIndex(a => !REGULARS.includes(a.q))
const onItsOwn = day => day.asks.filter(a => !REGULARS.includes(a.q)).length === 1
const swap = (day, q) => day.asks[lately(day)].a.trim() ? day : { ...day, asks: day.asks.map((a, i) => i === lately(day) ? { q, a: '' } : a) }

// Swaps the last question for another, unless you've already answered it.
export function askAgain(days, day, skipped) {
  const before = asked(days, skipped)
  return swap(day, onItsOwn(day) ? nextPrompt(day.mood, before) : freshest(KEEP_GOING, before))
}
// A new mood lets go of the old one's closer word, and of its question if you haven't answered.
export function changeMood(days, day, mood) {
  const now = { ...day, mood, closer: mood === day.mood ? day.closer : '' }
  const others = new Map([...days].filter(([date]) => date !== day.date))
  return onItsOwn(day) && mood !== day.mood ? swap(now, nextPrompt(mood, asked(others))) : now
}
// How you felt at midday or in the evening. The other moods and the day's question stay as they were.
export const changeLater = (day, part, mood) => ({ ...day, [part]: { ...day[part], mood, closer: mood === day[part].mood ? day[part].closer : '' } })
export const keepGoing = (days, day) => ({ ...day, asks: insert(day.asks, lately(day) + 1, { q: freshest(KEEP_GOING, asked(days)), a: '' }) })

// A box on the page is one of the day's questions, by its number, or 'free', or a later part of the day, by its name.
export const wordsIn = (day, box) => box === 'free' ? day.free : PARTS.includes(box) ? day[box].text : day.asks[box].a
export const answer = (day, box, text) => box === 'free' ? { ...day, free: text } : PARTS.includes(box) ? { ...day, [box]: { ...day[box], text } } : { ...day, asks: day.asks.map((ask, i) => i === Number(box) ? { ...ask, a: text } : ask) }

// For Undo: the day may have moved on, so an answer finds its own question again, or brings it along, and never lands on another's.
export function putBack(day, was, box) {
  if (!was.asks[box]) return answer(day, box, wordsIn(was, box))
  const lost = was.asks[box], at = day.asks.findIndex(ask => ask.q === lost.q)
  return at < 0 ? { ...day, asks: insert(day.asks, box, lost) } : answer(day, at, lost.a)
}
export const hangAgain = (day, photo, at) => ({ ...day, photos: insert(day.photos, at, photo) })
const insert = (list, at, one) => [...list.slice(0, at), one, ...list.slice(at)]

const loose = day => [day.free, ...PARTS.map(part => day[part].text)]
export const written = day => [...day.asks.map(a => a.a), ...loose(day)].filter(t => t.trim())
export const newestFirst = days => [...days.values()].sort((a, b) => b.date.localeCompare(a.date))

const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLowerCase()

// Finds every word you typed, in any order, with or without accents, in your words and the questions you answered.
// The ones every day asks would match them all, so only their answers count.
export function search(days, query) {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return words.length ? newestFirst(days).filter(day => {
    const text = plain([...day.asks.filter(a => a.a.trim()).flatMap(a => REGULARS.includes(a.q) ? a.a : [a.q, a.a]), ...loose(day)].join('\n'))
    return words.every(w => text.includes(w))
  }) : []
}

export const sentences = text => text.match(/[^\n]+?(?:[.!?…]+["”’)]*(?=\s|$)|$)/gm)?.map(s => s.trim()).filter(Boolean) || []
export const clip = (text, length) => text.length > length ? text.slice(0, length).replace(/\s+\S*$/, '') + '…' : text

// A day in one line, in your own words: the fullest sentence that fits. Plans only stand in for a day with nothing else.
export function gist(day, length = 75) {
  const told = written({ ...day, asks: day.asks.filter(a => ![PRIORITIES, NIGHTLY, WEEKLY].includes(a.q)) })
  const all = sentences((told.length ? told : written(day)).join('\n'))
  return all.filter(s => s.length <= length).sort((a, b) => b.length - a.length)[0] || clip(all[0] || '', length)
}

// The part of a day that matched a search, or how it begins.
export function excerpt(day, query, length = 140) {
  const parts = written(day), word = plain(query).split(/\s+/).find(Boolean)
  const text = ((word && parts.find(p => plain(p).includes(word))) || parts[0] || '').replace(/\s+/g, ' ').trim()
  const at = word ? Math.max(0, plain(text).indexOf(word) - 40) : 0
  return (at ? '…' : '') + text.slice(at, at + length) + (text.length > at + length ? '…' : '')
}

// Two copies of one day. The same entry on both sides: the one changed last wins. Two entries started
// separately (you wrote on a new phone before restoring): keep the words, pictures, sittings and worries of both, and the
// larger count of each drink, since a cup may be in both. Sleep and habits fill in only what the newer one left blank.
export function merge(mine, theirs) {
  if (!mine) return theirs
  const [last, first] = theirs.updatedAt > mine.updatedAt ? [theirs, mine] : [mine, theirs]
  if (mine.createdAt === theirs.createdAt) return last
  const has = written(last).join('\n'), missing = [...first.asks.filter(a => a.a.trim() && !has.includes(a.a.trim())).map(a => `${a.q}\n${a.a.trim()}`), first.free.trim()].filter(t => t && !has.includes(t))
  const photos = [...last.photos, ...first.photos.filter(p => !last.photos.some(l => l.id === p.id))]
  const sits = [...last.sits, ...first.sits.filter(s => !last.sits.some(l => l.at === s.at))].sort((a, b) => a.at - b.at)
  const drinks = most(last.drinks, first.drinks), habits = { ...first.habits, ...last.habits }, sleep = last.sleep ?? first.sleep
  const worries = [...last.worries, ...first.worries.filter(w => !last.worries.some(l => l.at === w.at))]
  const closer = last.closer || (first.mood === last.mood ? first.closer : ''), starred = last.starred || first.starred
  const parts = Object.fromEntries(PARTS.map(part => {
    const mine = last[part], added = first[part].text.trim()
    return [part, { ...(mine.mood ? mine : first[part]), text: added && !has.includes(added) ? [mine.text.trim(), added].filter(Boolean).join('\n\n') : mine.text }]
  }))
  const more = missing.length || photos.length > last.photos.length || sits.length > last.sits.length || worries.length > last.worries.length || tally(drinks) !== tally(last.drinks)
    || answered(habits) > answered(last.habits) || sleep !== last.sleep || closer !== last.closer || starred !== last.starred || PARTS.some(part => parts[part].mood !== last[part].mood || parts[part].text !== last[part].text)
  return more ? { ...last, photos, sits, worries, drinks, habits, sleep, closer, starred, ...parts, free: [last.free.trim(), ...missing].filter(Boolean).join('\n\n') } : last
}

export const starred = days => newestFirst(days).filter(day => day.starred).reverse()
export const between = (days, { from, to }) => newestFirst(days).filter(day => day.date >= from && day.date <= to).reverse()
