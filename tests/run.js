// node tests/run.js
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { newPhone } from './phone.js'
import { addMonths, today } from '../js/dates.js'
import { ABOUT_YOU, FOR_MOOD, freshest, KEEP_GOING, promptsFor } from '../js/questions.js'
import { askAgain, changeMood, excerpt, keepGoing, merge, search, start, written } from '../js/journal.js'
import { face, MOODS } from '../js/faces.js'
import { days, erase, keep, load, onSaving, save } from '../js/store.js'
import { backupFile, changedSince, restore } from '../js/backup.js'

let failed = 0, passed = 0
const check = (what, ok) => { ok ? passed++ : failed++; if (!ok) console.log('FAIL ' + what) }
const at = (y, m, d, h, min = 0) => new Date(y, m - 1, d, h, min)
const answer = (day, i, a) => ({ ...day, asks: day.asks.map((x, n) => n === i ? { ...x, a } : x) })

// Dates
check('11 PM is today', today(at(2026, 12, 25, 23)) === '2026-12-25')
check('1 AM is still last night', today(at(2026, 12, 26, 1)) === '2026-12-25')
check('4 AM starts the new day', today(at(2026, 12, 26, 4)) === '2026-12-26')
check('1 AM on New Year is still last year', today(at(2027, 1, 1, 1)) === '2026-12-31')
check('the night the clocks change', today(at(2027, 3, 14, 3, 30)) === '2027-03-13' && today(at(2027, 3, 14, 12)) === '2027-03-14')
check('months cross the year', addMonths('2026-12', 1) === '2027-01' && addMonths('2027-01', -1) === '2026-12')

// Questions
check('every mood has a face and prompts', Object.keys(MOODS).every(m => FOR_MOOD[m]?.length >= 8 && face(m).startsWith('<svg')) && Object.keys(FOR_MOOD).length === Object.keys(MOODS).length)
const all = [...Object.values(FOR_MOOD).flat(), ...ABOUT_YOU, ...KEEP_GOING]
check('no question appears twice', new Set(all).size === all.length)
check('picks the first new one, then the oldest', freshest(['a', 'b'], ['a']) === 'b' && freshest(['a', 'b'], ['a', 'b', 'a']) === 'b')
const year = new Map()
for (let i = 0; i < 60; i++) { const date = `2027-0${1 + Math.floor(i / 28)}-${String(i % 28 + 1).padStart(2, '0')}`; year.set(date, start(year, date, i % 2 ? 'okay' : 'tired')) }
check('two moods, 52 days, no repeat', new Set([...year.values()].slice(0, 52).map(d => d.asks[0].q)).size === 52 && [...year.values()].every(d => d.asks[0].q))

// A day
const none = new Map(), day = start(none, '2026-12-25', 'happy')
check('a day starts with one prompt, about your mood', day.asks.length === 1 && FOR_MOOD.happy.includes(day.asks[0].q) && !written(day).length)
check('a new mood brings a new prompt', FOR_MOOD.angry.includes(changeMood(none, day, 'angry').asks[0].q))
check('a new mood keeps an answered one', changeMood(none, answer(day, 0, 'The kids'), 'angry').asks[0].q === day.asks[0].q)
let turning = day, skipped = [], seen = new Set()
for (let i = 0; i < promptsFor('happy').length; i++) { seen.add(turning.asks[0].q); skipped.push(turning.asks[0].q); turning = askAgain(none, turning, skipped) }
check('asking for something else goes through every prompt', seen.size === promptsFor('happy').length)
check('an answered prompt is never swapped', askAgain(none, answer(day, 0, 'Soup'), []).asks[0].a === 'Soup')
let deep = answer(day, 0, 'Soup')
const deepDays = new Map()
for (let i = 0; i < 12; i++) { deepDays.set(day.date, deep); deep = answer(keepGoing(deepDays, deep), i + 1, 'more') }
check('keeps going without repeating itself', new Set(deep.asks.map(a => a.q)).size === 13 && deep.asks[0].a === 'Soup')

// Finding
const some = new Map([['2026-12-25', { ...answer(day, 0, 'Café con Mamá, then a long run'), free: '' }], ['2026-11-25', { ...start(none, '2026-11-25', 'calm'), free: 'A quiet month' }], ['2026-12-18', { ...start(none, '2026-12-18', 'tired'), free: 'Week' }]])
check('finds words in any order, without accents', search(some, 'run mama').length === 1)
check('finds nothing that is not there', !search(some, 'zebra').length && !search(some, '  ').length)
check('unanswered questions are not found', !search(some, some.get('2026-12-18').asks[0].q).length)
check('shows the part that matched', excerpt({ ...day, free: 'x '.repeat(200) + 'needle here' }, 'needle').includes('needle'))

// Two copies
const mine = { ...answer(day, 0, 'Written here'), createdAt: 1, updatedAt: 5 }
check('the same entry: newest wins', merge(mine, { ...mine, free: 'later', updatedAt: 9 }).free === 'later' && merge(mine, { ...mine, free: 'old', updatedAt: 2 }) === mine)
const both = merge(mine, { ...answer(day, 0, 'Written there'), free: 'And this', createdAt: 3, updatedAt: 4 })
check('two entries for one day: keeps both', both.asks[0].a === 'Written here' && both.free.includes('Written there') && both.free.includes('And this'))
check('bringing the same one in twice adds nothing', merge(both, { ...answer(day, 0, 'Written there'), free: 'And this', createdAt: 3, updatedAt: 4 }).free === both.free)

// Saving
const phone = newPhone(), states = []
await load()
onSaving(s => states.push(s))
let typing = start(none, '2026-12-25', 'fired')
const text = 'Every single letter counts, ñ, 日本, 🥋 and <b>&amp;"'
const saves = text.split('').map((_, i) => save(typing = { ...typing, free: text.slice(0, i + 1) }))
await Promise.all(saves)
check('every letter is on the phone', phone.disk.get('2026-12-25').free === text)
check('fast typing takes few trips', phone.writes < 5)
check('it says when it is saved', states.at(-1) === 'saved')
phone.drop = true
await save({ ...typing, free: 'after a dropped connection' })
check('survives a dropped connection', phone.disk.get('2026-12-25').free === 'after a dropped connection')
phone.full = true
await save({ ...typing, free: 'no room' }).catch(() => {})
check('says so when the phone is full', states.at(-1) === 'failed' && days.get('2026-12-25').free === 'no room')
phone.full = false
await save(start(none, '2026-12-24', 'calm'))
check('the next save brings the failed one along', phone.disk.get('2026-12-25').free === 'no room' && phone.disk.has('2026-12-24'))

// Backing up, losing the phone, restoring
await save({ ...typing, free: text })
const file = backupFile(), before = structuredClone([...days.values()])
const next = newPhone()
await load()
check('a new phone starts empty', !days.size)
const { changed } = await restore(file)
check('every day comes back exactly', changed === 2 && JSON.stringify([...days.values()]) === JSON.stringify(before) && next.disk.size === 2)
check('restoring twice changes nothing', (await restore(file)).changed === 0)
await save({ ...days.get('2026-12-25'), free: 'newer words' })
await restore(file)
check('newer words stay', days.get('2026-12-25').free === 'newer words')
const [first] = days.values()
await erase(first.date)
check('erased from the phone', !next.disk.has(first.date))
await keep([first])
check('undo puts it back as it was', JSON.stringify(next.disk.get(first.date)) === JSON.stringify(first))
for (const junk of ['nonsense', '{}', '{"app":"daybook"}', '[]', 'null']) check('refuses ' + junk, await restore(new File([junk], 'x.json')).then(() => false, () => true))
await restore(new File([JSON.stringify({ app: 'daybook', days: [null, { date: 'x' }, { date: '2026-01-01', mood: 'constructor', asks: [] }, { date: '2026-01-02', mood: 'calm', asks: [null, { q: 1 }] }, { date: '2026-01-03', mood: 'calm', asks: [] }] })], 'x.json'))
check('damaged days are left out or made whole', !days.has('2026-01-01') && days.get('2026-01-02')?.asks[1].q === '' && !days.has('2026-01-03'))
check('counts what needs a backup', changedSince(0) === days.size && changedSince(Date.now() + 1) === 0)

// Every file the app needs is on the offline list
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8')
check('works offline', readdirSync(new URL('../js', import.meta.url)).every(f => sw.includes(`js/${f}`)) && [...sw.matchAll(/'([^' ]+\.(?:js|css|png|woff2|webmanifest))'/g)].every(([, f]) => existsSync(new URL('../' + f, import.meta.url))))

console.log(`${passed} passed, ${failed} failed`)
process.exitCode = failed ? 1 : 0
