// The worry jar. On an anxious or stressed day you can seal a worry in it. Thirty days later it asks whether it happened,
// and keeps score. A worry stays on the day you sealed it and in your backups, and out of search, the story and booklets.
import { addDays } from './dates.js'
import { newestFirst } from './journal.js'
import { grave } from './story.js'

const DAYS = 30
export const JAR_MOODS = ['anxious', 'stressed']

// Each ending, as you'd tap it, how the day tells it later, and what the jar has to say about it.
export const ENDINGS = {
  yes: ['It happened', 'This worry came true', 'It came, and you’re still here, writing things down. The jar bows to you.'],
  half: ['Sort of', 'This worry sort of came true', 'Half a worry. The jar is keeping the other half as a pet.'],
  no: ['It didn’t', 'This worry never came', 'It never came. The jar ate it and asked for salt.'],
  gone: ['Let it go', 'You let this worry go', 'Gone. The jar is already pretending they never met.'],
}

export const reply = (ended, text) => !ended ? 'Back in for another month.' : grave(text) ? 'Thank you for telling the jar.' : ENDINGS[ended][2]

export const seal = (day, text, at = Date.now()) => ({ ...day, worries: [...day.worries, { at, text: text.trim(), opens: addDays(day.date, DAYS), ended: '' }] })

// Once it's answered, opens is the day you opened it. A worry it's too soon to call goes back in for another month.
const change = (day, at, now) => ({ ...day, worries: day.worries.map(w => w.at === at ? { ...w, ...now } : w) })
export const end = (day, at, ended, today) => change(day, at, { ended, opens: today })
export const sealAgain = (day, at, today) => change(day, at, { opens: addDays(today, DAYS) })

// The worry that has waited longest. Once you've answered for one today, or put it back, the rest wait for tomorrow.
const all = days => newestFirst(days).reverse().flatMap(day => day.worries.map(worry => ({ day, worry })))
export const askedOn = (days, today) => all(days).some(({ day, worry }) => worry.ended ? worry.opens === today : worry.opens === addDays(today, DAYS) && day.date !== today)
export const due = (days, today) => askedOn(days, today) ? undefined : all(days).find(({ worry }) => !worry.ended && worry.opens <= today)

// A worry you let go doesn't count for or against.
export function score(days) {
  const worries = all(days).map(({ worry }) => worry.ended), n = ended => worries.filter(e => e === ended).length
  const opened = n('yes') + n('half') + n('no'), waiting = n('') ? `${n('')} still sealed.` : ''
  if (!opened) return waiting
  return [`Of ${opened} ${opened === 1 ? 'worry' : 'worries'} opened, ${n('yes') || 'none'} came true${n('half') ? ` and ${n('half')} sort of did` : ''}.`, waiting].filter(Boolean).join(' ')
}
