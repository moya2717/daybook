// Day or night: match the phone, or always one of the two. This runs before the page is first painted, so the dark never
// opens with a white flash. The choice stays on this phone and has nothing to do with your entries.
const look = {
  choices: { phone: 'Match phone', light: 'Light', dark: 'Dark' },
  colors: { light: '#f3ecdd', dark: '#15131c' }, // the paper in css/app.css, for the phone's own bar around the app
  phone: matchMedia('(prefers-color-scheme: dark)'),
  chosen: 'phone',

  dress() {
    const dark = this.chosen === 'dark' || this.chosen === 'phone' && this.phone.matches
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('[name=theme-color]').content = this.colors[dark ? 'dark' : 'light']
  },

  choose(name) {
    this.chosen = name
    try { localStorage.setItem('daybook-look', name) } catch {}
    this.dress()
  },
}

try { look.chosen = localStorage.getItem('daybook-look') || 'phone' } catch {}
look.dress()
look.phone.addEventListener('change', () => look.dress())
