// Dates are plain 'YYYY-MM-DD' words in your own time zone, so they sort, compare and never shift.
const two = n => String(n).padStart(2, '0')
export const key = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
export const parse = date => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (date, n) => { const d = parse(date); d.setDate(d.getDate() + n); return key(d) }

// The day isn't over at midnight if you're still up: until 4 AM, today is still last night.
const NIGHT_ENDS = 4
export const today = (now = new Date()) => { const d = new Date(now); d.setHours(d.getHours() - NIGHT_ENDS); return key(d) }
export const calendarDay = (now = new Date()) => key(now)

export const weekday = date => parse(date).toLocaleDateString('en-US', { weekday: 'long' })
export const longDate = date => parse(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
export const shortDate = date => parse(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
export const monthName = month => parse(month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
export const addMonths = (month, n) => { const d = parse(month + '-01'); d.setMonth(d.getMonth() + n); return key(d).slice(0, 7) }
