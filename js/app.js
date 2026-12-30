import { days, erase, keep, load, onSaving, putPhotos, save } from './store.js'
import { addDays, addMonths, calendarDay, longDate, monthName, parse, partOf, period, shortDate, today, weekday } from './dates.js'
import { answer, askAgain, between, changeLater, changeMood, excerpt, gist, hangAgain, keepGoing, lately, newestFirst, PARTS, putBack, search, starred, start, wordsIn } from './journal.js'
import { backupFile, changedSince, handOver, lastBackup, restore } from './backup.js'
import { CLOSER, feelings, felt, large, latest, lighter, MOODS, moodsOf, small, word } from './moods.js'
import { address, fill, forget, takeIn } from './photos.js'
import { NIGHTLY, PRIORITIES, WEEKLY } from './questions.js'
import { makeBooklet } from './booklet.js'
import { makeCollage, MOST } from './collage.js'
import { carried, planWeek, review } from './ahead.js'
import { pond, spirits, yearOfSpirits } from './pond.js'
import { climb, RULES, stand, times } from './climb.js'
import { share } from './share.js'
import { choosePin, guard, removePin, stayInFront } from './lock.js'
import { isSet, stepOut } from './pin.js'
import { awake, nextAnimal, painting, unpainted } from './brush.js'
import { LENGTHS, quoteFor, ring, wakeBell } from './sit.js'
import { askedOn, due, end, ENDINGS, JAR_MOODS, reply, score, seal, sealAgain } from './jar.js'
import { backThen, chapters, closest, ENOUGH, heavy, lastTime, often, sitting as compare } from './story.js'
import { count, DRINKS, saying, tally, total } from './tea.js'
import { answered, asked, blank, did, HABITS, HOURS, inHours, logged, noToTheRest, slept, tapHabit, tapHour } from './habits.js'
import { reborn } from './reborn.js'
import { scripture } from './faith.js'
import { says, SPIRITS } from './spirits.js'
import { ENOUGH as EACH, patterns } from './patterns.js'
import { allBadges, isBad, justEarned, nameOf, RINGS } from './badges.js'

const $ = (selector, root = document) => root.querySelector(selector)
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const plural = (n, one, many = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`

// Where you are: which screen, which day and part of it, the list you came from, the questions you waved off, what you've
// unfolded, which mood or pictures you're picking, whether your words are safe yet, and which page and month you're looking back on.
const ui = { view: 'day', date: today(), opened: today(), part: '', from: null, skipped: [], unfolded: new Set(), picking: '', picks: null, saving: 'saved', tab: 'days', month: today().slice(0, 7), chapter: -1, query: '', stars: false, book: period('month', today()) }

function show(view, change = {}) {
  $('#sheet').close() // a question about the last page has no place on this one
  Object.assign(ui, { view, picking: '', picks: null }, change)
  forget()
  render()
  scrollTo(0, 0)
  const bird = $('.hummingbird')
  bird?.replaceWith(bird.cloneNode()) // a new one, so it comes flying in again
}

const openDay = date => show('day', { date, skipped: [], unfolded: new Set() })

// Undo may come from another day or page by now. It goes back to its own, and stays put if that's where you are.
function undone(day) {
  save(day)
  ui.view === 'day' && ui.date === day.date ? render() : openDay(day.date)
}

function render() {
  const day = days.get(ui.date)
  document.body.dataset.view = ui.view
  ui.part = partOf()
  $('#app').innerHTML = ui.view === 'back' ? lookBack() : ui.view === 'booklet' ? booklet() : ui.view === 'safe' ? keepSafe() : wayBack() + (day && !ui.picking ? dayPage(day) : moodPage(day))
  fill($('#app'))
  const at = ui.view === 'safe' || ui.view === 'day' && ui.date === today() ? ui.view : 'back'
  document.querySelectorAll('nav [data-act]').forEach(b => b.setAttribute('aria-current', b.dataset.view === at ? 'page' : 'false'))
}

// ---------- A day ----------

const arrows = () => `<div class="arrows"><button data-act="day" data-date="${addDays(ui.date, -1)}" aria-label="The day before">${arrow('M15 5 L8 12 L15 19')}</button>
  <button data-act="day" data-date="${addDays(ui.date, 1)}" aria-label="The day after" ${ui.date >= calendarDay() ? 'disabled' : ''}>${arrow('M9 5 L16 12 L9 19')}</button></div>`
const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`

// Shown on a day you opened from a list.
const wayBack = () => ui.from ? `<button class="quiet back" data-act="back">Back to ${ui.from.name}</button>` : ''

// Each day of the week is named for the moon, fire, water, wood, gold, earth or the sun, stamped here in red.
const heading = () => `<h1>${weekday(ui.date)} <i class="stamp" lang="ja" aria-hidden="true">${'日月火水木金土'[parse(ui.date).getDay()]}</i></h1><p>${longDate(ui.date)}</p>`
const garden = name => `<img class="garden ${name}" src="art/garden-${name}.webp" width="1000" height="600" alt="">`

const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.3 2.6 L14.9 8.9 L21.7 9.3 L16.5 13.8 L18.3 20.6 L12.1 16.9 L6.3 20.8 L7.8 14 L2.5 9.6 L9.4 8.9 Z"/></svg>'

// What midday and the evening are called, what each asks while you're in it, and how you add its mood afterwards.
const PART = {
  later: { name: 'Midday', ask: 'How’s your day going?', add: 'Add a midday mood', felt: 'How did you feel at midday?' },
  evening: { name: 'Evening', ask: 'How’s your evening?', add: 'Add an evening mood', felt: 'How did you feel in the evening?' },
}
const partNow = () => ui.date === today() && { afternoon: 'later', evening: 'evening' }[partOf()]

// Each part of today can have a mood of its own, on top of the page where you'll see it. A day you only just began doesn't ask.
const begun = day => ui.date === today() && partOf(new Date(day.createdAt)) === partOf()
const feltSince = day => partNow() && !begun(day) && !day[partNow()].mood ? `<button class="next add" data-act="change-mood" data-which="${partNow()}">Feeling different now?</button>` : ''

// The mood you came in with, or one you picked later on.
function moodPage(day) {
  const part = PARTS.includes(ui.picking) && ui.picking, picked = (part ? day[part] : day)?.mood
  const late = ui.date === today() && ui.date !== calendarDay(), asks = !day && ui.date === today() || day && begun(day) ? 'What mood are you in?' : 'What mood were you in?'
  return `<header>${heading()}${arrows()}</header>${garden('today')}
    <section class="page">${day ? '' : surprise()}<h2>${!part ? asks : part === partNow() ? 'How do you feel now?' : PART[part].felt}</h2>
      ${day && part !== partNow() ? feltSince(day) : ''}
      ${late ? `<p class="late">It’s past midnight, so this is still ${weekday(ui.date)}. The right arrow starts ${weekday(calendarDay())}.</p>` : ''}
      <div class="moods">${Object.keys(CLOSER).map(m => `<button data-act="mood" data-mood="${m}" ${picked === m ? 'aria-pressed="true"' : ''}>${small(m)}<b aria-hidden="true">${MOODS[m]}</b></button>`).join('')}</div>
      ${day ? '<button class="quiet" data-act="leave-mood">Leave it as it is</button>' : ''}
      ${part && picked ? '<button class="quiet" data-act="mood" data-mood="">Take this mood off</button>' : ''}
      ${day && !part ? '<button class="quiet" data-act="ask-erase">Delete this entry</button>' : ''}
    </section>`
}

const SAVING = { saving: 'Saving…', saved: 'Saved on this phone', failed: 'Not saved. Your phone may be full. Copy your words before you close the app.' }

// How you feel, what this part of the day is for, what came back or came out of it, and the old goat has the last word.
function dayPage(day) {
  const moods = feelings(day), { mood, closer } = latest(day), whose = part => PARTS.find(name => day[name] === part) || 'first', now = ui.date === today()
  return `<header class="hero">${heading()}${arrows()}
      <button class="star" data-act="star" aria-pressed="${day.starred}" aria-label="Star this day">${STAR}</button>
      <button class="mood" data-act="change-mood" data-which="${whose(latest(day))}" aria-label="${MOODS[mood]}. Change your mood">${large(mood)}<b>${MOODS[mood]}${closer && closer !== MOODS[mood] ? `<small>${esc(closer.toLowerCase())}</small>` : ''}</b></button>
      <div class="before">${moods.slice(0, -1).map(part => `<button data-act="change-mood" data-which="${whose(part)}" aria-label="${MOODS[part.mood]} before that. Change it">${small(part.mood)}<small>${esc(word(part).toLowerCase())}, then</small></button>`).join('')}</div></header>
    <section class="page">
      ${feltSince(day)}
      ${now ? '<button class="quiet sit" data-act="sit"><img src="art/enso.webp" width="640" height="640" alt="">Meditate</button>' : ''}
      <div class="cups" id="cups">${cups(day)}</div>
      <div class="pictures" id="pictures">${pictures(day)}</div>
      ${partsOf(day)}
      <label class="next add" id="adding">Add pictures<input type="file" id="add" accept="image/*" multiple></label>
      ${surprise(day)}
      ${echo(day)}
      ${now && JAR_MOODS.includes(mood) ? '<button class="next add" data-act="jar">Put a worry in the jar</button>' : ''}
      ${day.worries.map(w => inTheJar(day, w)).join('')}
      ${day.sits.map(sitting).join('')}
      ${remind()}
      <p class="saved ${ui.saving}" id="saved" role="status">${SAVING[ui.saving]}</p>
      <figure class="master"><img src="art/tea-master.webp" width="600" height="600" alt="An old mountain goat in a robe, holding a cup of tea"><blockquote>${saying({ date: day.date, mood })}</blockquote></figure>
    </section>`
}

// Today opens on the part you're in. The morning folds up at noon, and the check-in waits behind its name until evening,
// unless you've started it. Any other day has all of it open, in order.
function partsOf(day) {
  const closing = nightly(day) + habitsOf(day), holds = part => day[part].mood || day[part].text, folded = part => fold(part, inShort(day, part), since(day, part))
  if (ui.date !== today()) return morning(day) + PARTS.map(part => holds(part) ? since(day, part) : folded(part)).join('') + closing
  const thisMorning = fold('morning', inShort(day, 'morning'), morning(day))
  const night = answered(day.habits) || day.asks.some(a => a.q === NIGHTLY && a.a) ? closing : fold('night', '<b>Nightly check-in</b>', closing)
  return {
    morning: morning(day) + PARTS.filter(holds).map(part => since(day, part)).join('') + night,
    afternoon: since(day, 'later') + thisMorning + (holds('evening') ? since(day, 'evening') : '') + night,
    evening: nightly(day) + since(day, 'evening') + habitsOf(day) + thisMorning + folded('later'),
  }[partOf()]
}

const morning = day => `<div class="check-in" id="sleep">${sleepOf(day)}</div>
  ${day.asks.map((a, i) => a.q === NIGHTLY ? '' : (a.q === PRIORITIES ? lastNight() : '') + box(i, a.q, a.a) + (i === lately(day) ? whatNext(a.a.trim()) : '')).join('')}
  ${box('free', 'Free thought', day.free)}`
const nightly = day => day.asks.map((a, i) => a.q === NIGHTLY ? box(i, a.q, a.a) : '').join('')

// Midday and the evening each have a place of their own to write. One that has passed can still be given its mood.
const since = (day, part) => part === partNow() ? box(part, PART[part].ask, day[part].text)
  : (day[part].mood ? '' : `<button class="next add" data-act="change-mood" data-which="${part}">${PART[part].add}</button>`) + box(part, PART[part].name, day[part].text)

// Waits behind its name. Once you've opened it, it stays open.
const fold = (name, title, inside) => `<details class="fold" data-fold="${name}" ${ui.unfolded.has(name) ? 'open' : ''}><summary>${title}</summary><div class="page">${inside}</div></details>`

// A part of the day with a line for each thing you kept in it.
function inShort(day, part) {
  const all = part === 'morning' ? [day.sleep !== null && `Slept ${inHours(day.sleep)} hours`, ...day.asks.filter(a => a.q !== NIGHTLY).map(a => a.a), day.free] : [day[part].mood && word(day[part]), day[part].text]
  const lines = all.filter(line => line && line.trim()).map(line => line.trim().replace(/\s*\n\s*/g, ', '))
  return `<b>${part === 'morning' ? `This morning${lines.length ? '' : '’s questions'}` : PART[part].name}</b>${lines.map(line => `<span>${esc(line)}</span>`).join('')}`
}

// A faint line above today's priorities, when there's something to carry.
function lastNight() {
  const it = ui.date === today() && carried(days, today())
  return it ? `<p class="carried">${it.when}: “${esc(it.text)}”</p>` : ''
}

const whatNext = answered => `<button class="next" data-act="keep-going" ${answered ? '' : 'hidden'}>Help me keep going</button>
  <button class="quiet" data-act="another" ${answered ? 'hidden' : ''}>Ask me something else</button>`

const minutes = n => plural(n, 'minute')
const sitting = s => `<figure class="sat">${s.spirit ? awake(s.spirit) : '<img src="art/enso.webp" width="640" height="640" alt="">'}<figcaption><b>Meditated for ${minutes(s.minutes)}</b><q>${esc(s.quote)}</q><cite>${esc(s.by)}</cite></figcaption></figure>`

// One thing at most comes back by itself, and only on today's page: a worry whose month is up, if today isn't a hard
// day, or else what you wrote a year, a month or a week ago.
function surprise(day) {
  if (ui.date !== today() || askedOn(days, today())) return ''
  const ripe = (!day || lighter(day)) && due(days, today()), back = backThen(days, today())
  return ripe ? jarred(ripe, 'The jar is rattling', `A worry from ${shortDate(ripe.day.date)} wants out.`) : back ? entry(back.day, { name: back.when }) : ''
}

// A sealed worry shows only its jar. The words are one tap away, any time.
const jarred = ({ day, worry }, name, text) => `<button class="sat" data-act="open-worry" data-date="${day.date}" data-at="${worry.at}">${JAR}<span><b>${name}</b>${text}</span></button>`
const JAR = '<img src="art/jar.webp" width="240" height="240" alt="">'
const worryOf = (date, at) => days.get(date).worries.find(w => w.at === Number(at))
const inTheJar = (day, w) => w.ended ? `<figure class="sat">${JAR}<figcaption><b>${ENDINGS[w.ended][1]}</b><q>${esc(w.text)}</q></figcaption></figure>`
  : jarred({ day, worry: w }, 'A worry in the jar', `Sealed until ${shortDate(w.opens)}.`)

// The last time you felt this.
function echo(day) {
  const last = lastTime(days, day)
  return last ? `<div class="echo"><h2>The last time you ${esc(last.name)}</h2>${entry(last.then)}${last.after ? `<p>${esc(last.after)}</p>` : ''}</div>` : ''
}

const pictures = day => day.photos.map((p, i) => `<button data-act="look" data-at="${i}" aria-label="Picture ${i + 1}"><img data-photo="${p.id}" data-size="large" width="${p.w}" height="${p.h}" alt=""></button>`).join('')

const cups = day => Object.keys(DRINKS).map(kind => {
  const n = day.drinks[kind] || 0, name = DRINKS[kind][0]
  return `<div><button data-act="drink" data-kind="${kind}" data-by="1" aria-label="Add one ${name}. ${count(kind, n)} so far"><img src="art/drink-${kind}.webp" width="240" height="240" alt=""><b>${name[0].toUpperCase() + name.slice(1)}</b>${n ? `<i class="stamp">${n}</i>` : ''}</button>
    ${n ? `<button class="less" data-act="drink" data-kind="${kind}" data-by="-1" aria-label="Take one ${name} away">−</button>` : ''}</div>`
}).join('')

// Sleep in the morning and habits at night. The words underneath say what the next tap does.
const sleepOf = ({ sleep }) => `<h2>Hours slept ${ui.date === today() ? 'last night' : 'the night before'}</h2>
  <div class="hours">${HOURS.map(hour => hourButton(hour, sleep)).join('')}</div>
  <p>${sleep ? `${inHours(sleep)} hours. Tap again ${sleep % 1 ? 'to clear it' : `for ${inHours(sleep + .5)}`}.` : 'Tap one, or skip it.'}</p>`

const habitsOf = day => `<div class="check-in" id="habits">${checkIn(day)}</div>`

// A habit you just answered may answer back.
function checkIn(day, tapped) {
  const { habits } = day, left = blank(habits).length, asleep = heavy(day)
  return `<h2>Any of these ${ui.date === today() ? 'today' : 'that day'}?</h2>
    <div class="habits">${asked(habits).map(kind => habitButton(kind, habits[kind], asleep)).join('')}</div>
    ${!asleep && habits[tapped] !== undefined ? `<p class="says" role="status"><b>${SPIRITS[tapped].name}:</b> ${says(day, tapped)}</p>` : ''}
    ${left ? `<div class="rest"><p>One tap for yes, two for no.</p><button class="quiet" data-act="rest">${answered(habits) ? 'No to the rest' : 'None of these'}</button></div>` : ''}`
}

function hourButton(hour, sleep) {
  const picked = Math.floor(sleep) === hour, hours = inHours(picked ? sleep : hour)
  return `<button data-act="slept" data-hour="${hour}" aria-pressed="${picked}" aria-label="${hours} hours">${hours}</button>`
}

function habitButton(kind, answer, asleep) {
  const [name] = HABITS[kind], said = answer === undefined ? '' : answer ? 'yes' : 'no'
  return `<button data-act="habit" data-kind="${kind}" class="${said}" aria-label="${name}: ${said || 'blank'}"><img src="art/${answer && !asleep ? 'spirit' : 'habit'}-${kind}.webp" width="240" height="240" alt=""><b>${name}</b>${said && `<i class="stamp">${said}</i>`}</button>`
}

// The copy in data-text is what makes the box grow with your words, with no measuring and no jumping.
const box = (name, question, text) => `<div class="box ${name === 0 ? 'first' : name}"><label for="box-${name}">${esc(question)}</label>
  <div class="grow" data-text="${esc(text)}"><textarea id="box-${name}" data-box="${name}" rows="2" placeholder="${name === 'free' ? 'Anything else, or nothing at all' : question === PRIORITIES ? 'One on each line' : 'One line is plenty. Type it or say it'}">
${esc(text)}</textarea></div></div>`

const remind = () => changedSince(lastBackup()) >= 7 ? `<div class="note"><p>${plural(changedSince(lastBackup()), 'day')} not backed up yet.</p><button data-act="back-up">Back up</button></div>` : ''

const kept = day => [day.sleep !== null && `slept ${inHours(day.sleep)} hours`, ...Object.keys(HABITS).filter(kind => day.habits[kind]).map(kind => HABITS[kind][1]), day.sits.length && 'meditated'].filter(Boolean).join(', ')

// The day's mood, with the later ones looking over its shoulder.
const faces = day => `<span class="faces">${moodsOf(day).map(small).join('')}</span>`

// A day in brief: how it felt, a line of yours, and what else you kept. A tap opens all of it.
const entry = (day, { query, name = shortDate(day.date) } = {}) => `<button class="entry" data-act="day" data-date="${day.date}">${faces(day)}
  <span><b>${name}, ${esc(felt(day).toLowerCase())}${day.starred ? STAR : ''}</b>${esc(query ? excerpt(day, query) : gist(day))}<small>${kept(day)}</small></span>${day.photos.length ? `<img data-photo="${day.photos[0].id}" data-size="small" alt="">` : ''}</button>`

function type(el) {
  const box = el.dataset.box, was = days.get(ui.date), day = answer(was, box, el.value), more = Boolean(day.asks[lately(day)].a.trim())
  el.parentNode.dataset.text = el.value
  save(day)
  $('[data-act=keep-going]').hidden = !more
  $('[data-act=another]').hidden = more
  if (!el.value && wordsIn(was, box).length > 40) toast('That cleared the whole answer.', () => undone(putBack(days.get(day.date), was, box)))
}
function plan(el) {
  el.parentNode.dataset.text = el.value
  const all = chapters(days)
  save(planWeek(all.at(ui.chapter < 0 ? opensOn(all) : ui.chapter).days, el.value))
}

async function addPictures(input) {
  const date = ui.date, files = [...input.files]
  $('#adding').firstChild.textContent = files.length === 1 ? 'Adding your picture…' : `Adding ${files.length} pictures…`
  let missed = 0
  document.body.classList.add('busy')
  for (const file of files) {
    try {
      const { w, h, ...photo } = await takeIn(file)
      await putPhotos([photo])
      const day = days.get(date)
      if (day) await save({ ...day, photos: [...day.photos, { id: photo.id, w, h }] })
    } catch { missed++ }
  }
  if (ui.view === 'day' && ui.date === date && $('#pictures')) {
    $('#adding').firstChild.textContent = 'Add pictures'
    $('#pictures').innerHTML = pictures(days.get(date))
    fill($('#pictures'))
    if (!document.body.classList.contains('typing')) $('#pictures').scrollIntoView({ block: 'center' })
  }
  input.value = ''
  document.body.classList.remove('busy')
  if (missed) toast(`${plural(missed, 'picture')} couldn’t be added. Your phone may be full, or that kind of picture won’t open here.`)
}

// ---------- Sitting quietly ----------

// The brush paints an animal as the minutes pass. The time comes from the clock, so a paused phone can't stretch it.
let sit, screen
const stayAwake = async () => { try { screen = await navigator.wakeLock?.request('screen') } catch {} }

const everySit = () => [...days.values()].flatMap(day => day.sits)

function beginSitting(length) {
  sit = { date: ui.date, length, start: Date.now(), animal: nextAnimal(everySit(), length) }
  wakeBell().then(ring)
  stayAwake()
  sheet(`${painting(sit.animal)}<p id="left"></p><button class="quiet" data-act="end-sit">End early</button>`, `sitting for-${length}`)
  sit.clock = setInterval(tick, 500)
  tick()
}

function tick() {
  const passed = (Date.now() - sit.start) / 60000
  unpainted(sit.animal, passed / sit.length).forEach((left, i) => $(`#stroke-${i}`).style.strokeDashoffset = left)
  $('#left').textContent = minutes(Math.max(1, Math.ceil(sit.length - passed)))
  if (passed >= sit.length) finishSitting(sit.length)
}

// Anything over a minute counts, even when you stop early. Only a whole sitting wakes the animal.
function finishSitting(length) {
  const { date, start, clock, animal, length: meant } = sit, whole = length === meant, done = length / meant, day = days.get(date)
  sit = null
  clearInterval(clock)
  screen?.release()
  if (!length || !day) return actions.close()
  ring()
  const [quote, by] = quoteFor(everySit().length)
  save({ ...day, sits: [...day.sits, { at: start, minutes: length, quote, by, ...(whole && { spirit: animal }) }] })
  render()
  sheet(`${whole ? awake(animal) : painting(animal, done)}<p>${minutes(length)}</p><blockquote>${esc(quote)}<cite>${esc(by)}</cite></blockquote><button class="next" data-act="close">Back to my day</button>`, `sitting for-${meant}`)
}

// ---------- Looking back ----------

// Five pages under one painting: every day, every picture, your numbers, your story, and what you've earned.
const TABS = { days: ['Days', everyDay], pictures: ['Photos', wall], numbers: ['Numbers', numbers], story: ['Story', story], badges: ['Badges', shelf] }

function lookBack() {
  return `<header><h1>Look back</h1><p>${plural(days.size, 'day')} written</p></header>${garden('back')}
    <section class="page"><div class="choices books">${Object.keys(TABS).map(t => `<button data-act="tab" data-tab="${t}" aria-pressed="${ui.tab === t}">${TABS[t][0]}</button>`).join('')}</div>
      ${TABS[ui.tab][1]()}</section>`
}

function everyDay() {
  return `<div class="find"><input type="search" id="search" placeholder="Search your days" aria-label="Search your days" autocomplete="off" value="${esc(ui.query)}">
      <button class="star" data-act="stars" aria-pressed="${ui.stars}" aria-label="Only starred days">${STAR}</button></div>
    <div class="page" id="found">${results()}</div>`
}

const results = () => ui.query.trim() ? found(search(days, ui.query).filter(day => day.starred || !ui.stars)) : ui.stars ? favorites() : month()
const found = list => list.length ? `<p>${plural(list.length, 'day')} found</p>${list.slice(0, 100).map(d => entry(d, { query: ui.query })).join('')}${list.length > 100 ? '<p>Showing the newest 100. Add a word to narrow it down.</p>' : ''}` : `<p>Nothing mentions “${esc(ui.query.trim())}”.</p>`

const NO_STARS = 'No stars yet. Open a day you loved and tap the star beside its painting.'
function favorites() {
  const list = starred(days).reverse()
  return list.length ? `<div class="month"><h2>${plural(list.length, 'starred day')}</h2><button class="quiet" data-act="show" data-view="booklet" data-kind="stars">Make a booklet</button></div>${list.map(d => entry(d)).join('')}`
    : `<p>${NO_STARS}</p>`
}

const written = () => newestFirst(days).filter(d => d.date.startsWith(ui.month))
const monthBar = () => `<div class="month"><h2>${monthName(ui.month)}</h2><div class="arrows"><button data-act="month" data-by="-1" aria-label="The month before">${arrow('M15 5 L8 12 L15 19')}</button>
  <button data-act="month" data-by="1" aria-label="The month after" ${ui.month >= calendarDay().slice(0, 7) ? 'disabled' : ''}>${arrow('M9 5 L16 12 L9 19')}</button></div></div>`

function month() {
  const first = ui.month + '-01', blanks = parse(first).getDay(), count = parse(addMonths(ui.month, 1) + '-01').getTime() - 1
  const dates = Array.from({ length: new Date(count).getDate() }, (_, i) => addDays(first, i))
  return `${monthBar()}
    <div class="calendar">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<i aria-hidden="true">${d}</i>`).join('')}${'<span></span>'.repeat(blanks)}${dates.map(square).join('')}</div>
    ${written().map(d => entry(d)).join('') || '<p>Nothing written this month. Tap any day to fill it in.</p>'}`
}

// ---------- Your pictures ----------

// Every picture on one wall, newest first. A tap opens its day, or while you're making a collage, picks it.
function wall() {
  const list = newestFirst(days).filter(day => day.photos.length), months = [...new Set(list.map(day => day.date.slice(0, 7)))]
  if (!list.length) return '<p>No pictures yet. Add one to any day and it hangs here.</p>'
  const hung = month => list.filter(day => day.date.startsWith(month)).flatMap(day => day.photos.map(p => `<button data-act="${ui.picks ? 'pick' : 'day'}" data-date="${day.date}" data-id="${p.id}" aria-label="Picture from ${shortDate(day.date)}"><img data-photo="${p.id}" data-size="small" alt=""><i class="stamp"></i></button>`)).join('')
  return `<div class="month"><p>${plural(list.reduce((n, day) => n + day.photos.length, 0), 'picture')}</p><button class="quiet" data-act="picking">${ui.picks ? 'Never mind' : 'Make a collage'}</button></div>
    ${months.map(month => `<h2>${monthName(month)}</h2><div class="wall">${hung(month)}</div>`).join('')}
    ${ui.picks ? '<button class="next picked" data-act="collage" disabled></button>' : ''}`
}

const invite = () => ui.picks.length < 2 ? `Pick 2 to ${MOST} pictures` : `Make it with these ${ui.picks.length}`
function showPicks() {
  document.querySelectorAll('.wall button').forEach(b => { const n = ui.picks.indexOf(b.dataset.id) + 1; b.setAttribute('aria-pressed', n > 0); $('.stamp', b).textContent = n || '' })
  $('.picked').textContent = invite()
  $('.picked').disabled = ui.picks.length < 2
}

// ---------- Your numbers ----------

function numbers() {
  if (!days.size) return '<p>Write your first day and your numbers start here.</p>'
  const list = written()
  return `${mountain()}${monthBar()}${gathering()}
    ${list.length ? `<div class="figures">${figures(list)}</div><h2>Your moods</h2>${tallied(often(list))}${cameBack(list)}` : '<p>Nothing written this month.</p>'}
    ${mind()}${jarScore()}`
}

// A painting, a number and what it counts. Nothing shows when there's nothing to count.
const figure = (picture, n, name, more = '') => n ? `<div><img src="art/${picture}.webp" width="240" height="240" alt=""><b>${n}</b>${name}${more && `<small>${more}</small>`}</div>` : ''

function figures(list) {
  const drinks = total(list), sat = list.flatMap(d => d.sits), hours = slept(list), named = (n, one, many) => n === 1 ? one : many
  return [
    figure('pages', list.length, named(list.length, 'day written', 'days written')),
    figure('enso', sat.length, named(sat.length, 'meditation', 'meditations'), minutes(sat.reduce((n, s) => n + s.minutes, 0))),
    ...Object.keys(DRINKS).map(kind => figure('drink-' + kind, drinks[kind], named(drinks[kind], ...DRINKS[kind]))),
    figure('habit-sleep', hours && inHours(hours), 'hours a night'),
    ...Object.keys(HABITS).map(kind => { const n = did(list, kind); return figure('habit-' + kind, n, `${named(n, 'day', 'days')} you ${HABITS[kind][1]}`) }),
  ].join('')
}

function cameBack(list) {
  const words = closest(list).filter(c => c.n > 1).slice(0, 5)
  return words.length ? `<p class="late">Words you came back to: ${esc(words.map(c => `${c.word.toLowerCase()} ${c.n}`).join(', '))}.</p>` : ''
}

// The month's own pond, and under it who came in each month of its year. December opens the whole year.
function gathering() {
  const all = [...days.values()], here = spirits(written()), n = here.length, now = ui.month === today().slice(0, 7), year = ui.month.slice(0, 4), months = yearOfSpirits(all, year)
  const told = !now ? `${plural(n, 'spirit')} came to this pond.` : n ? `${plural(n, 'spirit')} here so far this month. Meditate to the end and another moves in.` : 'A fresh pond for a new month. Meditate to the end and a spirit moves in. The arrows bring back the old ones.'
  return `${n || now && spirits(all).length ? `<div>${pond(here)}<p class="late">${told}</p></div>` : ''}
    ${months.length ? `<details class="year" ${ui.month.endsWith('12') ? 'open' : ''}><summary>All the spirits of ${year}</summary>
      <p>${plural(months.reduce((sum, m) => sum + m.n, 0), 'spirit')} in ${plural(months.length, 'month')}. Tap a month to see its pond.</p>${months.map(cameIn).join('')}</details>` : ''}`
}
const cameIn = ({ month, n, kinds }) => `<button data-act="month" data-to="${month}" aria-label="${monthName(month)}, ${plural(n, 'spirit')}"><b>${monthName(month).split(' ')[0]}</b><span class="tallied">${kinds.map(kind => `<span>${awake(kind.animal)}${kind.n}</span>`).join('')}</span></button>`

const jarScore = () => { const text = score(days); return text && `<h2>The worry jar</h2><div class="sat">${JAR}<p>${text}</p></div>` }

const tallied = moods => `<div class="tallied">${moods.map(m => `<span>${small(m.mood)}${m.n}</span>`).join('')}</div>`

// The climber who never gets to the top.
function mountain() {
  const now = climb(days, today())
  if (!now) return ''
  const { height, streak, change, top } = now, { x, y, left, size } = stand(now), wide = 95 / size, n = step => step.toLocaleString('en-US')
  const counted = days.has(today()) ? times(streak) : 1
  const lately = days.has(today()) ? change > 0 && `Up ${change} today.` : change < 0 && `He slid back ${-change} overnight.`
  return `<figure class="climb"><svg viewBox="0 0 1000 1000" width="${size * 100}%" role="img" aria-label="A small traveler on a mountain trail"><image href="art/mountain.webp" width="1000" height="1000"/><image href="art/climber.webp" x="${x - wide / 2}" y="${y - wide * 1.27}" width="${wide}" height="${wide * 1.385}"${left ? ` transform="matrix(-1 0 0 1 ${2 * x} 0)"` : ''}/></svg>
    <figcaption><b>${n(height)} steps up</b><p>${[lately, streak > 1 && `${streak} days in a row${counted > 1 ? `, so today counted ${counted === 2 ? 'double' : 'triple'}` : ''}.`, top - height === RULES.short && `The top is ${RULES.short} steps away.`].filter(Boolean).join(' ')}</p>
    <details><summary>How he climbs</summary><p>An entry takes him ${RULES.entry} steps up. Each day in a row adds one more, up to ${RULES.streak}, and meditating adds ${RULES.meditation}. Every 5th day in a row counts double and every 10th triple. Every night he slides back ${RULES.slide}.</p><p>The top is at ${n(top)} now. ${RULES.summit} days in a row bring him within ${RULES.short} steps of it, and then the mountain grows.</p></details></figcaption></figure>`
}

function square(date) {
  const day = days.get(date), number = Number(date.slice(8)), label = `${shortDate(date)}${day ? ', ' + felt(day) : ''}${day?.sits.length ? ', meditated' : ''}`
  return `<button data-act="day" data-date="${date}" aria-label="${label}" ${day ? 'data-day' : ''} ${date > calendarDay() ? 'disabled' : ''} ${date === today() ? 'class="now"' : ''}>${day ? faces(day) : number}${day?.sits.length ? `<img class="ring" src="art/enso.webp" alt="">` : ''}</button>`
}

// ---------- Your badges ----------

// A ring for how long, with the habit's spirit in it. A bad habit's is asleep, which is the point.
const medal = ({ kind, ring, on }) => `<div class="medal ${on ? '' : 'yet'}" role="img" aria-label="${nameOf(kind)}, ${RINGS[ring][0]}: ${on ? `earned ${shortDate(on)}` : 'not yet'}"><img src="art/badge-${ring}.webp" width="240" height="240" alt=""><img src="art/${on && !isBad(kind) ? 'spirit' : 'habit'}-${kind}.webp" width="240" height="240" alt=""></div>`

function shelf() {
  const all = allBadges(days, today()), earned = all.flatMap(b => b.earned)
  return `<div><p>${earned.filter(b => b.on).length} of ${plural(earned.length, 'badge')} earned</p>
      <details><summary>How to earn them</summary><p>Answer yes every day to the good ones, and no every day to smoking and junk. Any day can start a streak.</p><p>A blank day ends it, but you can open that day and fill it in. A badge stays yours when the streak is over.</p></details></div>
    ${all.map(streakOf).join('')}`
}

function streakOf({ kind, earned, streak, next }) {
  const said = !streak ? `Starts with a ${isBad(kind) ? 'no' : 'yes'}.` : `${streak}-day streak.${next ? ` ${next.left} more for ${RINGS[next.ring][0]}.` : ''}`
  return `<div class="streak ${isBad(kind) ? 'long' : ''}"><div><h3>${nameOf(kind)}</h3><p>${said}</p></div><div class="medals">${earned.map(b => `<figure>${medal(b)}<figcaption>${RINGS[b.ring][0]}</figcaption></figure>`).join('')}</div></div>`
}

const cheer = won => sheet(`${won.map(b => `${medal(b)}<h2>${nameOf(b.kind)}, ${RINGS[b.ring][0]}</h2>`).join('')}
  <p>${won.length > 1 ? 'You earned these. They’re' : 'You earned this. It’s'} in Look back, under Badges.</p><button class="next" data-act="close">Back to my day</button>`, 'won')

// ---------- Your story ----------

function story() {
  const all = chapters(days), c = all.at(ui.chapter < 0 ? opensOn(all) : ui.chapter), at = all.length && c.number - 1
  if (!c) return '<p>Write your first day and your story starts here.</p>'
  return `<div class="month"><p>Chapter ${c.number} of ${all.length}<br>${c.dates}</p><div class="arrows"><button data-act="read" data-to="${at - 1}" aria-label="The chapter before" ${at ? '' : 'disabled'}>${arrow('M15 5 L8 12 L15 19')}</button>
      <button data-act="read" data-to="${at + 1}" aria-label="The next chapter" ${at < all.length - 1 ? '' : 'disabled'}>${arrow('M9 5 L16 12 L9 19')}</button></div></div>
    <article class="chapter">${large(c.mood)}<h2>${c.name}</h2>
      ${c.days.map(d => entry(d, { name: weekday(d.date) })).join('')}
      ${c.count ? `<p>${c.count}.</p>` : ''}${c.told ? `<p>${c.told}</p>` : ''}${ending(c)}${verse(scripture(all, today()).get(c.from))}</article>
    ${sunday(review(all, c, today()))}
    ${together()}
    <button class="next add" data-act="show" data-view="booklet">Make a booklet</button>`
}

// The story opens on the latest chapter, and on a Sunday on the week that just ended.
const opensOn = all => parse(today()).getDay() ? -1 : all.findLastIndex(c => c.to < today())

// The week, looked over. It's folded away, except while it waits for next week's one thing.
const sunday = week => week ? `<details class="review" ${week.asking && !week.plan ? 'open' : ''}><summary>Sunday review</summary>
    ${week.picked ? `<p>Your one thing was: “${esc(week.picked)}”</p>` : ''}
    ${week.told.map(d => `<div><b>${weekday(d.date)}</b>${d.set.length ? `<ul>${d.set.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}${d.night ? `<p>${esc(d.night)}</p>` : ''}</div>`).join('')}
    ${week.asking ? box('week', WEEKLY, week.plan) : week.plan ? `<p>For the next week: “${esc(week.plan)}”</p>` : ''}</details>` : ''

// How a finished week ends: with what you came back as.
function ending(chapter) {
  const { name, text } = reborn(chapter, today()) || {}
  return name ? `<figure class="sat"><img src="art/egg.webp" width="240" height="240" alt=""><figcaption><b>${name}</b>${text}</figcaption></figure>` : text ? `<p>${text}</p>` : ''
}

// And with what the garden folk made of it.
const verse = found => found ? `<figure class="sat"><img src="art/spirit-${found.spirit}.webp" width="240" height="240" alt=""><figcaption>${found.text}<cite>${found.by}</cite></figcaption></figure>` : ''

// What tends to go together, each with a day of yours that shows it.
function together() {
  const { found, ready, started } = patterns(days)
  if (!found.length && !started) return ''
  const note = found.length ? 'These are patterns in your days. They can’t say which one led to the other.'
    : ready ? 'Nothing stands out so far. Your story will say so when something does.'
    : `Your story will point out what tends to go together once it has ${EACH} days with something and ${EACH} without. Days you leave blank don’t count either way.`
  return `<div class="together"><h2>What goes together</h2>
    ${found.map(p => `<div><h3>${p.name}</h3><p>${p.text}</p>${p.example ? entry(p.example) : ''}</div>`).join('')}
    <p class="late">${note}</p></div>`
}

function mind() {
  const { sat, not, ready } = compare(days)
  if (!sat.days) return ''
  const group = (name, g) => `<div class="group"><b>${name}</b><p>${g.lighter} of ${g.days} were happy, grateful, calm, okay or fired up</p>${tallied(g.often)}</div>`
  return `<h2>Meditation and your moods</h2>${ready ? `${group('Days you meditated', sat)}${group('Days you didn’t', not)}<p class="late">This counts every day since you first meditated. It can’t say which one led to the other.</p>`
    : `<p>So far you’ve meditated on ${plural(sat.days, 'day')} and not on ${not.days}. With ${ENOUGH} of each, you’ll see your moods side by side here.</p>`}`
}

// ---------- Booklets ----------

// A booklet holds a stretch of days, or the ones you starred.
const bookOf = (kind, date) => kind === 'stars' ? { kind, title: 'Starred days' } : period(kind, date)
const inBook = () => ui.book.kind === 'stars' ? starred(days) : between(days, ui.book)
const BOOKS = { week: 'Week', month: 'Month', year: 'Year', stars: 'Starred' }

function booklet() {
  const list = inBook(), count = list.reduce((n, d) => n + d.photos.length, 0)
  return `<header><h1>Make a booklet</h1><p>Your days as a small book to keep or print</p></header>
    <section class="page">
      <div class="choices books">${Object.keys(BOOKS).map(k => `<button data-act="kind" data-kind="${k}" aria-pressed="${ui.book.kind === k}">${BOOKS[k]}</button>`).join('')}</div>
      <div class="month"><h2>${ui.book.title}</h2>${ui.book.kind === 'stars' ? '' : `<div class="arrows"><button data-act="turn" data-to="${addDays(ui.book.from, -1)}" aria-label="Earlier">${arrow('M15 5 L8 12 L15 19')}</button>
        <button data-act="turn" data-to="${addDays(ui.book.to, 1)}" aria-label="Later" ${ui.book.to >= calendarDay() ? 'disabled' : ''}>${arrow('M9 5 L16 12 L9 19')}</button></div>`}</div>
      <p>${list.length ? `${plural(list.length, 'day')}${count ? ` and ${plural(count, 'picture')}` : ''}, in order, with a cover.` : ui.book.kind === 'stars' ? NO_STARS : 'Nothing written here yet.'}</p>
      ${list.length ? '<button class="next" data-act="make">Make it</button>' : ''}
      ${list.map(d => entry(d)).join('')}
    </section>`
}

// ---------- Keeping it safe ----------

function keepSafe() {
  const last = lastBackup(), installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches
  return `<header><h1>Keep it safe</h1><p>${last ? `Last backup ${shortDate(calendarDay(new Date(last)))}` : 'No backup yet'}</p></header>${garden('safe')}
    <section class="page">
      ${installed ? '' : '<h2>Add it to your home screen first</h2><p>In Safari, tap Share, then Add to Home Screen. Write in that one: it keeps its own days, apart from the ones you type in Safari.</p>'}
      <h2>Back up</h2>
      <p>Your days and pictures live only on this phone. If you lose the phone or delete the app, they go with it, so save a copy now and then. Anyone who opens the file can read it.</p>
      <button class="next" data-act="back-up">Back up now</button>
      <h2>Restore</h2>
      <p>Adds the days from a backup. Newer words are never replaced by older ones.</p>
      <label class="next">Choose a backup<input type="file" id="restore" accept=".zip,.json,application/zip,application/json"></label>
      <h2>Day or night</h2>
      <div class="choices looks">${Object.keys(look.choices).map(l => `<button data-act="dress" data-look="${l}" aria-pressed="${look.chosen === l}">${look.choices[l]}</button>`).join('')}</div>
      <h2>Open it with a PIN</h2>
      <p>${isSet() ? 'It’s on. The app asks' : 'If you like, the app can ask'} for 4 numbers when you open it, or when you come back after a minute. It’s a door, not a safe: it keeps out someone who picks up your phone, but not someone who knows how to dig through its storage. Your backups open without it.</p>
      <button class="next add" data-act="pin">${isSet() ? 'Turn off the PIN' : 'Set a PIN'}</button>
      <h2>Who can read it</h2>
      <p>Anyone holding this phone unlocked${isSet() ? ' who knows your PIN' : ''}. The app has no account, no ads and no tracking, and it’s built so that it can’t send your words or pictures anywhere. It leaves out where and when a picture was taken.</p>
      <p>Talking uses Apple’s keyboard, not this app. Depending on your iPhone’s language and settings, Apple may handle the sound on its own servers.</p>
    </section>`
}

async function restoreFrom(input) {
  try {
    const { found, changed } = await restore(input.files[0])
    toast(changed ? `${plural(changed, 'day')} brought back.` : `All ${plural(found, 'day')} in that backup ${found === 1 ? 'was' : 'were'} already here.`)
    render()
  } catch { toast('That file isn’t a WarriorGarden backup, or it couldn’t be read. Nothing changed.') }
  input.value = ''
}

// ---------- Taps ----------

const actions = {
  show: el => {
    ui.from = null
    if (el.dataset.view === 'day') return openDay(today())
    show(el.dataset.view, { query: '', stars: false, book: bookOf(el.dataset.kind || (ui.book.kind === 'stars' ? 'month' : ui.book.kind), ui.month === today().slice(0, 7) ? today() : ui.month + '-01') })
  },
  day: el => {
    if (ui.view !== 'day') ui.from = { view: ui.view, name: ui.view === 'booklet' ? 'your booklet' : `your ${ui.tab}`, y: scrollY }
    openDay(el.dataset.date)
  },
  back: () => {
    const { view, y } = ui.from
    ui.from = null
    show(view)
    scrollTo(0, y)
  },
  tab: el => { Object.assign(ui, { tab: el.dataset.tab, picks: null, chapter: -1, query: '', stars: false }); render(); $(`[data-tab=${ui.tab}]`).focus({ preventScroll: true }) },
  star: el => { const day = days.get(ui.date); save({ ...day, starred: !day.starred }); el.setAttribute('aria-pressed', !day.starred) },
  stars: el => { ui.stars = !ui.stars; el.setAttribute('aria-pressed', ui.stars); $('#found').innerHTML = results(); fill($('#found')) },
  month: ({ dataset: { by, to } }) => { ui.month = to || addMonths(ui.month, Number(by)); render(); if (to) $('.pond').scrollIntoView({ block: 'center' }) },
  mood: el => {
    const day = days.get(ui.date), { mood } = el.dataset, part = PARTS.includes(ui.picking) && ui.picking
    save(part ? changeLater(day, part, mood) : day ? changeMood(days, day, mood) : start(days, ui.date, mood))
    openDay(ui.date)
    if (mood) askCloser(part ? days.get(ui.date)[part] : days.get(ui.date), part)
  },
  'leave-mood': () => openDay(ui.date),
  closer: ({ dataset: { word: closer, part } }) => {
    const day = days.get(ui.date)
    save(part ? { ...day, [part]: { ...day[part], closer } } : { ...day, closer })
    actions.close()
    render()
  },
  drink: ({ dataset: { kind, by } }) => {
    const day = days.get(ui.date), n = (day.drinks[kind] || 0) + Number(by)
    save({ ...day, drinks: { ...day.drinks, [kind]: n } })
    $('#cups').innerHTML = cups(days.get(ui.date))
    $(`#cups [data-kind=${kind}]`).focus()
  },
  slept: ({ dataset: { hour } }) => check({ sleep: tapHour(days.get(ui.date).sleep, Number(hour)) }, `#sleep [data-hour="${hour}"]`),
  habit: ({ dataset: { kind } }) => check({ habits: tapHabit(days.get(ui.date).habits, kind) }, `#habits [data-kind=${kind}]`, kind),
  rest: () => check({ habits: noToTheRest(days.get(ui.date).habits) }, '#habits button'),
  'change-mood': el => { ui.picking = el.dataset.which; render(); scrollTo(0, 0) },
  'keep-going': () => { const day = keepGoing(days, days.get(ui.date)); ui.skipped = []; save(day); render(); $(`#box-${lately(day)}`).focus() },
  another: () => {
    const day = days.get(ui.date)
    ui.skipped.push(day.asks[lately(day)].q)
    save(askAgain(days, day, ui.skipped))
    render()
  },
  'ask-erase': () => {
    const day = days.get(ui.date), more = [day.photos.length && 'its pictures', tally(day.drinks) && 'its drink counts', day.sits.length && 'its meditation', day.worries.length && 'what’s in the jar', logged(day) && 'its sleep and habits'].filter(Boolean)
    sheet(`<h2>Are you sure?</h2><p>This deletes ${shortDate(day.date)}: your words${more.length ? ', ' + more.join(', ') : ''} and the mood. Backups you’ve already saved still have it.</p><button class="next" data-act="erase">Delete it</button><button class="quiet" data-act="close" autofocus>Keep it</button>`)
  },
  erase: () => {
    const day = days.get(ui.date)
    actions.close()
    erase(day.date)
    openDay(day.date)
    toast(`${shortDate(day.date)} is deleted.`, () => { keep([day]); openDay(day.date) })
  },
  look: el => {
    const photo = days.get(ui.date).photos[el.dataset.at]
    sheet(`<img data-photo="${photo.id}" data-size="large" alt=""><div class="sheet-row"><button data-act="remove" data-id="${photo.id}">Remove</button><button data-act="close" autofocus>Close</button></div>`, 'viewer')
  },
  remove: el => {
    const day = days.get(ui.date), at = day.photos.findIndex(p => p.id === el.dataset.id)
    save({ ...day, photos: day.photos.filter((_, i) => i !== at) })
    actions.close()
    render()
    toast('Picture removed.', () => undone(hangAgain(days.get(day.date), day.photos[at], at)))
  },
  picking: () => { ui.picks = ui.picks ? null : []; const y = scrollY; render(); scrollTo(0, y); if (ui.picks) showPicks() },
  pick: ({ dataset: { id } }) => {
    if (ui.picks.length === MOST && !ui.picks.includes(id)) return toast(`${MOST} pictures fill a sheet. Tap one to take it off.`)
    ui.picks = ui.picks.includes(id) ? ui.picks.filter(p => p !== id) : [...ui.picks, id]
    showPicks()
  },
  collage: async el => {
    const all = [...days.values()].flatMap(day => day.photos.map(p => ({ ...p, date: day.date }))), picked = ui.picks.map(id => all.find(p => p.id === id)), months = picked.map(p => p.date.slice(0, 7)).sort()
    const [first, last] = [months[0], months.at(-1)].map(monthName)
    el.disabled = true
    el.textContent = 'Hanging your pictures…'
    try { ready('Your collage is ready', 'It prints sharp up to 8 by 10 inches.', await makeCollage(picked, first === last ? first : `${first} to ${last}`)) }
    catch { toast('Couldn’t make that collage. Try fewer pictures.') }
    if (ui.picks) showPicks()
  },
  read: el => { ui.chapter = Number(el.dataset.to); render() },
  kind: el => { ui.book = bookOf(el.dataset.kind, ui.book.to < today() ? ui.book.to : today()); render() },
  turn: el => { ui.book = period(ui.book.kind, el.dataset.to); render() },
  make: async el => {
    const { title } = ui.book
    el.disabled = true
    try { ready('Your booklet is ready', title, await makeBooklet(inBook(), title, (n, of) => { el.textContent = `Page ${n} of ${of}…` })) }
    catch { toast('Couldn’t make that booklet. Try a shorter stretch.') }
    el.disabled = false
    el.textContent = 'Make it'
  },
  'back-up': async el => {
    const label = el.textContent, at = Date.now()
    el.disabled = true
    el.textContent = 'Gathering your days…'
    try { ready('Your backup is ready', 'Save it to Files, or anywhere that isn’t only this phone.', await backupFile(), at) }
    catch { toast('Couldn’t make the backup. Your phone may be full.') }
    el.disabled = false
    el.textContent = label
  },
  'hand-over': async () => {
    const { file, at } = ui.ready
    try {
      if (!await (at ? handOver(file, at) : share(file))) return
      actions.close()
      if (at) { toast('Backup saved.'); render() }
    } catch { toast('Couldn’t open the share sheet. Try once more.') }
  },
  jar: () => sheet(`${JAR}<h2>What are you worried about?</h2><div class="grow"><textarea id="worry" rows="2" aria-label="Your worry" placeholder="One worry. The jar can take it"></textarea></div>
    <p>It stays shut for a month. Then the jar asks if it happened.</p><button class="next" data-act="seal">Seal it</button><button class="quiet" data-act="close">Not now</button>`, 'jar'),
  seal: () => {
    const day = days.get(ui.date), text = $('#worry').value
    if (!text.trim()) return $('#worry').focus()
    save(seal(day, text))
    actions.close()
    render()
    toast('Sealed. It’s the jar’s problem now.', () => undone({ ...days.get(day.date), worries: day.worries }))
  },
  'open-worry': ({ dataset: { date, at } }) => {
    const { text } = worryOf(date, at)
    const answer = (key, name, look = '') => `<button class="${look}" data-act="end-worry" data-date="${date}" data-at="${at}" data-end="${key}">${name}</button>`
    sheet(`${JAR}<h2>Did it happen?</h2><p>You sealed this on ${shortDate(date)}.</p><blockquote>${esc(text)}</blockquote>
      <div class="choices">${['yes', 'half', 'no'].map(key => answer(key, ENDINGS[key][0])).join('')}${answer('', 'Too soon')}</div>${answer('gone', ENDINGS.gone[0], 'quiet')}`, 'jar')
  },
  'end-worry': ({ dataset: { date, at, end: how } }) => {
    const day = days.get(date), worry = worryOf(date, at)
    save(how ? end(day, worry.at, how, today()) : sealAgain(day, worry.at, today()))
    render()
    sheet(`${JAR}<h2>${reply(how, worry.text)}</h2><p>${score(days)}</p><button class="next" data-act="close">Close the lid</button>`, 'jar')
  },
  pin: () => {
    const y = scrollY, done = told => { render(); scrollTo(0, y); toast(told) }
    isSet() ? removePin(() => done('The PIN is off.')) : choosePin(kept => done(kept ? 'Done. Your journal opens with your PIN now.' : 'Couldn’t keep a PIN on this phone. Nothing changed.'))
  },
  dress: el => { look.choose(el.dataset.look); document.querySelectorAll('[data-look]').forEach(b => b.setAttribute('aria-pressed', b === el)) },
  sit: () => sheet(`<h2>How many minutes?</h2><p>The longer you sit, the bigger the spirit animal.</p><p>A bell rings when you begin and when you’re done, over your own music if it’s playing. With the phone on silent, the bell is silent too. Keep the app open.</p><div class="choices">${LENGTHS.map(n => `<button data-act="begin" data-minutes="${n}" aria-label="${n} minutes">${n}</button>`).join('')}</div><button class="quiet" data-act="close">Not now</button>`, 'lengths'),
  begin: el => { actions.close(); beginSitting(Number(el.dataset.minutes)) },
  'end-sit': () => finishSitting(Math.floor((Date.now() - sit.start) / 60000)),
  close: () => $('#sheet').close(),
}

const askCloser = ({ mood, closer }, part) => sheet(`${small(mood)}<h2>${MOODS[mood]}. Is there a closer word?</h2>
  <div class="choices">${CLOSER[mood].map(word => `<button data-act="closer" data-word="${word}" data-part="${part || ''}" aria-pressed="${closer === word}">${word}</button>`).join('')}</div>
  <button class="quiet" data-act="closer" data-word="" data-part="${part || ''}">Just ${MOODS[mood].toLowerCase()}</button>`, 'closer')

// Keeps a tap on sleep or a habit, and leaves you on the button you tapped.
function check(change, tapped, kind) {
  const before = new Map(days), day = { ...days.get(ui.date), ...change }
  save(day)
  $('#sleep').innerHTML = sleepOf(day)
  $('#habits').innerHTML = checkIn(day, kind)
  $(tapped).focus({ preventScroll: true })
  const won = heavy(day) ? [] : justEarned(before, days, today())
  if (won.length) cheer(won)
}

function sheet(html, name = '') {
  const el = $('#sheet')
  el.className = name
  el.innerHTML = html
  fill(el)
  if (!el.open) { el.showModal(); stayInFront() }
}

// iPhones open the share sheet only right after a tap, so what took a while to make is handed over on the next one.
function ready(title, note, file, at) {
  ui.ready = { file, at }
  sheet(`<h2>${title}</h2>${file.type === 'image/jpeg' ? `<img class="proof" src="${address(file, file)}" alt="">` : ''}<p>${esc(note)}</p><p>${file.size > 1e6 ? `${(file.size / 1e6).toFixed(1)} MB` : 'Under 1 MB'}</p><button class="next" data-act="hand-over">${at ? 'Save it' : 'Save or print'}</button><button class="quiet" data-act="close">Not now</button>`)
}

// The back gesture or the Escape key ends a sitting the same way the button does.
$('#sheet').addEventListener('cancel', e => { if (sit) { e.preventDefault(); actions['end-sit']() } })

let undo, hiding
function toast(message, onUndo) {
  undo = onUndo
  $('#toast').innerHTML = `<span>${esc(message)}</span>${onUndo ? '<button data-act="undo">Undo</button>' : ''}`
  $('#toast').classList.add('on')
  clearTimeout(hiding)
  hiding = setTimeout(() => $('#toast').classList.remove('on'), onUndo ? 9000 : 4500)
}
actions.undo = () => { $('#toast').classList.remove('on'); undo?.(); undo = null }

document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) actions[el.dataset.act](el) })
document.addEventListener('input', e => {
  if (e.target.dataset.box === 'week') plan(e.target)
  else if (e.target.dataset.box) type(e.target)
  else if (e.target.id === 'worry') e.target.parentNode.dataset.text = e.target.value
  else if (e.target.id === 'search') { ui.query = e.target.value; $('#found').innerHTML = results(); fill($('#found')) }
})
document.addEventListener('change', e => {
  if (e.target.id === 'restore' && e.target.files[0]) restoreFrom(e.target)
  if (e.target.id === 'add' && e.target.files.length) addPictures(e.target)
})

document.addEventListener('toggle', ({ target }) => {
  const { fold } = target.dataset
  if (fold) ui.unfolded[target.open ? 'add' : 'delete'](fold)
  if (fold && fold !== 'night') $('summary', target).innerHTML = inShort(days.get(ui.date), fold) // you may have written more in it
}, true)

// The bar at the bottom steps aside while you write.
document.addEventListener('focusin', e => document.body.classList.toggle('typing', e.target.matches('textarea')))
document.addEventListener('focusout', () => document.body.classList.remove('typing'))

onSaving(state => {
  const el = $('#saved')
  ui.saving = state
  if (el) { el.textContent = SAVING[state]; el.className = `saved ${state}` }
})

// Coming back later in the day, today turns to the part you're in, unless you're in the middle of something. Coming back
// tomorrow opens tomorrow, but only if you were on today when you left, and not over a worry you're still writing.
document.addEventListener('visibilitychange', () => {
  if (sit) { if (!document.hidden) { stayAwake(); tick() } return }
  if (document.hidden) return
  if (ui.view === 'day' && ui.date === today() && ui.part !== partOf() && !ui.picking && !document.querySelector('.typing, .busy, dialog[open]')) openDay(ui.date)
  if (ui.opened === today() || $('#sheet[open] #worry')?.value.trim()) return
  if (ui.view === 'day' && ui.date === ui.opened) actions.show({ dataset: { view: 'day' } })
  ui.opened = today()
})

// Starts the page over once a new version is in, but never behind a closed door, over words that aren't saved yet, or while you're in the middle of something.
let waiting = false
function startOver() {
  if (!waiting || sit || ui.saving !== 'saved' || document.querySelector('.typing, .busy, dialog[open], .next:disabled')) return
  stepOut()
  location.reload()
}

guard(told => { if (told) toast(told); startOver() })

try { await load(); openDay(today()) }
catch { $('#app').innerHTML = '<section class="page"><h1>WarriorGarden can’t open its storage</h1><p>Private browsing can cause this. Nothing has been erased.</p><a class="next" href="./">Open it again</a></section>' }

// A new version installs itself while you're using the old one. Coming back to the app looks for one too.
const updates = await navigator.serviceWorker?.register('sw.js').catch(() => {})
let fresh = !navigator.serviceWorker?.controller
navigator.serviceWorker?.addEventListener('controllerchange', () => { waiting = !fresh; fresh = false; startOver() })
document.addEventListener('visibilitychange', () => { if (document.hidden) return; startOver(); updates?.update().catch(() => {}) })
