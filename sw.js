// Offline support: the app's own files are kept on the phone, so it opens at once and with no signal.
// Raise VERSION whenever a file changes, so phones pick up the new one.
const VERSION = 'daybook-v21'

const MOODS = ['fired', 'happy', 'calm', 'okay', 'tired', 'stressed', 'anxious', 'down', 'heartbroken', 'angry', 'grateful', 'confused']
const FILES = ['./', 'manifest.webmanifest', 'css/app.css', 'fonts/yuji-boku.woff2', 'icons/warrior-180.png', 'icons/warrior-192.png', 'icons/warrior-512.png',
  'js/ahead.js', 'js/app.js', 'js/backup.js', 'js/badges.js', 'js/booklet.js', 'js/brush.js', 'js/climb.js', 'js/collage.js', 'js/dates.js', 'js/faith.js', 'js/habits.js', 'js/jar.js', 'js/journal.js', 'js/lock.js', 'js/look.js', 'js/moods.js', 'js/patterns.js', 'js/photos.js', 'js/pin.js', 'js/pond.js', 'js/questions.js', 'js/reborn.js', 'js/share.js', 'js/sit.js', 'js/spirits.js', 'js/store.js', 'js/story.js', 'js/tea.js', 'js/zip.js',
  'art/paper.webp', 'art/garden-today.webp', 'art/garden-back.webp', 'art/garden-safe.webp', 'art/tea-master.webp', 'art/enso.webp', 'art/mountain.webp', 'art/pages.webp', 'art/pond.webp', 'art/jar.webp', 'art/egg.webp', 'art/climber.webp', 'art/drink-coffee.webp', 'art/drink-energy.webp', 'art/drink-tea.webp', 'art/habit-sleep.webp', ...['lantern', 'moth', 'koi', 'steam', 'snail', 'hummingbird', 'wings', 'dragon', 'phoenix'].map(n => `art/night-${n}.webp`), ...['koi', 'moth', 'lantern', 'snail', 'hummingbird', 'wings', 'dragon', 'phoenix'].map(n => `art/ink-${n}.webp`), ...['koi', 'moth', 'lantern', 'snail', 'hummingbird', 'dragon', 'phoenix'].map(n => `art/brush-${n}.webp`), ...['read', 'smoke', 'junk', 'stretch', 'train', 'work', 'water', 'clean', 'squats', 'drink'].flatMap(h => [`art/habit-${h}.webp`, `art/spirit-${h}.webp`]), ...['week', 'fortnight', 'month', 'season', 'half', 'year'].map(r => `art/badge-${r}.webp`),
  ...MOODS.flatMap(m => [`art/${m}.webp`, `art/${m}-small.webp`])]

// Each version installs as a whole, straight from the server, so a phone never mixes old files with new ones.
const bringAll = cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))
self.addEventListener('install', event => event.waitUntil(caches.open(VERSION).then(bringAll).then(() => self.skipWaiting())))

// Another app at this address, or a phone short on space, can clear these files. Opening the app brings back what's gone.
let refilling
const refill = () => refilling ||= (async () => {
  try {
    const cache = await caches.open(VERSION), kept = await cache.keys()
    if (kept.length < FILES.length) await bringAll(cache)
  } catch {} finally { refilling = null } // no signal, or a full phone: the next opening tries again
})()

// Other apps can share this address, so only this app's own old versions are cleared.
self.addEventListener('activate', event => event.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('daybook-') && k !== VERSION).map(k => caches.delete(k))))
  .then(() => self.clients.claim())))

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return
  if (event.request.mode === 'navigate') event.waitUntil(refill())
  event.respondWith(caches.open(VERSION).then(cache => cache.match(event.request, { ignoreSearch: true })).then(hit => hit || fetch(event.request)))
})
