// A PIN for the door. It keeps out someone who picks up your phone, not someone who knows how to dig through its storage:
// your entries aren't scrambled, so a PIN you forget can never cost you a word. It isn't part of your backups either.
// The preview keeps the PIN in memory only.
const shelf = () => { const kept = {}; return { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v) }, removeItem: k => { delete kept[k] } } }
const localStorage = shelf(), sessionStorage = shelf()
const KEPT = 'daybook-pin', SEEN = 'daybook-seen'
export const LENGTH = 4, TRIES = 5, MINUTE = 60000, DAY = 24 * 60 * MINUTE

const pin = () => { try { const kept = JSON.parse(localStorage.getItem(KEPT)); return kept?.scrambled ? kept : null } catch { return null } }
const keep = change => { try { localStorage.setItem(KEPT, JSON.stringify({ ...pin(), ...change })) } catch {} }
const within = (time, span, now) => now >= time && now < time + span

// Only a slow scramble of the PIN is kept, in case it's one you use somewhere else.
async function scramble(digits, salt) {
  const bytes = s => new TextEncoder().encode(s), key = await crypto.subtle.importKey('raw', bytes(digits), 'PBKDF2', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: 300000 }, key, 256)).join()
}

export const isSet = () => Boolean(pin())
export const turnOff = () => localStorage.removeItem(KEPT)
export async function setPin(digits) {
  const salt = crypto.getRandomValues(new Uint8Array(16)).join()
  keep({ salt, scrambled: await scramble(digits, salt), wrong: 0, wrongAt: 0, forgotAt: 0 })
  return isSet()
}

// Every fifth wrong try in a row costs a minute.
export const resting = (now = Date.now()) => { const { wrong, wrongAt } = pin(); return wrong > 0 && wrong % TRIES === 0 && within(wrongAt, MINUTE, now) }
export async function isRight(digits, now = Date.now()) {
  const { salt, scrambled, wrong } = pin()
  if (resting(now)) return false
  const right = await scramble(digits, salt) === scrambled
  keep(right ? { wrong: 0, forgotAt: 0 } : { wrong: wrong + 1, wrongAt: now })
  return right
}

// Forgot it? A day after you say so the door opens by itself, and the right PIN before then calls that off.
export const forgot = (now = Date.now()) => keep({ forgotAt: now })
export const opensAt = (now = Date.now()) => { const { forgotAt } = pin(); return forgotAt && now >= forgotAt ? forgotAt + DAY : null }

// A minute away is free, so picking a picture or starting over with a new version doesn't cost you the PIN again.
export const stepOut = (now = Date.now()) => { try { sessionStorage.setItem(SEEN, now) } catch {} }
export const justHere = (now = Date.now()) => { try { return within(Number(sessionStorage.getItem(SEEN)), MINUTE, now) } catch { return false } }
