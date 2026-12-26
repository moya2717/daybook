import { days, erase, keep, load, onSaving, save } from './store.js'
import { addDays, addMonths, calendarDay, longDate, monthName, parse, shortDate, today, weekday } from './dates.js'
import { askAgain, changeMood, excerpt, keepGoing, newestFirst, search, start } from './journal.js'
import { backUp, changedSince, lastBackup, restore } from './backup.js'
import { face, MOODS } from './faces.js'

const $ = (selector, root = document) => root.querySelector(selector)
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const plural = (n, one, many = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`

// Where you are: which screen, which day, the questions you waved off, and which month you're looking back on.
const ui = { view: 'day', date: today(), opened: today(), skipped: [], picking: false, month: today().slice(0, 7), query: '' }

function show(view, change = {}) {
  Object.assign(ui, { view, picking: false }, change)
  render()
  scrollTo(0, 0)
}

const openDay = date => show('day', { date, skipped: [] })

function render() {
  const day = days.get(ui.date)
  $('#app').innerHTML = ui.view === 'back' ? lookBack() : ui.view === 'safe' ? keepSafe() : day && !ui.picking ? dayPage(day) : moodPage(day)
  document.querySelectorAll('nav [data-act]').forEach(b => b.setAttribute('aria-current', b.dataset.view === (ui.view === 'day' && ui.date !== today() ? 'back' : ui.view) ? 'page' : 'false'))
}

// ---------- A day ----------

const arrows = () => `<div class="arrows"><button data-act="day" data-date="${addDays(ui.date, -1)}" aria-label="The day before">${arrow('M15 5 L8 12 L15 19')}</button>
  <button data-act="day" data-date="${addDays(ui.date, 1)}" aria-label="The day after" ${ui.date >= calendarDay() ? 'disabled' : ''}>${arrow('M9 5 L16 12 L9 19')}</button></div>`
const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`

const heading = () => `<h1>${weekday(ui.date)}</h1><p>${longDate(ui.date)}</p>`

function moodPage(day) {
  const late = ui.date === today() && ui.date !== calendarDay()
  return `<header class="ask-mood">${heading()}${arrows()}
      <h2>What mood ${ui.date === today() ? 'are you in' : 'were you in'}?</h2>
      ${late ? `<p class="late">It’s past midnight, so this is still ${weekday(ui.date)}. The right arrow starts ${weekday(calendarDay())}.</p>` : ''}</header>
    <div class="moods">${Object.keys(MOODS).map(m => `<button data-act="mood" data-mood="${m}" ${day?.mood === m ? 'aria-pressed="true"' : ''}>${face(m)}<b aria-hidden="true">${MOODS[m].name}</b></button>`).join('')}</div>`
}

function dayPage(day) {
  const last = day.asks.at(-1)
  return `<header class="hero" data-mood="${day.mood}">${heading()}${arrows()}
      <button class="mood" data-act="change-mood" aria-label="${MOODS[day.mood].name}. Change your mood">${face(day.mood)}<b>${MOODS[day.mood].name}</b></button></header>
    <section class="page" data-mood="${day.mood}">
      ${day.asks.map((a, i) => box(i, a.q, a.a)).join('')}
      <button class="next" data-act="keep-going" ${last.a.trim() ? '' : 'hidden'}>Help me keep going</button>
      <button class="quiet" data-act="another" ${last.a.trim() ? 'hidden' : ''}>Ask me something else</button>
      ${box('free', 'Free thought', day.free)}
      <p class="saved" id="saved" role="status">Saved on this phone</p>
      ${remind()}
      <button class="quiet erase" data-act="erase">Erase this day</button>
    </section>`
}

// The copy in data-text is what makes the box grow with your words, with no measuring and no jumping.
const box = (name, question, text) => `<div class="box ${name}"><label for="box-${name}">${esc(question)}</label>
  <div class="grow" data-text="${esc(text)}"><textarea id="box-${name}" data-box="${name}" rows="2" placeholder="Type, or tap the keyboard’s mic and talk">
${esc(text)}</textarea></div></div>`

const remind = () => changedSince(lastBackup()) >= 7 ? `<div class="note"><p>${plural(changedSince(lastBackup()), 'day')} not backed up yet.</p><button data-act="back-up">Back up</button></div>` : ''

const entry = (day, query) => `<button class="entry" data-act="day" data-date="${day.date}"><span class="chip" data-mood="${day.mood}">${face(day.mood)}</span>
  <span><b>${shortDate(day.date)}</b>${esc(excerpt(day, query) || MOODS[day.mood].name)}</span></button>`

function type(el) {
  const name = el.dataset.box, before = read(name)
  el.parentNode.dataset.text = el.value
  put(name, el.value)
  const more = Boolean(days.get(ui.date).asks.at(-1).a.trim())
  $('[data-act=keep-going]').hidden = !more
  $('[data-act=another]').hidden = more
  if (!el.value && before.length > 40) toast('That cleared the whole answer.', () => { put(name, before); render() })
}
const read = name => name === 'free' ? days.get(ui.date).free : days.get(ui.date).asks[name].a
function put(name, text) {
  const day = days.get(ui.date)
  save(name === 'free' ? { ...day, free: text } : { ...day, asks: day.asks.map((a, i) => i === Number(name) ? { ...a, a: text } : a) })
}

// ---------- Looking back ----------

function lookBack() {
  return `<header class="plain"><h1>Look back</h1><p>${plural(days.size, 'day')} written</p>
      <input type="search" id="search" placeholder="Search your days" aria-label="Search your days" autocomplete="off" value="${esc(ui.query)}"></header>
    <section class="page" id="found">${results()}</section>`
}

const results = () => ui.query.trim() ? found(search(days, ui.query)) : month()
const found = list => list.length ? `<p>${plural(list.length, 'day')} found</p>${list.slice(0, 100).map(d => entry(d, ui.query)).join('')}${list.length > 100 ? '<p>Showing the newest 100. Add a word to narrow it down.</p>' : ''}` : `<p>Nothing mentions “${esc(ui.query.trim())}”.</p>`

function month() {
  const first = ui.month + '-01', blanks = parse(first).getDay(), count = parse(addMonths(ui.month, 1) + '-01').getTime() - 1
  const dates = Array.from({ length: new Date(count).getDate() }, (_, i) => addDays(first, i)), list = newestFirst(days).filter(d => d.date.startsWith(ui.month))
  return `<div class="month"><h2>${monthName(ui.month)}</h2><div class="arrows"><button data-act="month" data-by="-1" aria-label="The month before">${arrow('M15 5 L8 12 L15 19')}</button>
      <button data-act="month" data-by="1" aria-label="The month after" ${ui.month >= calendarDay().slice(0, 7) ? 'disabled' : ''}>${arrow('M9 5 L16 12 L9 19')}</button></div></div>
    <div class="calendar">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<i aria-hidden="true">${d}</i>`).join('')}${'<span></span>'.repeat(blanks)}${dates.map(square).join('')}</div>
    ${list.map(d => entry(d)).join('') || '<p>Nothing written this month. Tap any day to fill it in.</p>'}`
}

function square(date) {
  const day = days.get(date), number = Number(date.slice(8)), label = `${shortDate(date)}${day ? ', ' + MOODS[day.mood].name : ''}`
  return `<button data-act="day" data-date="${date}" aria-label="${label}" ${day ? `data-mood="${day.mood}"` : ''} ${date > calendarDay() ? 'disabled' : ''} ${date === today() ? 'class="now"' : ''}>${day ? face(day.mood) : number}</button>`
}

// ---------- Keeping it safe ----------

function keepSafe() {
  const last = lastBackup(), installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches
  return `<header class="plain"><h1>Keep it safe</h1><p>${last ? `Last backup ${shortDate(calendarDay(new Date(last)))}` : 'No backup yet'}</p></header>
    <section class="page">
      ${installed ? '' : '<h2>Add it to your home screen first</h2><p>In Safari, tap Share, then Add to Home Screen. Write in that one: it keeps its own days, apart from the ones you type in Safari.</p>'}
      <h2>Back up</h2>
      <p>Your days live only on this phone. If you lose the phone or delete the app, they go with it, so save a copy now and then. Anyone who opens the file can read it.</p>
      <button class="next" data-act="back-up">Back up now</button>
      <h2>Restore</h2>
      <p>Adds the days from a backup. Newer words are never replaced by older ones.</p>
      <label class="next">Choose a backup<input type="file" id="restore" accept=".json,application/json"></label>
      <h2>Who can read it</h2>
      <p>Anyone holding this phone unlocked. The app has no account, no ads and no tracking, and it’s built so that it can’t send your words anywhere.</p>
      <p>Talking uses Apple’s keyboard, not this app. Depending on your iPhone’s language and settings, Apple may handle the sound on its own servers.</p>
    </section>`
}

async function restoreFrom(input) {
  try {
    const { found, changed } = await restore(input.files[0])
    toast(changed ? `${plural(changed, 'day')} brought back.` : `All ${plural(found, 'day')} in that backup ${found === 1 ? 'was' : 'were'} already here.`)
    render()
  } catch { toast('That file isn’t a Daybook backup, or it couldn’t be read. Nothing changed.') }
  input.value = ''
}

// ---------- Taps ----------

const actions = {
  show: el => el.dataset.view === 'day' ? openDay(today()) : show(el.dataset.view, el.dataset.view === 'back' ? { query: '' } : {}),
  day: el => openDay(el.dataset.date),
  month: el => { ui.month = addMonths(ui.month, Number(el.dataset.by)); $('#found').innerHTML = results() },
  mood: el => {
    const day = days.get(ui.date), mood = el.dataset.mood
    save(day ? changeMood(days, day, mood) : start(days, ui.date, mood))
    openDay(ui.date)
  },
  'change-mood': () => { ui.picking = true; render(); scrollTo(0, 0) },
  'keep-going': () => { const day = keepGoing(days, days.get(ui.date)); ui.skipped = []; save(day); render(); $(`#box-${day.asks.length - 1}`).focus() },
  another: () => {
    const day = days.get(ui.date)
    ui.skipped.push(day.asks.at(-1).q)
    save(askAgain(days, day, ui.skipped))
    render()
  },
  erase: () => {
    const day = days.get(ui.date)
    erase(day.date)
    openDay(day.date)
    toast(`${weekday(day.date)} is erased.`, () => { keep([day]); openDay(day.date) })
  },
  'back-up': async () => { try { if (await backUp()) { toast('Backup made.'); render() } } catch { toast('Couldn’t open the share sheet. Try once more.') } },
}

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
  if (e.target.dataset.box) type(e.target)
  else if (e.target.id === 'search') { ui.query = e.target.value; $('#found').innerHTML = results() }
})
document.addEventListener('change', e => { if (e.target.id === 'restore' && e.target.files[0]) restoreFrom(e.target) })

// The bar at the bottom steps aside while you write.
document.addEventListener('focusin', e => document.body.classList.toggle('typing', e.target.matches('textarea')))
document.addEventListener('focusout', () => document.body.classList.remove('typing'))

onSaving(state => {
  const el = $('#saved')
  if (el) { el.textContent = { saving: 'Saving…', saved: 'Saved on this phone', failed: 'Not saved. Your phone may be full. Copy your words before you close the app.' }[state]; el.classList.toggle('failed', state === 'failed') }
})

// Coming back tomorrow opens tomorrow, but only if you were on today when you left.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || ui.opened === today()) return
  if (ui.view === 'day' && ui.date === ui.opened) openDay(today())
  ui.opened = today()
})

try { await load(); openDay(today()) }
catch { $('#app').innerHTML = '<section class="page"><h1>Daybook can’t open its storage</h1><p>Private browsing can cause this. Close the app fully and open it again. Nothing has been erased.</p></section>' }

navigator.serviceWorker?.register('sw.js').catch(() => {})
