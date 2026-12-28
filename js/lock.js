// The door in front of your journal, and the pad that opens it. It covers the page and leaves everything behind it as it
// was, so half a sentence or a meditation is still there when you're back in. What the PIN is and remembers is in pin.js.
import { forgot, isRight, isSet, justHere, LENGTH, opensAt, resting, setPin, stepOut, TRIES, turnOff } from './pin.js'

const door = document.body.appendChild(Object.assign(document.createElement('dialog'), { id: 'lock' }))
const $ = selector => door.querySelector(selector)
let shut = false, typed = '', full, opened, waiting

const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'quiet', 0, 'back']
const key = k => k === 'quiet' ? '<span></span>' : k === 'back' ? '<button data-key="back" aria-label="Take one back">←</button>' : `<button data-key="${k}">${k}</button>`

// Shows the pad. Four numbers in, it hands them to then.
function pad(title, quiet, then) {
  door.innerHTML = `<img src="art/tea-master.webp" width="600" height="600" alt=""><h2 tabindex="-1" autofocus>${title}</h2><p id="told" role="status"></p>
    <div class="dots" role="img">${'<i></i>'.repeat(LENGTH)}</div><div class="keys">${KEYS.map(key).join('')}</div><button class="quiet" data-do="quiet">${quiet}</button>`
  full = then
  again('')
  if (!door.open) door.showModal()
}

function again(told, title) {
  typed = ''
  $('#told').textContent = told
  if (title) $('h2').textContent = title
  dots()
}
function dots() {
  door.querySelectorAll('.dots i').forEach((dot, i) => dot.classList.toggle('on', i < typed.length))
  $('.dots').setAttribute('aria-label', `${typed.length} of ${LENGTH} typed`)
}

const wrong = () => resting() ? `That’s ${TRIES} wrong. Give it a minute.` : 'That isn’t it.'
const when = time => new Date(time).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' })

// ---------- The door ----------

function ask() {
  if (!isSet()) return open()
  const at = opensAt()
  if (at && Date.now() >= at) { turnOff(); return open('Your day is up, so the PIN is off. You can set a new one in Keep safe.') }
  pad('Who goes there?', 'I forgot my PIN', async digits => {
    if (!await isRight(digits)) return again(wrong())
    open(at ? 'The one-day wait is called off. If you didn’t start it, someone else had your phone.' : '')
  })
  if (!at) return
  again(`It opens by itself ${when(at)}.`)
  clearTimeout(waiting)
  waiting = setTimeout(() => { if (shut) ask() }, at - Date.now()) // in case you're looking at it when the time comes
}

function forgetful() {
  const at = opensAt()
  door.innerHTML = `<h2 tabindex="-1" autofocus>${at ? 'The wait has started' : 'Your entries are safe'}</h2>
    <p>${at ? `The door opens by itself ${when(at)}, and the PIN turns off.` : 'Start a one-day wait, and then the door opens by itself and the PIN turns off. It takes a day so that nobody who picks up your phone can do it on the spot.'}</p>
    <p>If the PIN comes back to you, type it and you’re in.</p>${at ? '' : '<button class="next" data-do="wait">Start the wait</button>'}<button class="quiet" data-do="ask">Back to the PIN</button>`
}

function close() {
  shut = true
  document.documentElement.classList.add('shut')
  ask()
}
function open(told) {
  shut = false
  document.documentElement.classList.remove('shut')
  door.close()
  opened(told)
}

// Closes the door if there's a PIN and you weren't here a moment ago. It calls back each time the door opens.
export function guard(then) {
  opened = then
  if (isSet() && !justHere()) close()
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (isSet() && !shut) { stepOut(); close() } }
    else if (shut) justHere() ? open() : ask()
  })
}

// Anything new that opens on top of the page has to stay behind the door.
export const stayInFront = () => { if (shut) { door.close(); door.showModal() } }

// ---------- Setting it up ----------

export function choosePin(then) {
  let first = ''
  pad('Pick 4 numbers', 'Not now', async digits => {
    if (!first) { first = digits; return again('', 'Once more') }
    if (first !== digits) { first = ''; return again('Those two didn’t match.', 'Pick 4 numbers') }
    const kept = await setPin(digits)
    door.close()
    then(kept)
  })
}
export function removePin(then) {
  pad('Your PIN, to turn it off', 'Leave it on', async digits => {
    if (!await isRight(digits)) return again(wrong())
    turnOff()
    door.close()
    then()
  })
}

const buttons = { quiet: () => shut ? forgetful() : door.close(), wait: () => { forgot(); ask(); forgetful() }, ask }
door.addEventListener('click', e => {
  const { key, do: act } = e.target.closest('button')?.dataset || {}
  if (act) return buttons[act]()
  if (!key || typed.length === LENGTH) return
  typed = key === 'back' ? typed.slice(0, -1) : typed + key
  dots()
  if (typed.length === LENGTH) full(typed)
})
// The back gesture and the Escape key don't open it.
door.addEventListener('cancel', e => { if (shut) e.preventDefault() })
door.addEventListener('close', () => { if (shut && !door.open) door.showModal() })
