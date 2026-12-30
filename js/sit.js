// Sitting quietly: the bell, and the words left on the day afterward. The timer itself is in app.js.
export const LENGTHS = [3, 5, 10, 15, 20, 30]

export const seated = days => {
  const sits = days.flatMap(day => day.sits), minutes = sits.reduce((n, s) => n + s.minutes, 0)
  return sits.length ? `${sits.length} ${sits.length === 1 ? 'meditation' : 'meditations'}, ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}` : ''
}

// A bronze bell, made from scratch so there's no recording to load: a few tones that don't quite agree, each in a
// slightly detuned pair so it shimmers, the high ones gone in a moment and the low one ringing on.
const TONES = [[1, .34, 11], [2.02, .2, 8], [2.74, .16, 6], [4.1, .09, 3.5], [5.43, .06, 2], [8.2, .03, .8]]
let audio

// Phones allow sound only from a tap, so this runs on the tap that starts the timer.
export function wakeBell() {
  if (navigator.audioSession) navigator.audioSession.type = 'ambient' // rings over your own music instead of stopping it, and stays quiet on a silent phone
  audio ||= new AudioContext()
  return audio.resume()
}

export function ring() {
  audio.resume()
  const now = audio.currentTime + .05
  for (const [ratio, loud, seconds] of TONES) for (const drift of [-.35, .35]) {
    const tone = audio.createOscillator(), fade = audio.createGain()
    tone.frequency.value = 196 * ratio + drift
    fade.gain.setValueAtTime(0, now)
    fade.gain.linearRampToValueAtTime(loud / 2, now + .008)
    fade.gain.exponentialRampToValueAtTime(.0001, now + seconds)
    tone.connect(fade).connect(audio.destination)
    tone.start(now)
    tone.stop(now + seconds)
  }
}

// Old books only, in translations old enough to belong to everyone: Max Müller's Dhammapada, George Long's Marcus
// Aurelius and Epictetus, James Legge's Tao Te Ching, Richard Gummere's Seneca, Edwin Arnold's Gita, W. F. Trotter's Pascal.
export const QUOTES = [
  ['Very little indeed is necessary for living a happy life.', 'Marcus Aurelius, Meditations'],
  ['The journey of a thousand li commenced with a single step.', 'Lao Tzu, Tao Te Ching'],
  ['If one man conquer in battle a thousand times thousand men, and if another conquer himself, he is the greatest of conquerors.', 'The Dhammapada'],
  ['Rest belongs to the work as the eyelids to the eyes.', 'Rabindranath Tagore, Stray Birds'],
  ['Time is but the stream I go a-fishing in.', 'Henry David Thoreau, Walden'],
  ['Who can make the muddy water clear? Let it be still, and it will gradually become clear.', 'Lao Tzu, Tao Te Ching'],
  ['Let us dream of evanescence, and linger in the beautiful foolishness of things.', 'Kakuzo Okakura, The Book of Tea'],
  ['The faculty of voluntarily bringing back a wandering attention, over and over again, is the very root of judgment, character, and will.', 'William James, The Principles of Psychology'],
  ['Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.', 'Marcus Aurelius, Meditations'],
  ['It is good to tame the mind, which is difficult to hold in and flighty, rushing wherever it listeth; a tamed mind brings happiness.', 'The Dhammapada'],
  ['Be still, and know.', 'Psalm 46'],
  ['I loafe and invite my soul.', 'Walt Whitman, Song of Myself'],
  ['The primary indication, to my thinking, of a well-ordered mind is a man’s ability to remain in one place and linger in his own company.', 'Seneca, Letters to Lucilius'],
  ['Be like the promontory against which the waves continually break, but it stands firm and tames the fury of the water around it.', 'Marcus Aurelius, Meditations'],
  ['Sit still, my heart, do not raise your dust. Let the world find its way to you.', 'Rabindranath Tagore, Stray Birds'],
  ['He who overcomes others is strong; he who overcomes himself is mighty.', 'Lao Tzu, Tao Te Ching'],
  ['Nothing can bring you peace but yourself.', 'Ralph Waldo Emerson, Self-Reliance'],
  ['As a solid rock is not shaken by the wind, wise people falter not amidst blame and praise.', 'The Dhammapada'],
  ['All the unhappiness of men arises from one single fact, that they cannot stay quietly in their own chamber.', 'Blaise Pascal, Pensées'],
  ['Steadfast a lamp burns sheltered from the wind; such is the likeness of the Yogi’s mind.', 'The Bhagavad Gita'],
  ['The soul is dyed by the thoughts.', 'Marcus Aurelius, Meditations'],
  ['I never found the companion that was so companionable as solitude.', 'Henry David Thoreau, Walden'],
  ['Even by the falling of water-drops a water-pot is filled.', 'The Dhammapada'],
  ['And after the fire a still small voice.', '1 Kings 19'],
  ['With an eye made quiet by the power of harmony, and the deep power of joy, we see into the life of things.', 'William Wordsworth, Tintern Abbey'],
  ['The stars are not afraid to appear like fireflies.', 'Rabindranath Tagore, Stray Birds'],
  ['Everywhere means nowhere.', 'Seneca, Letters to Lucilius'],
  ['Men are disturbed not by the things which happen, but by the opinions about the things.', 'Epictetus, The Enchiridion'],
  ['Our life is frittered away by detail.', 'Henry David Thoreau, Walden'],
  ['The mind is its own place, and in itself can make a heaven of hell, a hell of heaven.', 'John Milton, Paradise Lost'],
]
// Each sitting brings the next one, and they start over only when you've had them all.
export const quoteFor = sat => QUOTES[sat % QUOTES.length]
