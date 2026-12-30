// Dates are plain 'YYYY-MM-DD' words in your own time zone, so they sort, compare and never shift.
const two = n => String(n).padStart(2, '0')
export const key = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
export const parse = date => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (date, n) => { const d = parse(date); d.setDate(d.getDate() + n); return key(d) }

// The day isn't over at midnight if you're still up: until 4 AM, today is still last night.
const NIGHT_ENDS = 4
export const today = (now = new Date()) => { const d = new Date(now); d.setHours(d.getHours() - NIGHT_ENDS); return key(d) }

// The three parts of a day. The afternoon starts at noon and the evening at 5, and the evening lasts as long as the day does.
export function partOf(now = new Date()) {
  const hour = now.getHours()
  return hour >= 17 || hour < NIGHT_ENDS ? 'evening' : hour >= 12 ? 'afternoon' : 'morning'
}
export const calendarDay = (now = new Date()) => key(now)

export const weekday = date => parse(date).toLocaleDateString('en-US', { weekday: 'long' })
export const longDate = date => parse(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
// Long ago, a date needs its year.
export const shortDate = date => parse(date).toLocaleDateString('en-US', date < addDays(today(), -300) ? { month: 'short', day: 'numeric', year: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' })
export const monthName = month => parse(month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
export const addMonths = (month, n) => { const d = parse(month + '-01'); d.setMonth(d.getMonth() + n); return key(d).slice(0, 7) }

// The same day some months later, or the last day of a month too short to have it.
export const monthsOn = (date, n) => { const month = addMonths(date.slice(0, 7), n), last = addDays(`${addMonths(month, 1)}-01`, -1), same = month + date.slice(7); return same < last ? same : last }

// A week (Sunday to Saturday), a month or a year around a date, for booklets.
export function period(kind, date) {
  const month = date.slice(0, 7), year = date.slice(0, 4)
  if (kind === 'year') return { kind, from: `${year}-01-01`, to: `${year}-12-31`, title: year }
  if (kind === 'month') return { kind, from: `${month}-01`, to: addDays(`${addMonths(month, 1)}-01`, -1), title: monthName(month) }
  const from = addDays(date, -parse(date).getDay()), to = addDays(from, 6)
  const day = d => parse(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
  return { kind, from, to, title: `${day(from)} to ${from.slice(0, 7) === to.slice(0, 7) ? parse(to).getDate() : day(to)}, ${to.slice(0, 4)}` }
}
