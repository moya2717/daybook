// node tests/run.js
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { newPhone } from './phone.js'
import { addDays, addMonths, partOf, period, today } from '../js/dates.js'
import { ABOUT_YOU, FOR_MOOD, freshest, GRATITUDE, KEEP_GOING, NIGHTLY, PRIORITIES, promptsFor, WEEKLY } from '../js/questions.js'
import { answer, askAgain, between, changeLater, changeMood, excerpt, gist, hangAgain, keepGoing, lately, merge, putBack, search, starred, start, wordsIn, whole, written, UNTOUCHED } from '../js/journal.js'
import { aching, CLOSER, felt as feltAs, latest, lighter, LIGHTER, MOODS, moodsOf } from '../js/moods.js'
import { saying, tally, total } from '../js/tea.js'
import { LENGTHS, QUOTES, quoteFor, seated, wakeBell } from '../js/sit.js'
import { ANIMALS, awake, BY_LENGTH, nextAnimal, painting, unpainted } from '../js/brush.js'
import { carried, lookingAhead, planWeek, review } from '../js/ahead.js'
import { arrange, layOut as sheetFor } from '../js/collage.js'
import { pond, settle, spirits, yearOfSpirits } from '../js/pond.js'
import { climb, stand } from '../js/climb.js'
import { backThen, chapters, closest, heavy, lastTime, sitting } from '../js/story.js'
import { asked, blank, HABITS, inHours, logged, noToTheRest, tapHabit, tapHour } from '../js/habits.js'
import { due, end, ENDINGS, askedOn, reply, score, seal, sealAgain } from '../js/jar.js'
import { says, SPIRITS } from '../js/spirits.js'
import { reborn, tender } from '../js/reborn.js'
import { scripture, signs } from '../js/faith.js'
import { ENOUGH, patterns } from '../js/patterns.js'
import { allBadges, badges, isBad, justEarned, nameOf, RINGS } from '../js/badges.js'
import { layOut, makePDF, rows, wrap } from '../js/booklet.js'
import { days, erase, getPhoto, keep, load, onSaving, putPhotos, save } from '../js/store.js'
import { backupFile, changedSince, restore } from '../js/backup.js'
import { DAY, forgot, isRight, isSet, justHere, MINUTE, opensAt, resting, setPin, stepOut, turnOff } from '../js/pin.js'

let failed = 0, passed = 0
const check = (what, ok) => { ok ? passed++ : failed++; if (!ok) console.log('FAIL ' + what) }
const at = (y, m, d, h, min = 0) => new Date(y, m - 1, d, h, min)

// Dates
check('11 PM is today', today(at(2026, 12, 25, 23)) === '2026-12-25')
check('1 AM is still last night', today(at(2026, 12, 26, 1)) === '2026-12-25')
check('4 AM starts the new day', today(at(2026, 12, 26, 4)) === '2026-12-26')
check('1 AM on New Year is still last year', today(at(2027, 1, 1, 1)) === '2026-12-31')
check('the night the clocks change', today(at(2027, 3, 14, 3, 30)) === '2027-03-13' && today(at(2027, 3, 14, 12)) === '2027-03-14')
check('months cross the year', addMonths('2026-12', 1) === '2027-01' && addMonths('2027-01', -1) === '2026-12')

const week = period('week', '2026-12-30'), dec = period('month', '2026-12-05'), y = period('year', '2026-07-04')
check('a week runs Sunday to Saturday, over the new year too', week.from === '2026-12-27' && week.to === '2027-01-02' && week.title === 'December 27 to January 2, 2027')
check('a month and a year', dec.from === '2026-12-01' && dec.to === '2026-12-31' && dec.title === 'December 2026' && y.from === '2026-01-01' && y.to === '2026-12-31')

// Questions
check('every mood has paintings and prompts', Object.keys(MOODS).every(m => FOR_MOOD[m]?.length >= 8 && ['', '-small'].every(s => existsSync(new URL(`../art/${m}${s}.webp`, import.meta.url)))) && Object.keys(FOR_MOOD).length === Object.keys(MOODS).length)
const all = [...Object.values(FOR_MOOD).flat(), ...Object.values(ABOUT_YOU).flat(), ...KEEP_GOING]
check('no question appears twice', new Set(all).size === all.length)
check('picks the first new one, then the oldest', freshest(['a', 'b'], ['a']) === 'b' && freshest(['a', 'b'], ['a', 'b', 'a']) === 'b')
const year = new Map()
for (let i = 0; i < 60; i++) { const date = `2027-0${1 + Math.floor(i / 28)}-${String(i % 28 + 1).padStart(2, '0')}`; year.set(date, start(year, date, i % 2 ? 'okay' : 'tired')) }
check('two moods, 60 days, no repeat', new Set([...year.values()].map(d => d.asks[2].q)).size === 60)
const kindOf = q => Object.keys(ABOUT_YOU).find(k => ABOUT_YOU[k].includes(q)) || 'mood', all12 = Object.keys(MOODS), diary1 = new Map()
for (let i = 0; i < 400; i++) { const date = addDays('2027-01-01', i); diary1.set(date, start(diary1, date, all12[i * i % 12])) }
const opened = [...diary1.values()].map(d => ({ ...d, q: d.asks[2].q, kind: kindOf(d.asks[2].q) }))
check('two days in a row never ask for the same kind', opened.slice(0, 80).every((d, i) => !i || d.kind !== opened[i - 1].kind))
check('and the first weeks go through every kind', new Set(opened.slice(0, 30).map(d => d.kind)).size === Object.keys(ABOUT_YOU).length + 1)
check('a hard day is never asked anything silly', opened.every(d => LIGHTER.includes(d.mood) || !['playful', 'whatIf'].includes(d.kind)))
check('only one asks for a moment from today', all.filter(q => /moment|remember about/i.test(q)).length === 1)
const old1 = { ...start(new Map(), '2026-12-26', 'happy'), asks: [{ q: 'What’s one moment from today you’d like to keep?', a: 'The kettle' }] }
check('a day keeps a question the app no longer asks', changeMood(new Map([[old1.date, old1]]), old1, 'calm').asks[0].q === old1.asks[0].q && start(new Map([[old1.date, old1]]), '2026-12-27', 'happy').asks[2].q)

// A day
const none = new Map(), day = start(none, '2026-12-25', 'happy')
check('a day asks what you’re grateful for, your priorities, one thing about your mood, and what you missed', day.asks.length === 4 && [0, 1, 3].map(i => day.asks[i].q).join() === [GRATITUDE, PRIORITIES, NIGHTLY].join() && FOR_MOOD.happy.includes(day.asks[2].q) && !written(day).length)
check('a new mood brings a new prompt, and keeps what you wrote', FOR_MOOD.angry.includes(changeMood(none, day, 'angry').asks[2].q) && changeMood(none, answer(answer(day, 0, 'Soup'), 3, 'The bus'), 'angry').asks.map(a => a.a).join() === 'Soup,,,The bus')
check('a new mood keeps an answered one', changeMood(none, answer(day, 2, 'The kids'), 'angry').asks[2].q === day.asks[2].q)
let turning = answer(day, 0, 'Soup'), skipped = [], seen = new Set()
for (let i = 0; i < promptsFor('happy').length; i++) { seen.add(turning.asks[2].q); skipped.push(turning.asks[2].q); turning = askAgain(none, turning, skipped) }
check('asking for something else goes through every prompt', seen.size === promptsFor('happy').length && turning.asks.length === 4 && turning.asks[0].a === 'Soup')
check('an answered prompt is never swapped', askAgain(none, answer(day, 2, 'Soup'), []).asks[2].a === 'Soup')
let deep = answer(answer(day, 2, 'Soup'), 3, 'The bus')
const deepDays = new Map()
for (let i = 0; i < 12; i++) { deepDays.set(day.date, deep); deep = keepGoing(deepDays, deep); deep = answer(deep, lately(deep), 'more') }
check('keeps going without repeating itself', new Set(deep.asks.map(a => a.q)).size === 16 && deep.asks[2].a === 'Soup')
check('and what you missed stays last', deep.asks.at(-1).q === NIGHTLY && deep.asks.at(-1).a === 'The bus' && lately(deep) === 14)
const cleared = answer(answer(day, 2, 'Soup'), 'free', 'Rain'), empty = answer(answer(cleared, 2, ''), 'free', '')
check('Undo brings back one box and leaves the rest', wordsIn(putBack(answer(empty, 0, 'Tea'), cleared, 2), 2) === 'Soup' && putBack(answer(empty, 0, 'Tea'), cleared, 2).asks[0].a === 'Tea' && wordsIn(putBack(empty, cleared, 'free'), 'free') === 'Rain')
const wasNight = answer(answer(day, 2, 'Soup'), 3, 'The bus'), further = keepGoing(none, answer(wasNight, 3, ''))
check('Undo finds its question after others came in between', putBack(further, wasNight, 3).asks.map(a => a.a).join() === ',,Soup,,The bus')
const swapped = answer(askAgain(none, empty, [day.asks[2].q]), 2, 'New'), beside = putBack(swapped, cleared, '2')
check('and never writes over the one that took its place', beside.asks.length === 5 && beside.asks[2].a === 'Soup' && beside.asks[3].a === 'New')
check('Undo hangs a picture where it was, beside a newer one', hangAgain({ ...day, photos: ['a', 'c', 'new'] }, 'b', 1).photos.join() === 'a,b,c,new')
check('what comes after the day’s own question is swapped for more of the same', KEEP_GOING.includes(askAgain(none, keepGoing(none, answer(day, 2, 'Soup')), []).asks[3].q))
check('the afternoon starts at noon, the evening at 5, and it lasts until the day ends', [at(2026, 12, 25, 4), at(2026, 12, 25, 11, 59), at(2026, 12, 25, 12), at(2026, 12, 25, 16, 59), at(2026, 12, 25, 17), at(2026, 12, 26, 3, 59)].map(d => partOf(d)).join() === 'morning,morning,afternoon,afternoon,evening,evening')

// Days from versions that asked every day for less
const single = { ...day, asks: [day.asks[2]] }, pair = { ...day, asks: [day.asks[0], day.asks[2]] }
for (const [name, old] of [['one', single], ['two', pair]]) {
  const mine = old.asks.length - 1
  check(`a day with ${name} isn’t given the new ones`, [changeMood(none, old, 'angry'), askAgain(none, old, [])].every(d => d.asks.length === old.asks.length && !d.asks.some(a => [PRIORITIES, NIGHTLY].includes(a.q))))
  check(`a day with ${name} still swaps, keeps and goes on as it did`, FOR_MOOD.angry.includes(changeMood(none, old, 'angry').asks[mine].q) && changeMood(none, answer(old, mine, 'Soup'), 'angry').asks[mine].a === 'Soup' && KEEP_GOING.includes(keepGoing(none, answer(old, mine, 'Soup')).asks[mine + 1].q))
}

// Closer words
const near = { ...answer(day, 0, 'Soup'), closer: 'Grateful' }
const closerWords = Object.values(CLOSER).flat()
check('nine moods to pick from, each with closer words in even rows, and none in two places', Object.keys(CLOSER).map(m => MOODS[m]).join() === 'Happy,Sad,Fired up,Anxious,Calm,Okay,Tired,Angry,Grateful' && Object.values(CLOSER).every(list => list.length >= 6 && list.length % 2 === 0) && new Set(closerWords).size === closerWords.length && !Object.keys(CLOSER).some(m => closerWords.includes(MOODS[m])))
const sore = (mood, closer) => ({ ...start(none, '2026-12-25', mood), closer })
check('a mood you can no longer pick still reads as it did', feltAs(sore('stressed', 'Swamped')) === 'Swamped' && feltAs(sore('heartbroken', '')) === 'Heartbroken' && feltAs(sore('confused', '')) === 'Confused')
check('Down is Sad now, and so are the days you picked it', feltAs(sore('down', '')) === 'Sad' && feltAs(sore('down', 'Sad')) === 'Sad')
check('grief is as heavy under Sad as it was on its own', heavy(sore('down', 'Grieving')) && ['Grieving', 'Heartbroken', 'Hurt', 'Rejected', 'Missing someone'].every(w => CLOSER.down.includes(w) && aching(sore('down', w))) && !aching(sore('down', 'Lonely')) && aching(sore('heartbroken', '')))
check('the same mood keeps its word and prompt, a new one lets the word go', changeMood(none, near, 'happy').closer === 'Grateful' && changeMood(none, day, 'happy').asks[2].q === day.asks[2].q && changeMood(none, near, 'down').closer === '')

check('every mood has a visitor for its week, and an old Grateful under Happy still reads', Object.keys(MOODS).every(m => /^The Week of the \w/.test(chapters(new Map([['2026-12-25', start(none, '2026-12-25', m)]]))[0].name)) && feltAs(near) === 'Grateful')

// Plans, and how they come back
check('it carries what comes after “tomorrow”, or all of it', lookingAhead('The lightbulbs. Tomorrow the list comes with me. And a pen.') === 'Tomorrow the list comes with me. And a pen.' && lookingAhead('I’ll pack a lunch.\nThe gym.') === 'I’ll pack a lunch. The gym.' && lookingAhead('The gym, again.') === 'The gym, again.' && lookingAhead('') === '' && lookingAhead('Falté. Mañana voy.') === 'Mañana voy.')
const nightOf = (date, mood, missed, set = '', plan = '') => { const d = answer(answer(start(none, date, mood), 3, missed), 1, set); return plan ? planWeek([d], plan) : d }
const mornings = (...list) => new Map(list.map(d => [d.date, d]))
const monday = nightOf('2026-12-28', 'okay', ''), sundayNight = nightOf('2026-12-27', 'calm', 'The gym. Tomorrow I go early.')
check('last night’s words open the morning', carried(mornings(sundayNight, monday), monday.date).text === 'Tomorrow I go early.' && carried(mornings(sundayNight, monday), monday.date).when === 'Last night')
check('nothing written, nothing carried', !carried(mornings(monday), monday.date) && !carried(mornings({ ...sundayNight, date: '2026-12-26' }, monday), monday.date))
check('heavy days carry nothing, and are handed nothing', !carried(mornings({ ...sundayNight, mood: 'down' }, monday), monday.date) && !carried(mornings(sundayNight, { ...monday, mood: 'heartbroken' }), monday.date) && !carried(mornings(answer(sundayNight, 0, 'We buried him today'), monday), monday.date))
const saturday = nightOf('2026-12-26', 'happy', 'The door.', 'Fix the door\n\n Call home ', 'Sleep more'), earlier = nightOf('2026-12-16', 'okay', '', 'Walk', 'Cook twice')
check('without last night, it’s the week’s one thing', carried(mornings(saturday, monday), monday.date).text === 'Sleep more' && carried(mornings(saturday, monday), monday.date).when === 'For this week')
const weeks = chapters(mornings(earlier, saturday, sundayNight)), looked = review(weeks, weeks[1], '2026-12-27')
check('a finished week is looked over', JSON.stringify(looked) === JSON.stringify({ told: [{ date: '2026-12-26', set: ['Fix the door', 'Call home'], night: 'The door.' }], picked: 'Cook twice', plan: 'Sleep more', asking: true }))
check('it stops asking when the next week ends, and never looks at a week still going', !review(weeks, weeks[1], '2027-01-03').asking && review(weeks, weeks[1], '2027-01-02').asking && !review(weeks, weeks[2], '2026-12-28'))
check('a hard week isn’t reviewed, nor one with nothing planned', (hard => !review(hard, hard[0], '2026-12-28'))(chapters(mornings({ ...saturday, mood: 'heartbroken' }))) && (old => !review(old, old[0], '2026-12-28'))(chapters(mornings(answer(start(none, '2026-12-22', 'happy'), 0, 'Soup')))))
const planned = planWeek([sundayNight, monday], 'Rest'), replanned = planWeek([sundayNight, planned], 'Rest more')
check('the plan lives with the week’s last day, once, and can be cleared', planned.date === monday.date && planned.asks.at(-1).q === WEEKLY && replanned.asks.filter(a => a.q === WEEKLY).length === 1 && replanned.asks.at(-1).a === 'Rest more' && planWeek([replanned], ' ').asks.length === 4 && lately(planned) === 2)
check('and stays out of the day’s line', gist(answer(planned, 0, 'Soup')) === 'Soup')

// The collage
const shapes = [[4, 3], [3, 4], [1, 1], [16, 9], [3, 4], [4, 3], [2, 3], [1, 1], [4, 3], [3, 2], [9, 16], [4, 3]].map(([w, h], i) => ({ id: i, w: w * 100, h: h * 100 }))
const sheets = shapes.slice(1).map((_, i) => ({ n: i + 2, ...arrange(shapes.slice(0, i + 2), 2180, 2610, 26) }))
check('a collage hangs every picture once, inside the sheet, filling it', sheets.every(({ n, places }) => places.length === n && new Set(places.map(p => p.id)).size === n && places.every(p => p.x >= 0 && p.y >= 0 && p.x + p.w < 2180.5 && p.y + p.h < 2610.5) && Math.max(...places.map(p => p.y + p.h)) > 2609.5))
check('none on top of another', sheets.every(({ places }) => places.every((a, i) => places.slice(i + 1).every(b => a.x + a.w <= b.x + .5 || b.x + b.w <= a.x + .5 || a.y + a.h <= b.y + .5 || b.y + b.h <= a.y + .5))))
check('wide pictures get a sheet lying down', sheetFor([shapes[3]]).w > sheetFor([shapes[3]]).h && sheetFor([shapes[1]]).h > sheetFor([shapes[1]]).w)

// The spirit garden
const sitter = (...list) => [{ sits: list.map((spirit, i) => ({ at: i + 1, spirit })) }]
check('only finished animals move in, the newest last', spirits(sitter('koi', undefined, 'moth')).map(s => s.spirit).join() === 'koi,moth' && !spirits(sitter(undefined)).length)
const crowd = (n, kinds = ANIMALS) => Array.from({ length: n }, (_, i) => ({ at: 1.7e12 + i * 4e7, spirit: kinds[i * i % kinds.length] }))
const inside = p => p.x > -24 && p.x + p.size < 984 && p.y >= 0 && p.y + p.size < 692
check('everyone fits, morning and evening, all month', [1, 2, 7, 12, 31, 62].every(n => [ANIMALS, ['hummingbird'], ['koi'], ['snail'], ['dragon', 'phoenix']].every(kinds => { const all = settle(crowd(n, kinds)); return all.length === n && all.every(inside) && new Set(all.map(p => `${p.x} ${p.y}`)).size === n })))
check('a crowd is smaller, and a few have room', settle(crowd(3)).every(p => p.size >= 130) && settle(crowd(62, ['moth']))[0].size < 100)
check('nobody sits on top of anyone', [5, 20, 62].every(n => { const all = settle(crowd(n)); return all.every((p, i) => all.every((q, j) => j <= i || Math.hypot(p.x + p.size / 2 - q.x - q.size / 2, p.y + p.size / 2 - q.y - q.size / 2) > Math.min(p.size, q.size) * .45)) }))
check('only the newest twelve move', pond(crowd(62)).match(/settled/g).length === 50 && !pond(crowd(12)).includes('settled'))
const satOn = (date, ...kinds) => ({ date, sits: kinds.map((spirit, i) => ({ at: Date.parse(date) + i, spirit })) })
check('a year of spirits, month by month', JSON.stringify(yearOfSpirits([satOn('2027-02-01', 'koi', 'dragon'), satOn('2026-12-31', 'moth'), satOn('2027-01-31', 'koi', undefined), satOn('2027-02-28', 'koi'), satOn('2027-03-01')], '2027')) === JSON.stringify([{ month: '2027-01', n: 1, kinds: [{ animal: 'koi', n: 1 }] }, { month: '2027-02', n: 3, kinds: [{ animal: 'koi', n: 2 }, { animal: 'dragon', n: 1 }] }]))

// Finding
const some = new Map([['2026-12-25', { ...answer(day, 0, 'Café con Mamá, then a long run'), free: '' }], ['2026-11-25', { ...start(none, '2026-11-25', 'calm'), free: 'A quiet month' }], ['2026-12-18', { ...start(none, '2026-12-18', 'tired'), free: 'Week' }]])
check('finds words in any order, without accents', search(some, 'run mama').length === 1)
check('finds nothing that is not there', !search(some, 'zebra').length && !search(some, '  ').length)
check('unanswered questions are not found', !search(some, some.get('2026-12-18').asks[2].q).length)
check('nor do the others it asks every day', [0, 1, 3].every(i => !search(new Map([[day.date, answer(day, i, 'Soup')]]), 'today').length))
check('the question every day opens with doesn’t match them all', !search(new Map([[day.date, answer(day, 0, 'Soup')]]), 'grateful').length && search(new Map([[day.date, answer(day, 0, 'Soup')]]), 'soup').length === 1)
check('shows the part that matched', excerpt({ ...day, free: 'x '.repeat(200) + 'needle here' }, 'needle').includes('needle'))

// Two copies
const mine = { ...answer(day, 0, 'Written here'), createdAt: 1, updatedAt: 5 }
check('the same entry: newest wins', merge(mine, { ...mine, free: 'later', updatedAt: 9 }).free === 'later' && merge(mine, { ...mine, free: 'old', updatedAt: 2 }) === mine)
const both = merge(mine, { ...answer(day, 0, 'Written there'), free: 'And this', createdAt: 3, updatedAt: 4 })
check('two entries for one day: keeps both', both.asks[0].a === 'Written here' && both.free.includes('Written there') && both.free.includes('And this'))
check('bringing the same one in twice adds nothing', merge(both, { ...answer(day, 0, 'Written there'), free: 'And this', createdAt: 3, updatedAt: 4 }).free === both.free)

check('two entries for one day: the larger count of each drink', tally(merge({ ...mine, drinks: { coffee: 2 } }, { ...both, createdAt: 3, drinks: { coffee: 1, energy: 1 } }).drinks) === '2 coffees, 1 energy drink')

// Later the same day
const later = (d, mood, closer = '', text = '') => ({ ...d, later: { mood, closer, text } }), calmDay = start(none, '2026-12-25', 'calm')
const turned = later({ ...calmDay, closer: 'Rested' }, 'down', 'Drained', 'The bus never came')
check('a day has one mood until you add another', moodsOf(calmDay).join() === 'calm' && moodsOf(turned).join() === 'calm,down' && moodsOf(later(calmDay, 'calm')).join() === 'calm')
check('the latest mood is the one you’re in', latest(calmDay).mood === 'calm' && latest(turned).mood === 'down' && latest(turned).closer === 'Drained')
check('both feelings in words', feltAs(calmDay) === 'Calm' && feltAs(turned) === 'Rested then drained' && feltAs(later(calmDay, 'calm')) === 'Calm')
check('a day is only as light as its heavier mood', lighter(calmDay) && !lighter(turned) && !lighter(later(start(none, '2026-12-25', 'down'), 'happy')) && lighter(later(calmDay, 'happy')))
check('a heavy mood is a heavy day, morning or later', heavy(turned) && heavy(later(start(none, '2026-12-25', 'heartbroken'), 'okay')) && !heavy(later(calmDay, 'happy')))
check('heavy words written later count too', heavy(later(calmDay, '', '', 'We went to the funeral')))
check('a second mood leaves the first and its question alone', (d => d.mood === 'calm' && d.asks === calmDay.asks && d.later.mood === 'tired' && d.later.text === '')(changeLater(calmDay, 'later', 'tired')))
check('changing it lets go of its closer word, and never of what you wrote', (d => d.later.closer === '' && d.later.text === 'The bus never came' && d.closer === 'Rested')(changeLater(turned, 'later', 'okay')) && changeLater(turned, 'later', 'down').later.closer === 'Drained')
check('what you write later has its own place', (d => d.later.text === 'Soup' && d.free === '' && d.later.mood === 'down' && wordsIn(d, 'later') === 'Soup')(answer(turned, 'later', 'Soup')))
check('undo puts it back there', putBack(answer(turned, 'later', ''), turned, 'later').later.text === 'The bus never came' && putBack({ ...calmDay, free: '' }, { ...calmDay, free: 'x' }, 'free').free === 'x')
check('search finds it, and it can be the day in a line', search(new Map([[turned.date, turned]]), 'bus never').length === 1 && gist(turned) === 'The bus never came')
const copies = [{ ...turned, createdAt: 1, updatedAt: 5 }, { ...later(calmDay, 'happy', '', 'Found a bench'), createdAt: 2, updatedAt: 9 }]
check('two copies of a day keep both afternoons', (d => d.later.mood === 'happy' && d.later.text === 'Found a bench\n\nThe bus never came' && merge(d, copies[0]) === d)(merge(...copies)))
check('and a copy without one takes the other’s', (d => d.later.mood === 'down' && d.later.closer === 'Drained')(merge(copies[0], { ...calmDay, createdAt: 2, updatedAt: 9 })))
const felts = new Map([['2026-12-20', { ...turned, date: '2026-12-20' }], ['2026-12-22', { ...later(calmDay, 'happy'), date: '2026-12-22', free: 'Soup' }]])
check('the last time you felt this, whichever part of the day it was', lastTime(felts, { ...calmDay, mood: 'down', date: '2026-12-25' }).then.date === '2026-12-20' && lastTime(felts, { ...later(calmDay, 'down'), date: '2026-12-25' }).after === 'Two days later you were calm then happy.')
check('a day that turned hard doesn’t come back by itself', backThen(new Map([['2026-12-18', { ...turned, date: '2026-12-18' }]]), '2026-12-25') === undefined)
check('both moods count for the week', chapters(new Map([['2026-12-21', { ...later(calmDay, 'tired'), date: '2026-12-21' }], ['2026-12-22', { ...calmDay, date: '2026-12-22', mood: 'tired' }]]))[0].mood === 'tired')

// Three moods in a day
const full = { ...turned, evening: { mood: 'happy', closer: 'Content', text: 'Soup, and an early night' } }
check('a day keeps all three moods, in order', moodsOf(full).join() === 'calm,down,happy' && feltAs(full) === 'Rested, drained, then content' && latest(full).mood === 'happy')
check('midday can be skipped', (d => feltAs(d) === 'Calm then tired' && d.later.mood === '' && latest(d).mood === 'tired')(changeLater(calmDay, 'evening', 'tired')))
check('coming back round to a mood still shows', feltAs({ ...full, evening: { mood: 'calm', closer: 'Rested', text: '' } }) === 'Rested, drained, then rested')
check('the evening’s mood leaves midday alone, and the other way round', changeLater(full, 'evening', 'okay').later === full.later && changeLater(full, 'later', 'okay').evening === full.evening)
check('taking one off keeps its words and the others', (d => feltAs(d) === 'Rested then content' && d.later.text === 'The bus never came')(changeLater(full, 'later', '')))
check('the evening’s words have their own place, and undo', answer(full, 'evening', 'Tea').later.text === 'The bus never came' && putBack(answer(full, 'evening', ''), full, 'evening').evening.text === full.evening.text)
check('search finds the evening too', search(new Map([[full.date, full]]), 'early night').length === 1)
check('a heavy evening is a heavy day', heavy({ ...calmDay, evening: { mood: 'heartbroken', closer: '', text: '' } }))
check('two copies of a day keep each other’s parts', (d => feltAs(d) === 'Rested, drained, then content' && d.evening.text === full.evening.text && merge(d, full) === d)(merge({ ...full, createdAt: 1, updatedAt: 5 }, { ...calmDay, createdAt: 2, updatedAt: 9 })))
const { evening: _, ...v21 } = turned
check('what version 21 kept on its first evening is the evening’s, word for word', (d => d.evening === v21.later && d.later.mood === '' && d.later.text === '' && d.mood === 'calm' && whole(d).evening === v21.later)(whole({ ...v21, date: '2026-12-29' })))
check('and from the next day on it’s midday’s', (d => d.later === v21.later && d.evening.mood === '')(whole({ ...v21, date: '2026-12-30' })))
check('a day that already has an evening is left as it is', (d => d.later === full.later && d.evening === full.evening)(whole({ ...full, date: '2026-12-29' })))

// The tea corner
check('drinks add up over days', tally(total([{ drinks: { coffee: 1 } }, { drinks: { coffee: 2, tea: 0 } }, { drinks: {} }])) === '3 coffees')
check('the tea master has a word for every mood on any day', Object.keys(MOODS).every(mood => ['2026-12-28', '2026-12-29', '2027-03-15', '2028-02-29'].every(date => saying({ date, mood }).length > 10)))
check('and a new one the next day', saying({ date: '2026-12-28', mood: 'calm' }) !== saying({ date: '2026-12-29', mood: 'calm' }))

// Sitting
const sat = at => ({ at, minutes: 5, quote: 'q', by: 'b' })
const phoneSound = { type: 'auto' }
Object.defineProperty(globalThis, 'navigator', { value: { audioSession: phoneSound }, configurable: true })
globalThis.AudioContext = class { resume() {} }
wakeBell()
check('the bell never stops your own music', phoneSound.type === 'ambient')
check('sittings add up', seated([{ sits: [sat(1), sat(2)] }, { sits: [] }]) === '2 meditations, 10 minutes' && seated([{ sits: [] }]) === '')
check('two entries for one day: keeps each sitting once', merge({ ...mine, sits: [sat(1), sat(2)] }, { ...both, createdAt: 3, sits: [sat(2), sat(3)] }).sits.map(s => s.at).join() === '1,2,3')
check('every quote says where it is from, and none repeats', QUOTES.every(q => q[0] && q[1]) && new Set(QUOTES.map(q => q[0])).size === QUOTES.length && quoteFor(QUOTES.length) === QUOTES[0])

// The brush
check('it starts dry, ends finished, and only ever adds', ANIMALS.every(a => unpainted(a, 0).every(n => n === 1) && unpainted(a, 1).every(n => n < 1e-9) && [.1, .4, .7].every(t => unpainted(a, t).every((n, i) => n >= unpainted(a, t + .1)[i]))))
check('the whole page is uncovered, right to its edges', ANIMALS.every(a => painting(a).match(/<mask [^>]*>/g).every(m => m.includes('x="0" y="0" width="240" height="240"'))))
check('one stroke at a time, the eye last', ANIMALS.every(a => Array.from({ length: 99 }, (_, i) => unpainted(a, (i + 1) / 100)).every(left => left.filter(n => n > 0 && n < 1).length <= 1 && left.every((n, i) => !i || n >= left[i - 1])) && unpainted(a, .98).at(-1) === 1))
const satFor = (minutes, spirit) => ({ minutes, spirit })
check('every length has animals of its own, they take turns, and stopping early never uses one up', Object.keys(BY_LENGTH).join() === LENGTHS.join() && nextAnimal([], 3) === 'hummingbird' && nextAnimal([satFor(3, 'hummingbird'), satFor(10, 'koi'), satFor(3)], 3) === 'snail' && nextAnimal([satFor(3, 'hummingbird'), satFor(3, 'snail')], 3) === 'hummingbird' && nextAnimal([satFor(20, 'dragon')], 20) === 'dragon')
check('every animal can be met', new Set(Object.values(BY_LENGTH).flat()).size === ANIMALS.length)
check('every animal has its pictures', ANIMALS.every(a => [...(painting(a) + awake(a)).matchAll(/art\/[\w-]+\.webp/g)].every(([file]) => existsSync(new URL('../' + file, import.meta.url)))))

// The story
const log = list => new Map(list.map(([date, mood, a = 'Words.', sits = []]) => [date, { ...answer(start(none, date, mood), 0, a), sits }]))
const felt = log([['2026-12-01', 'stressed', 'First'], ['2026-12-03', 'stressed', 'Second'], ['2026-12-04', 'angry'], ['2026-12-06', 'calm'], ['2026-12-09', 'happy'], ['2026-12-10', 'stressed', '']])
const echo = lastTime(felt, felt.get('2026-12-10'))
check('the last time you felt this, and what came after', echo.then.asks[0].a === 'Second' && echo.after === 'Three days later you were calm.')
check('nothing to say the first time', lastTime(felt, felt.get('2026-12-01')) === null && lastTime(felt, felt.get('2026-12-09')) === null)
const words = log([['2026-12-01', 'anxious'], ['2026-12-02', 'anxious'], ['2026-12-03', 'calm'], ['2026-12-05', 'anxious']])
for (const [date, closer] of [['2026-12-01', 'On edge'], ['2026-12-02', 'Worried'], ['2026-12-03', 'Relieved'], ['2026-12-05', 'On edge']]) words.get(date).closer = closer
const closerEcho = lastTime(words, words.get('2026-12-05')), looser = lastTime(words, { ...words.get('2026-12-05'), closer: 'Afraid' })
check('a word that moved to another mood still finds its older days', lastTime(new Map([['2026-12-01', { ...answer(start(none, '2026-12-01', 'heartbroken'), 0, 'Soup'), closer: 'Grieving' }]]), { ...start(none, '2026-12-25', 'down'), closer: 'Grieving' }).name === 'were grieving')
check('the closer word is looked for first, then the mood', closerEcho.then.date === '2026-12-01' && closerEcho.name === 'were on edge' && closerEcho.after === 'Two days later you were relieved.' && looser.then.date === '2026-12-02' && looser.name === 'felt anxious')
check('the story uses the closer word, and counts still go by the mood', chapters(words)[0].days.map(feltAs).join() === 'On edge,Worried,Relieved,On edge' && chapters(words)[0].mood === 'anxious' && closest([...words.values()])[0].word === 'On edge' && closest([...felt.values()]).length === 0)
check('it never looks ahead', lastTime(felt, felt.get('2026-12-03')).after === '')
const quiet = log([['2026-11-01', 'down'], ...Array.from({ length: 12 }, (_, i) => [`2026-12-${String(i + 1).padStart(2, '0')}`, i % 2 ? 'angry' : i < 8 ? 'calm' : 'tired', 'x', i % 2 ? [] : [sat(i + 1)]])])
const side = sitting(quiet)
check('days you sat beside days you did not, from the first sitting on', side.ready && side.sat.days === 6 && side.sat.lighter === 4 && side.sat.often[0].mood === 'calm' && side.not.days === 6 && side.not.lighter === 0)
check('too few days to compare says so', !sitting(felt).ready && !sitting(new Map([...quiet].slice(0, 6))).ready)
const book = chapters(felt)
check('a chapter for each week, named for its visitor', book.length === 2 && book[0].name === 'The Week of the One-Eyed Umbrella' && book[1].number === 2 && book[0].days.map(d => d.date).join() === '2026-12-01,2026-12-03,2026-12-04')
const told = (...parts) => ({ ...UNTOUCHED, asks: parts.map(a => ({ q: 'q', a })), free: '' })
check('a day in one line is the fullest sentence that fits', gist(told('Soup.', 'I called my sister and we laughed. It was late.')) === 'I called my sister and we laughed.' && gist(told('One two. Three four five.', 'Six'), 10) === 'One two.')
check('plans aren’t the day, unless they’re all there is', gist(answer(answer(answer(day, 1, 'Call the bank about the very long form'), 3, 'Leave earlier for the bus'), 0, 'Soup')) === 'Soup' && gist(answer(day, 1, 'Call the bank')) === 'Call the bank')
check('it never joins two answers, and stops a long one between words', gist(told('no full stop', 'nor here')) === 'no full stop' && gist(told('It cost 3.50 today.')) === 'It cost 3.50 today.' && /^(word )+word…$/.test(gist(told('word '.repeat(200)))) && gist(told('', ' ')) === '')

// On this day
const past = log([['2025-12-26', 'happy', 'Two years'], ['2026-12-26', 'calm', 'One year'], ['2027-11-26', 'okay', 'A month'], ['2027-12-19', 'fired', 'A week']])
const backTo = (list, now = '2027-12-26') => { const back = backThen(list, now); return back && `${back.when}: ${back.day.asks[0].a}` }
const without = (...dates) => new Map([...past].filter(([date]) => !dates.includes(date)))
check('the longest ago comes back first', backTo(past) === '2 years ago today: Two years' && backTo(without('2025-12-26')) === 'A year ago today: One year')
check('then a month, then a week', backTo(without('2025-12-26', '2026-12-26')) === 'A month ago today: A month' && backTo(without('2025-12-26', '2026-12-26', '2027-11-26')) === 'A week ago today: A week')
check('nothing on a day with no such day, or in an empty book', !backTo(past, '2027-12-25') && !backTo(none) && !backTo(log([['2027-12-26', 'happy']])))
check('a hard day never comes back by itself, and the next one does', Object.keys(MOODS).filter(m => backTo(log([['2027-12-19', m]]))).join() === 'fired,happy,calm,okay,grateful' && backTo(new Map([...past, ['2025-12-26', { ...past.get('2025-12-26'), mood: 'heartbroken' }]])) === 'A year ago today: One year')
check('an empty day does not come back', !backTo(log([['2027-12-19', 'happy', ' ']])))
check('months and years with a day missing', !backTo(log([['2027-02-28', 'happy']]), '2027-03-31') && !backTo(log([['2027-03-01', 'happy']]), '2028-02-29'))

// Stars
const loved = new Map([...past].map(([date, d]) => [date, { ...d, starred: date > '2027' }]))
check('starred days, oldest first, for the booklet', starred(loved).map(d => d.date).join() === '2027-11-26,2027-12-19' && !starred(past).length)
check('two entries for one day: a star on either stays', merge({ ...mine, starred: false }, { ...both, createdAt: 3, starred: true }).starred && merge({ ...mine, starred: true }, { ...both, createdAt: 3 }).starred)
check('a hard day you starred may come back', backTo(new Map([['2027-12-19', { ...past.get('2027-12-19'), mood: 'down', starred: true }]])) === 'A week ago today: A week')

// Sleep and habits
check('an hour, its half, then blank', tapHour(null, 7) === 7 && tapHour(7, 7) === 7.5 && tapHour(7.5, 7) === null && tapHour(7.5, 6) === 6 && inHours(7.5) === '7½' && inHours(8) === '8')
check('a habit is yes, no, then blank', tapHabit({}, 'smoke').smoke === true && tapHabit({ smoke: true }, 'smoke').smoke === false && !('smoke' in tapHabit({ smoke: false, drink: true }, 'smoke')))
check('no to the rest keeps what you said', JSON.stringify(noToTheRest({ stretch: true })) === '{"stretch":true,"read":false,"smoke":false,"junk":false,"train":false,"work":false,"water":false,"clean":false,"squats":false}')
check('Drank is never asked again, but a day that has it shows it and keeps it', asked({}).length === 9 && !asked({}).includes('drink') && asked({ drink: false }).includes('drink') && noToTheRest({ drink: true }).drink === true && logged({ sleep: null, habits: { drink: true } }) && !logged({ sleep: null, habits: {} }))
check('every habit has a painting', ['sleep', ...Object.keys(HABITS)].every(h => existsSync(new URL(`../art/habit-${h}.webp`, import.meta.url))))
const blended = merge({ ...mine, sleep: null, habits: { drink: false } }, { ...both, createdAt: 3, sleep: 6.5, habits: { drink: true, stretch: true } })
check('two entries for one day: the newer answer wins, and blanks are filled in', blended.sleep === 6.5 && JSON.stringify(blended.habits) === '{"drink":false,"stretch":true}')
check('a tap never loses an old Drank', tapHabit({ drink: true }, 'drink').drink === false && tapHabit({ drink: false }, 'drink').drink === true)
check('an old Drank is filled in too, even when nothing else is new', merge({ ...mine, createdAt: 5, updatedAt: 9 }, { ...mine, createdAt: 4, updatedAt: 8, habits: { drink: true } }).habits.drink === true)

// The spirits
const answers = (kind, from, n, said, more = []) => new Map([...Array.from({ length: n }, (_, i) => [addDays(from, i), said]), ...more].map(([date, a]) => [date, { ...start(new Map(), date, 'okay'), habits: a === undefined ? {} : { [kind]: a } }]))
const earnedBy = (map, kind, now) => badges(map, kind, now).earned.filter(b => b.on).map(b => `${b.ring} ${b.on}`).join()
check('a week of yeses earns a week, whatever day it starts', earnedBy(answers('train', '2027-01-06', 7, true), 'train', '2027-01-12') === 'week 2027-01-12' && earnedBy(answers('train', '2027-01-06', 6, true), 'train', '2027-01-12') === '')
check('a whole month counts, even a short one', earnedBy(answers('read', '2027-02-01', 28, true), 'read', '2027-02-28') === 'week 2027-02-07,month 2027-02-28' && earnedBy(answers('read', '2027-01-31', 29, true), 'read', '2027-02-28').endsWith('month 2027-02-27') && !earnedBy(answers('read', '2027-01-01', 30, true), 'read', '2027-01-30').includes('month'))
check('a bad habit counts noes, up to a year', earnedBy(answers('smoke', '2027-01-01', 365, false), 'smoke', '2027-12-31') === 'week 2027-01-07,fortnight 2027-01-14,month 2027-01-31,season 2027-03-31,half 2027-06-30,year 2027-12-31')
check('the wrong answer earns nothing', earnedBy(answers('smoke', '2027-01-01', 40, true), 'smoke', '2027-02-09') + earnedBy(answers('train', '2027-01-01', 40, false), 'train', '2027-02-09') === '')
const going = (map, now) => { const { streak, next } = badges(map, 'junk', now); return [streak, next?.ring, next?.left].join() }
check('today can still be blank, but not answered the other way', going(answers('junk', '2027-01-01', 5, false), '2027-01-06') === '5,week,2' && going(answers('junk', '2027-01-01', 5, false, [['2027-01-06', undefined]]), '2027-01-06') === '5,week,2' && going(answers('junk', '2027-01-01', 5, false, [['2027-01-06', true]]), '2027-01-06') === '0,,')
check('a blank day ends a streak, and filling it in mends it', going(answers('junk', '2027-01-01', 3, false, [['2027-01-04', undefined], ['2027-01-05', false]]), '2027-01-05') === '1,week,6' && going(answers('junk', '2027-01-01', 5, false), '2027-01-05') === '5,week,2')
check('a badge outlives its streak, and the next one is what’s left to earn', going(answers('junk', '2027-01-01', 9, false, [['2027-01-10', true], ['2027-01-11', false]]), '2027-01-11') === '1,fortnight,13')
check('only the tap that earns one says so', justEarned(answers('train', '2027-01-01', 6, true), answers('train', '2027-01-01', 7, true), '2027-01-07').map(b => b.kind + b.ring).join() === 'trainweek' && !justEarned(answers('train', '2027-01-01', 7, true), answers('train', '2027-01-01', 8, true), '2027-01-08').length)
check('every habit still asked has badges, a bad one is named for leaving it, and every ring is painted', allBadges(new Map(), '2027-01-01').map(b => b.kind).sort().join() === asked({}).sort().join() && nameOf('smoke') === 'No smoking' && isBad('junk') && !isBad('train') && nameOf('train') === 'Training' && Object.keys(RINGS).every(r => existsSync(new URL(`../art/badge-${r}.webp`, import.meta.url))))
check('no days, no badges', allBadges(new Map(), '2027-01-01').every(b => !b.streak && !b.next && b.earned.every(e => !e.on)))
check('every habit has a spirit, a painting of it awake, and lines for yes and no', Object.keys(HABITS).join() === Object.keys(SPIRITS).join() && Object.keys(HABITS).every(h => existsSync(new URL(`../art/spirit-${h}.webp`, import.meta.url)) && SPIRITS[h].yes.length > 3 && SPIRITS[h].no.length > 3))
const lines = Object.values(SPIRITS).flatMap(s => [...s.yes, ...s.no])
check('no spirit repeats another, and each fits in three lines', new Set(lines).size === lines.length && lines.every(l => l.length < 100))
const tapped = (date, train) => says({ date, habits: { train } }, 'train')
check('one line a day, and another the next', tapped('2026-12-28', true) === tapped('2026-12-28', true) && tapped('2026-12-28', true) !== tapped('2026-12-29', true) && SPIRITS.train.no.includes(tapped('2028-02-29', false)))
const saying1 = (mood, a) => heavy(answer(start(none, '2026-12-01', mood), 0, a))
check('the jokes stop on a heavy day, by its mood or by its words', saying1('heartbroken', '') && saying1('down', 'Soup') && saying1('calm', 'The funeral was small.') && saying1('okay', 'Mi abuelo murió.') && saying1('okay', 'We lost him.') && !saying1('okay', 'A deadline, and soup.') && !saying1('stressed', 'Lost my keys'))

// Reborn
const weekOf = (moods, more = {}, words = 'Words.') => chapters(new Map(moods.map((mood, i) => { const date = addDays('2026-11-29', i); return [date, { ...answer(start(none, date, mood), 0, words), ...more }] })))[0]
const goodWeek = weekOf(['happy', 'happy', 'happy', 'stressed', 'calm'], { sleep: 8, drinks: { coffee: 3 } }), back = reborn(goodWeek, '2026-12-07')
check('a week comes back on Monday, not before', reborn(goodWeek, '2026-12-05') === null && reborn(goodWeek, '2026-12-06').name === 'This week has died' && back.text.startsWith('You came back as a well-rested ') && back.text.includes('Wednesday') && back.text.includes('15 coffees'))
check('it comes back the same every time', JSON.stringify(reborn(goodWeek, '2027-12-01')) === JSON.stringify(back))
check('no joke after grief, or in a week that was mostly low', [weekOf(['happy', 'heartbroken', 'happy']), weekOf(['down', 'happy', 'down']), weekOf(['calm', 'okay', 'down'], {}, 'The funeral.')].every(w => tender(w.days) && !reborn(w, '2027-01-01').name) && !tender(weekOf(['down', 'happy', 'okay']).days))
check('nor after one day of grief under Sad, while one lonely day is let through', tender(weekOf(['happy', 'happy', 'down'], { closer: 'Grieving' }).days) && !tender(weekOf(['happy', 'happy', 'down'], { closer: 'Lonely' }).days))
const everyWeek = Object.keys(MOODS).filter(m => m !== 'heartbroken').flatMap(mood => Array.from({ length: 60 }, (_, i) => { const from = addDays('2026-01-04', i * 7); return reborn({ from, to: addDays(from, 6), days: [mood, mood, 'happy', 'okay', 'okay'].map((m, n) => ({ ...answer(start(none, addDays(from, n), m), 0, 'x'), sleep: i % 9 + 2, habits: { train: i % 2 > 0 } })) }, '2030-01-01').text }))
check('every creature reads like a sentence', everyWeek.every(t => /^You came back as /.test(t) && !/undefined|null|NaN|  | a [aeiou]| an [^aeiou]/.test(t) && t.length < 260))

// The tiny religion
const eaten = [['2026-11-02', 'happy', 'Tacos. More tacos with Maya, and Maya laughed'], ['2026-11-09', 'calm', 'One taco, then soup. Good soup.'], ['2026-11-16', 'okay', 'Soup again. A lot of soup.'], ['2026-11-23', 'heartbroken', 'The couch. The couch.'], ['2026-11-30', 'fired', 'My taxes, my boss, my boss']]
const faithful = scripture(chapters(log(eaten)), '2026-12-28'), verses = [...faithful.values()].map(v => v.text)
check('the first sign founds it, the next is set beside it, and an old one returns', verses.length === 3 && verses[0].startsWith('On Monday came the taco.') && verses[1].includes('soup') && verses[2].includes('soup') && verses[2] !== verses[1])
check('it never kneels to a name, a hard day or anything off its list', !/maya|couch|boss|tax/i.test(verses.join()) && !signs([answer(start(none, '2026-12-01', 'angry'), 0, 'Soup soup'), answer(start(none, '2026-12-02', 'calm'), 0, 'Soup at the hospital. Soup.')]).length)
check('it reads a finished week only', !scripture(chapters(log(eaten.slice(0, 1))), '2026-11-08').size && scripture(chapters(log(eaten.slice(0, 1))), '2026-11-09').size === 1)
check('many of a thing are the same thing', signs([answer(start(none, '2026-12-01', 'calm'), 0, 'Two strawberries, a strawberry, a loaf, shelves and a shelf, a pancake, PANCAKES')]).map(s => s.name).join() === 'strawberry,shelf,pancake')
const long = scripture(chapters(log(Array.from({ length: 60 }, (_, i) => [addDays('2025-01-05', i * 7), 'okay', `${['soup', 'rain', 'couch', 'onion', 'sock', 'moon', 'printer', 'tree', 'bagel', 'hill', 'lamp', 'boat', 'page', 'hat', 'pie', 'frog'][i % 16]} `.repeat(3)]))), '2027-01-01')
check('every verse reads like a sentence', long.size === 60 && [...long.values()].every(v => !/undefined|null|NaN|\$/.test(v.text) && v.text.length < 200 && existsSync(new URL(`../art/spirit-${v.spirit}.webp`, import.meta.url))))

// The worry jar
const worried = seal(start(none, '2026-12-01', 'anxious'), ' The talk goes badly ', 11), jars = (...list) => new Map(list.map(d => [d.date, d]))
check('a worry opens thirty days later, and not a day sooner', worried.worries[0].text === 'The talk goes badly' && worried.worries[0].opens === '2026-12-31' && !due(jars(worried), '2026-12-30') && due(jars(worried), '2026-12-31').worry.at === 11)
check('a worry nobody opened keeps waiting', due(jars(worried), '2027-05-01').day.date === '2026-12-01')
const second = seal(seal(start(none, '2026-12-02', 'stressed'), 'The car', 12), 'The rent', 13), answered = end(worried, 11, 'no', '2027-01-05')
check('one a day, the oldest first', due(jars(second, worried), '2027-01-05').worry.at === 11 && askedOn(jars(second, answered), '2027-01-05') && !due(jars(second, answered), '2027-01-05') && due(jars(second, answered), '2027-01-06').worry.at === 12)
check('answering one leaves the others and the words alone', end(second, 12, 'half', '2027-01-06').worries.map(w => w.ended).join() === 'half,' && answered.worries[0].text === 'The talk goes badly')
check('putting one back is enough for a day too, and sealing one is not', !due(jars(sealAgain(worried, 11, '2027-01-05'), second), '2027-01-05') && due(jars(sealAgain(worried, 11, '2027-01-05'), second), '2027-01-06').worry.at === 12 && !askedOn(jars(worried), '2026-12-01'))
check('too soon to say puts it back for another month', sealAgain(worried, 11, '2026-12-31').worries[0].opens === '2027-01-30' && !due(jars(sealAgain(worried, 11, '2026-12-31')), '2027-01-29'))
check('the score, without the ones you let go', score(jars(answered, end(end(second, 12, 'half', '2027-01-06'), 13, 'gone', '2027-01-07'))) === 'Of 2 worries opened, none came true and 1 sort of did.' && score(jars(second)) === '2 still sealed.' && score(jars(end(worried, 11, 'yes', '2027-01-01'))) === 'Of 1 worry opened, 1 came true.' && score(none) === '')
check('it never jokes about a grave one', reply('half', 'Mom’s surgery goes badly') === 'Thank you for telling the jar.' && reply('half', 'The talk') === ENDINGS.half[2])
check('two entries for one day: keeps each worry once', merge({ ...mine, worries: second.worries }, { ...both, createdAt: 3, worries: [...second.worries.slice(1), ...worried.worries] }).worries.map(w => w.at).join() === '12,13,11')
check('worries stay out of search, the story and booklets', !search(jars(second), 'rent').length && !JSON.stringify({ ...chapters(jars(second))[0], days: 0 }).includes('rent') && !JSON.stringify(layOut([second], 'x', t => t.length)).includes('rent'))

// Patterns. diary(60, i => ({ ... })) is sixty days in a row with those things on them.
const diary = (n, on) => new Map(Array.from({ length: n }, (_, i) => { const date = addDays('2027-01-01', i); return [date, { ...answer(start(none, date, 'calm'), 0, `Day ${i}`), ...on(i) }] }))
const names = days => patterns(days).found.map(p => p.name)
const five = { drink: false, smoke: false, junk: false, stretch: true, work: true } // every habit there was before training
check('a day from before training is blank for it, not a no', blank(five).join() === 'read,train,water,clean,squats' && !patterns(diary(40, i => ({ habits: i % 2 ? { ...five, train: true } : five, mood: i % 2 ? 'happy' : 'down' }))).found.some(p => p.name.startsWith('Training')))
check('training is compared like the rest', names(diary(40, i => ({ habits: { train: i % 2 === 0 }, mood: i % 2 ? 'down' : 'happy' }))).join() === 'Training and your mood')
const rested = n => diary(n, i => ({ sleep: i % 2 ? 8 : 5.5, mood: i % 2 ? 'happy' : 'stressed' }))
const [link] = patterns(rested(14)).found
check('says so when sleep and mood go together', link?.name === 'Sleep and your mood' && link.text === 'After 8 hours of sleep or more, you were happy, grateful, calm, okay or fired up 7 of 7 times. After less, 0 of 7 times.')
check('and shows one of your own days that fits', link.example.date === '2027-01-14' && link.example.mood === 'happy')
check('one day short of enough, it stays quiet', !patterns(rested(13)).ready && !names(rested(13)).length && ENOUGH === 7)
check('quiet when nothing goes together', patterns(diary(40, i => ({ sleep: i % 2 ? 8 : 5.5, mood: i % 4 < 2 ? 'happy' : 'stressed' }))).ready && !names(diary(40, i => ({ sleep: i % 2 ? 8 : 5.5, mood: i % 4 < 2 ? 'happy' : 'stressed' }))).length)
check('a gap too small to notice is left alone', !names(diary(400, i => ({ habits: { drink: i % 2 === 0 }, sleep: i % 2 ? 6.8 : 7 }))).length)
check('a blank is not a no', !patterns(diary(40, i => ({ habits: i % 2 ? { drink: true } : {}, mood: i % 2 ? 'down' : 'happy' }))).ready)
check('days from before the update count toward nothing', !patterns(diary(40, i => ({ mood: i % 2 ? 'down' : 'happy' }))).ready && !patterns(diary(40, () => ({}))).started)
const nightcap = patterns(diary(40, i => ({ habits: { drink: i % 4 === 0 }, sleep: i % 4 === 1 ? 5 : 7.5 }))).found.find(p => p.name === 'Drinking and your sleep')
check('a drink is set beside the sleep that came after it, not before', nightcap?.text === 'On 10 nights after you drank, you slept about 5 hours. On 29 nights after you didn’t, about 7½.')
check('a missed day breaks the pair', !patterns(new Map([...diary(40, i => ({ habits: { drink: i % 4 === 0 }, sleep: i % 4 === 1 ? 5 : 7.5 }))].filter((_, i) => i % 4 !== 1))).found.length)
check('meditation counts from the first sitting on', names(diary(60, i => ({ mood: i < 20 || i % 2 ? 'down' : 'calm', sits: i >= 20 && i % 2 === 0 ? [sat(i + 1)] : [] }))).join() === 'Meditating and your mood')
const busy = patterns(diary(60, i => ({ sleep: i % 2 ? 8 : 5, mood: i % 2 ? 'happy' : 'down', habits: { drink: i % 2 === 0, smoke: i % 2 === 0, junk: i % 2 === 0, stretch: i % 2 === 1, work: i % 2 === 1 } }))).found
check('never more than three at once, each with a different day', busy.length === 3 && new Set(busy.map(p => p.example.date)).size === 3)
// Sixty days of coin flips, two hundred times over: with nothing to find, it should nearly always say nothing.
let seed = 1
const flip = () => (seed = seed * 48271 % 2147483647) / 2147483647
const luck = Array.from({ length: 200 }, () => patterns(diary(60, i => ({ mood: flip() < .6 ? 'okay' : 'tired', sleep: 5 + Math.floor(flip() * 7) / 2, sits: flip() < .4 ? [sat(i + 1)] : [], habits: Object.fromEntries(Object.keys(HABITS).map(k => [k, flip() < .4])) }))).found.length).filter(Boolean).length
check(`chance alone seldom makes a pattern (${luck} of 200)`, luck < 14)
check('a chapter tells the week’s sleep and habits, and only the yeses', chapters(diary(2, i => ({ sleep: 7 + i, habits: { stretch: true, smoke: false, work: i === 1 } })))[0].told === 'You slept about 7½ hours a night, stretched on 2 days and did important work on 1.' && chapters(felt)[0].told === '')

// The climber
const walk = (list, now) => climb(log(list), now)
check('no entries, no climber', climb(new Map(), '2026-12-10') === null)
check('the first entry takes him up', walk([['2026-12-01', 'calm']], '2026-12-01').height === 10)
check('days in a row push him further', walk([['2026-12-01', 'calm'], ['2026-12-02', 'calm'], ['2026-12-03', 'calm']], '2026-12-03').height === 10 + 8 + 9)
check('meditating pushes him too', walk([['2026-12-01', 'calm', 'x', [sat(1), sat(2)]]], '2026-12-01').height === 15)
check('he slides back every day, and never below the gate', walk([['2026-12-01', 'calm']], '2026-12-03').height === 4 && walk([['2026-12-01', 'calm']], '2026-12-31').height === 0)
check('today can still save the streak, a missed day ends it', walk([['2026-12-01', 'calm'], ['2026-12-02', 'calm']], '2026-12-03').streak === 2 && walk([['2026-12-01', 'calm'], ['2026-12-02', 'calm']], '2026-12-04').streak === 0)
check('deleting a day moves him', walk([['2026-12-01', 'calm'], ['2026-12-03', 'calm']], '2026-12-03').height < walk([['2026-12-01', 'calm'], ['2026-12-02', 'calm'], ['2026-12-03', 'calm']], '2026-12-03').height)
// Days in a row from Jan 1, with or without meditating, then maybe some days off
const inRow = (n, sits = [], off = 0) => climb(log(Array.from({ length: n }, (_, i) => [addDays('2026-01-01', i), 'calm', 'x', sits])), addDays('2026-01-01', n - 1 + off))
check('the 5th day in a row counts double, the 6th is back to normal', inRow(5).change === 14 * 2 - 3 && inRow(6).change === 15 - 3)
check('the 10th counts triple, not double', inRow(10).change === 19 * 3 - 3 && inRow(15).change === 20 * 2 - 3 && inRow(20).change === 20 * 3 - 3)
check('meditating is doubled and tripled too', inRow(5, [sat(1)]).change === 19 * 2 - 3 && inRow(10, [sat(1)]).change === 24 * 3 - 3)
const gap = c => c.top - c.height
check('day 99 is one big climb away, day 100 a few steps, day 101 a bigger mountain', gap(inRow(99)) === 62 && gap(inRow(100)) === 5 && gap(inRow(101)) > 2000 && inRow(101).top > inRow(100).top * 1.9)
check('the same with meditation every day, and at day 200', gap(inRow(100, [sat(1)])) === 5 && gap(inRow(101, [sat(1)])) > 2000 && gap(inRow(200)) === 5 && gap(inRow(201)) > 2000)
check('the morning after day 100 he still has it', gap(inRow(100, [], 1)) === 5)
check('a missed day starts the hundred again, and he keeps his height', gap(inRow(60, [], 2)) === gap(inRow(1)) + 7 && inRow(60, [], 2).height === inRow(60).height - 6)
const row = Array.from({ length: 220 }, (_, i) => inRow(i + 1)), spots = row.map(stand)
check('he goes up the trail every day of a hundred', spots.slice(1, 100).every((s, i) => s.y <= spots[i].y))
check('he stays on the painted trail, the mountain grows, and he never arrives', row.every(c => gap(c) >= 5) && spots.every((s, i) => s.y >= 258 && s.y < 910 && s.x > 100 && s.x < 720 && s.size <= 1 && (!i || s.size > spots[i - 1].size)))

// Saving
const phone = newPhone(), states = []
await save(start(none, '2026-12-25', 'okay')).catch(() => states.push('refused'))
check('nothing is written over days that haven’t been read', states[0] === 'refused' && !phone.writes)
await load()
onSaving(s => states.push(s))
let typing = start(none, '2026-12-25', 'fired')
const text = 'Every single letter counts, ñ, 日本, 🥋 and <b>&amp;"'
const saves = text.split('').map((_, i) => save(typing = { ...typing, free: text.slice(0, i + 1) }))
await Promise.all(saves)
check('every letter is on the phone', phone.disk.days.get('2026-12-25').free === text)
check('fast typing takes few trips', phone.writes < 5)
check('it says when it is saved', states.at(-1) === 'saved')
phone.drop = true
await save({ ...typing, free: 'after a dropped connection' })
check('survives a dropped connection', phone.disk.days.get('2026-12-25').free === 'after a dropped connection')
phone.full = true
await save({ ...typing, free: 'no room' }).catch(() => {})
check('says so when the phone is full', states.at(-1) === 'failed' && days.get('2026-12-25').free === 'no room')
await load()
check('a full phone still opens', days.has('2026-12-25'))
await save({ ...typing, free: 'no room' }).catch(() => {})
phone.full = false
await save(start(none, '2026-12-24', 'calm'))
check('the next save brings the failed one along', phone.disk.days.get('2026-12-25').free === 'no room' && phone.disk.days.has('2026-12-24'))

// Backing up, losing the phone, restoring
const jpeg = text => new Blob([text], { type: 'image/jpeg' })
await putPhotos([{ id: 'one', large: jpeg('big picture'), small: jpeg('little') }])
await save({ ...typing, free: text, photos: [{ id: 'one', w: 4, h: 3 }], drinks: { coffee: 2, tea: 1 }, sits: [{ at: 7, minutes: 10, quote: 'Be still', by: 'A book' }], sleep: 6.5, habits: { stretch: true, drink: false }, closer: 'Proud', worries: [{ at: 8, text: 'It rains', opens: '2027-01-24', ended: 'no' }, { at: 9, text: 'It snows', opens: '2027-02-24', ended: '' }], starred: true, later: { mood: 'tired', closer: 'Sore', text: 'Long run' }, evening: { mood: 'happy', closer: '', text: 'Early night' } })
const file = await backupFile(), before = JSON.stringify([...days.values()])
const next = newPhone()
await load()
check('a new phone starts empty', !days.size)
const { changed } = await restore(file)
check('every day comes back exactly', changed === 2 && JSON.stringify([...days.values()]) === before && next.disk.days.size === 2)
check('sittings come back too', days.get('2026-12-25').sits[0]?.quote === 'Be still')
check('the closer word comes back too', days.get('2026-12-25').closer === 'Proud')
check('worries come back too, sealed or opened', days.get('2026-12-25').worries.map(w => w.text + w.ended).join() === 'It rainsno,It snows')
check('stars come back too, and only where you put them', days.get('2026-12-25').starred === true && days.get('2026-12-24').starred === false)
check('midday and the evening come back too', JSON.stringify(days.get('2026-12-25').evening) === '{"mood":"happy","closer":"","text":"Early night"}' && JSON.stringify(days.get('2026-12-25').later) === '{"mood":"tired","closer":"Sore","text":"Long run"}' && days.get('2026-12-24').later.mood === '')
check('sleep and habits come back too, a no as a no', days.get('2026-12-25').sleep === 6.5 && JSON.stringify(days.get('2026-12-25').habits) === '{"stretch":true,"drink":false}')
check('drinks come back too', tally(days.get('2026-12-25').drinks) === '2 coffees, 1 tea')
check('pictures come back too', await (await getPhoto('one')).large.text() === 'big picture' && await (await getPhoto('one')).small.text() === 'little' && (await getPhoto('one')).large.type === 'image/jpeg')
check('restoring twice changes nothing', (await restore(file)).changed === 0)
await save({ ...days.get('2026-12-25'), free: 'newer words' })
await restore(file)
check('newer words stay', days.get('2026-12-25').free === 'newer words')
const [first] = days.values()
await erase(first.date)
check('erased from the phone', !next.disk.days.has(first.date))
check('and gone from the next backup and the story', !(await (await backupFile()).text()).includes(first.date) && !chapters(days).some(c => c.days.some(d => d.date === first.date)))
await keep([first])
check('undo puts it back as it was', JSON.stringify(next.disk.days.get(first.date)) === JSON.stringify(first))
for (const junk of ['nonsense', '{}', '{"app":"daybook"}', '[]', 'null']) check('refuses ' + junk, await restore(new File([junk], 'x.json')).then(() => false, () => true))
await restore(new File([JSON.stringify({ app: 'daybook', days: [null, { date: 'x' }, { date: '2026-01-01', mood: 'constructor', asks: [] }, { date: '2026-01-02', mood: 'calm', asks: [null, { q: 1 }], drinks: { coffee: 'lots', tea: 2, wine: 4 }, sits: [null, { minutes: 5 }, { at: 3, minutes: 5 }], sleep: 'badly', worries: [null, { at: 1, text: 'x', opens: 'soon' }, { at: 2, text: 'kept', opens: '2026-02-01', ended: 'maybe' }], habits: { drink: 'yes', smoke: false, dance: true }, later: { mood: 'constructor', text: 4 }, photos: [{ id: '../x', w: 1, h: 1 }, { id: 'gone', w: 1, h: 1 }] }, { date: '2026-01-03', mood: 'calm', asks: [] }] })], 'x.json'))
check('damaged days are left out or made whole', !days.has('2026-01-01') && days.get('2026-01-02')?.asks[1].q === '' && days.get('2026-01-02').photos.length === 0 && JSON.stringify(days.get('2026-01-02').later) === '{"mood":"","closer":"","text":""}' && JSON.stringify(days.get('2026-01-02').drinks) === '{"tea":2}' && days.get('2026-01-02').sits.length === 1 && days.get('2026-01-02').sleep === null && JSON.stringify(days.get('2026-01-02').worries) === '[{"at":2,"text":"kept","opens":"2026-02-01","ended":""}]' && JSON.stringify(days.get('2026-01-02').habits) === '{"smoke":false}' && !days.has('2026-01-03'))
check('counts what needs a backup', changedSince(0) === days.size && changedSince(Date.now() + 1) === 0)

// Pictures you took out are cleared at the next launch, and only those
await putPhotos([{ id: 'stray', large: jpeg('x'), small: jpeg('x') }])
await load()
check('only pictures no day holds are cleared', !await getPhoto('stray') && Boolean(await getPhoto('one')))

// Moving up from version 1: same words, a place for pictures
const old = { date: '2026-12-26', mood: 'anxious', asks: [{ q: 'What is your stomach trying to tell you?', a: 'Test on Tuesday' }], free: 'Slept fine', createdAt: 5, updatedAt: 9 }
const lived = newPhone({ days: new Map([[old.date, old], ['2026-12-27', { ...old, date: '2026-12-27', mood: 'heartbroken' }]]) })
await load()
check('every entry survives the update', days.size === 2 && JSON.stringify({ ...days.get(old.date), photos: undefined, drinks: undefined, sits: undefined, sleep: undefined, habits: undefined, closer: undefined, worries: undefined, starred: undefined, later: undefined, evening: undefined }) === JSON.stringify(old) && tally(days.get(old.date).drinks) === '' && days.get(old.date).photos.length === 0 && days.get(old.date).sleep === null && days.get(old.date).closer === '' && days.get(old.date).starred === false && !days.get(old.date).worries.length && !Object.keys(days.get(old.date).habits).length && lived.disk.days.size === 2 && lived.disk.photos.size === 0)
await save({ ...days.get(old.date), free: 'Slept fine. Still here.' })
check('and can still be written in', lived.disk.days.get(old.date).free === 'Slept fine. Still here.' && lived.disk.days.get(old.date).createdAt === 5)
const first1 = new File([JSON.stringify({ app: 'daybook', version: 1, days: [{ ...old, date: '2026-12-20' }] }, null, 1)], 'Daybook-backup-2026-12-26.json')
check('backups from before the update still open', (await restore(first1)).changed === 1 && days.get('2026-12-20').asks[0].a === 'Test on Tuesday' && days.get('2026-12-20').starred === false && days.get('2026-12-20').sleep === null)
await restore(new File([JSON.stringify({ app: 'daybook', days: [{ ...old, date: '2026-12-29', later: { mood: 'happy', closer: 'Content', text: 'Soup' } }] })], 'x.json'))
check('so do backups from version 21, with its evening in the evening', (d => d.evening.mood === 'happy' && d.evening.closer === 'Content' && d.evening.text === 'Soup' && d.later.mood === '')(days.get('2026-12-29')))
const renamed = await backupFile()
check('the app has a new name, and its backups still say daybook inside', renamed.name.startsWith('WarriorGarden-backup-') && (await renamed.text()).includes('"app": "daybook"'))

// Booklets
const measure = t => t.length * 5.5, many = Array.from({ length: 40 }, (_, i) => ({ ...answer(start(none, `2027-01-${String(i % 28 + 1).padStart(2, '0')}`, 'calm'), 0, 'word '.repeat(20 + i * 12)), free: i % 3 ? '' : 'A free thought.\n\nWith a gap.', drinks: i % 2 ? { coffee: i } : {}, sits: i % 4 ? [] : [{ at: i + 1, minutes: 5, quote: QUOTES[i % QUOTES.length][0], by: 'Someone' }], photos: Array.from({ length: i % 4 }, (_, n) => ({ id: `${i}-${n}`, w: n % 2 ? 1536 : 2048, h: n % 2 ? 2048 : 1536 })) }))
const pages = layOut(many, 'January 2027', measure), items = pages.flat()
check('nothing runs off a page', items.filter(i => i.y).every(i => i.y + (i.h || 0) <= 612 - 40 && i.x >= 40 && i.x + (i.w || 0) <= 396 - 40))
check('every word is in the booklet', items.filter(i => i.kind === 'text').flatMap(i => i.text.split(' ')).filter(w => w === 'word').length === many.reduce((n, d) => n + d.asks[0].a.trim().split(' ').length, 0))
check('every picture is in the booklet', items.filter(i => i.kind === 'photo').length === many.reduce((n, d) => n + d.photos.length, 0))
check('both moods and what you wrote later are in the booklet', (all => all.filter(i => i.kind === 'art').length === 2 && ['Rested then drained', 'Midday', 'The bus never came'].every(t => all.some(i => i.text === t)))(layOut([turned], 'T', measure).flat()))
check('no page is blank', pages.every(p => p.length))
check('next week’s plan stays out of booklets', !JSON.stringify(layOut([answer(planned, 0, 'Soup')], 'T', () => 5)).includes('Rest') && JSON.stringify(layOut([answer(planned, 0, 'Soup')], 'T', () => 5)).includes('Soup'))
check('two pictures share a height and fill the row', rows([{ id: 1, w: 4, h: 3 }, { id: 2, w: 3, h: 4 }], 300).every(r => r.photos[0].h === r.photos[1].h && Math.abs(r.photos[1].x + r.photos[1].w - 300) < .01))
check('long words are cut, blank lines kept', wrap('a\n\n' + 'x'.repeat(100), 100, measure).length > 4)
check('a booklet takes only its own days, oldest first', between(new Map([['2026-12-31', { date: '2026-12-31' }], ['2027-01-01', { date: '2027-01-01' }], ['2026-12-01', { date: '2026-12-01' }]]), dec).map(d => d.date).join() === '2026-12-01,2026-12-31')
const pdf = Buffer.from(await (await makePDF([{ blob: jpeg('abc'), width: 1, height: 1 }], 'Día')).arrayBuffer()).toString('latin1')
const bare = layOut(starred(past), 'Starred days', measure)
check('a booklet with no days has nothing that breaks it', bare[0][0].kind === 'cover')
check('the PDF points at the right places', [...pdf.matchAll(/(\d{10}) 00000 n/g)].every(([, at], i) => pdf.slice(Number(at)).startsWith(`${i + 1} 0 obj`)))

// Day or night
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), css = read('css/app.css')
const wear = (stored, night) => {
  const root = new Set(), bar = {}, phone = { matches: night, addEventListener: (_, fn) => { phone.turn = to => { phone.matches = to; fn() } } }
  const document = { documentElement: { classList: { toggle: (name, on) => on ? root.add(name) : root.delete(name) } }, querySelector: () => bar }
  const look = new Function('matchMedia', 'document', 'localStorage', read('js/look.js') + '; return look')(() => phone, document, stored)
  return { look, phone, bar, dark: () => root.has('dark') }
}
const drawer = (saved = {}) => ({ getItem: k => saved[k] ?? null, setItem: (k, v) => { saved[k] = v } }), kept = drawer(), broken = { getItem() { throw 1 }, setItem() { throw 1 } }
const matching = wear(kept, true)
check('it matches the phone until you choose', matching.dark() && !wear(drawer(), false).dark())
matching.phone.turn(false)
check('and turns with it', !matching.dark())
matching.look.choose('dark')
check('dark stays dark, whatever the phone does', matching.dark() && wear(kept, false).dark())
matching.look.choose('light')
check('and so does light', !matching.dark() && !wear(kept, true).dark())
check('a phone that keeps nothing still lets you choose', (() => { const w = wear(broken, false); w.look.choose('dark'); return w.dark() })())
const paint = (block, name) => css.match(new RegExp(`\\n${block} \\{[^}]*--${name}: (#\\w{6})`))[1]
check('the bar around the app matches the paper', matching.look.colors.light === paint(':root', 'paper') && matching.look.colors.dark === paint('.dark', 'paper') && matching.bar.content === paint(':root', 'paper'))
const shine = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((sum, c, i) => sum + c * [.2126, .7152, .0722][i], 0)
const contrast = (a, b) => { const [hi, lo] = [shine(a), shine(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05) }
const night = name => paint('.dark', name)
check('words are easy to read at night', contrast(night('ink'), night('sheet')) > 10 && ['soft', 'red'].every(c => ['paper', 'sheet'].every(p => contrast(night(c), night(p)) > 6)) && contrast(night('on-fill'), night('fill')) > 6 && contrast(night('on-seal'), night('seal')) > 4.5)

// The PIN
const shelf = () => { const kept = new Map(); return { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: k => kept.delete(k), kept } }
const own = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
own('localStorage', shelf()); own('sessionStorage', shelf())
const noon = at(2026, 12, 28, 12).getTime()
check('no PIN until you set one', !isSet())
check('setting one keeps no trace of the numbers themselves', await setPin('2580') && isSet() && !localStorage.getItem('daybook-pin').includes('2580'))
check('only the right PIN opens it', await isRight('2580', noon) && !await isRight('2581', noon) && !await isRight('', noon) && !await isRight('25800', noon))
await isRight('2580', noon)
for (let i = 0; i < 5; i++) await isRight('0000', noon)
check('the fifth wrong try costs a minute, even for the right PIN', resting(noon) && !await isRight('2580', noon + MINUTE - 1) && !resting(noon + MINUTE))
for (let i = 0; i < 4; i++) await isRight('0000', noon + MINUTE)
check('then you get five more', !resting(noon + MINUTE) && !await isRight('0000', noon + MINUTE) && resting(noon + MINUTE + 1))
check('a clock set back never makes the minute longer', !resting(noon) && await isRight('2580', noon) && !resting(noon))
check('nothing opens by itself unless you say you forgot', !opensAt(noon))
forgot(noon)
check('a forgotten PIN opens a day later', opensAt(noon + 5) === noon + DAY && isSet())
check('wrong tries don’t stop the wait, and the right PIN calls it off', !await isRight('0000', noon) && opensAt(noon) === noon + DAY && await isRight('2580', noon) && !opensAt(noon))
forgot(noon)
check('a clock set back lets you ask again', !opensAt(noon - 1))
check('no PIN in a backup, so none comes along to a new phone', !(await (await backupFile()).text()).includes('scrambled'))
stepOut(noon)
check('a minute away is free, and no more', justHere(noon) && justHere(noon + MINUTE - 1) && !justHere(noon + MINUTE) && !justHere(noon - 1))
turnOff()
check('turning it off forgets it', !isSet() && !localStorage.kept.size)
localStorage.setItem('daybook-pin', '{broken')
check('a damaged PIN is no PIN, so it can’t shut you out', !isSet() && await setPin('1111') && await isRight('1111'))
own('localStorage', { getItem: () => null, setItem() { throw new Error('Full') }, removeItem() {} })
check('a phone that can’t keep a PIN says so', await setPin('1111') === false)

// Every file the app needs is on the offline list
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8')
const listed = new Function('self', `${sw.slice(0, sw.indexOf('// Each version'))}; return FILES`)({}).slice(1), folder = f => readdirSync(new URL(`../${f}`, import.meta.url)).filter(n => !n.endsWith('.txt')).map(n => `${f}/${n}`)
check('works offline', ['js', 'art', 'css', 'fonts', 'icons'].flatMap(folder).every(f => listed.includes(f)) && listed.every(f => existsSync(new URL('../' + f, import.meta.url))))

// The offline files come back whole after something else clears them
let noSignal = false
const offline = new Map(), heard = {}, fetched = []
const cache = { keys: async () => [...offline.keys()], match: async r => offline.get(r.url), addAll: async all => { if (noSignal) throw new Error('No signal'); all.forEach(r => { fetched.push(r); offline.set(r.url, 'kept') }) } }
new Function('self', 'caches', 'location', 'Request', 'fetch', sw)({ addEventListener: (name, fn) => { heard[name] = fn } }, { open: async () => cache }, { origin: 'https://a.test' }, class { constructor(url) { this.url = url } }, async () => 'from the server')
const opening = async mode => { const jobs = []; let page; heard.fetch({ request: { method: 'GET', url: 'https://a.test/', mode }, waitUntil: job => jobs.push(job), respondWith: r => { page = r } }); await Promise.all(jobs); return page }
check('opens from the server when the files are gone', await opening('navigate') === 'from the server')
check('and brings every one of them back', offline.size === listed.length + 1)
const brought = fetched.length
await opening('navigate')
check('but only when some are missing', fetched.length === brought)
offline.clear()
await Promise.all([opening('navigate'), opening('navigate'), opening('navigate')])
check('once, however often you tap', fetched.length === brought * 2)
offline.clear()
noSignal = true
await opening('navigate')
noSignal = false
await opening('navigate')
check('no signal is no trouble, the next opening tries again', offline.size === listed.length + 1)
check('nothing is listed twice, so a full set always counts as full', new Set(listed).size === listed.length)
offline.clear()
await opening('no-cors')
check('and only when you open the app', offline.size === 0)

// Plain words and a way back in, for when the app can't start
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
check('never just a blank page', /<main id="app">[^]*class="page stuck"[^]*<a class="next" href=".\/">[^]*<\/main>/.test(page))

// The page's own security rule refuses inline styles, so one would quietly do nothing.
check('no inline styles', folder('js').every(f => !readFileSync(new URL('../' + f, import.meta.url), 'utf8').includes(' style=')))

console.log(`${passed} passed, ${failed} failed`)
process.exitCode = failed ? 1 : 0
