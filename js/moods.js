// Every mood a day can hold, by the name it's saved under. Each has its own ink and watercolor painting in art/, large for the
// day and small for lists. The ones you can no longer pick stay, because older days still have them.
export const MOODS = {
  fired: 'Fired up', happy: 'Happy', calm: 'Calm', okay: 'Okay', tired: 'Tired',
  stressed: 'Stressed', anxious: 'Anxious', down: 'Sad', heartbroken: 'Heartbroken', angry: 'Angry',
  grateful: 'Grateful', confused: 'Confused',
}

// The good ones. The rest get a gentler app.
export const LIGHTER = ['fired', 'happy', 'grateful', 'calm', 'okay']

// The words of a broken heart. A day with one of these is as heavy as they come.
const HEARTACHE = ['Heartbroken', 'Grieving', 'Hurt', 'Rejected', 'Missing someone']

// The nine you can pick, in the order you see them, each with its closer words. A day keeps the word itself, so changing this
// list never touches what you've already picked.
export const CLOSER = {
  happy: ['Cheerful', 'Joyful', 'Playful', 'Hopeful', 'Loved', 'Connected'],
  down: ['Lonely', 'Discouraged', 'Disappointed', 'Empty', 'Guilty', ...HEARTACHE],
  fired: ['Excited', 'Determined', 'Inspired', 'Confident', 'Proud', 'Eager'],
  anxious: ['Worried', 'Restless', 'Overwhelmed', 'On edge', 'Nervous', 'Afraid', 'Stressed', 'Under pressure', 'Stretched thin', 'Confused'],
  calm: ['Peaceful', 'Content', 'Relieved', 'Rested', 'Clear-headed', 'Grounded'],
  okay: ['Steady', 'Comfortable', 'Quiet', 'Bored', 'Unsure', 'On autopilot'],
  tired: ['Sleepy', 'Drained', 'Worn out', 'Burned out', 'Foggy', 'Sore'],
  angry: ['Frustrated', 'Irritated', 'Resentful', 'Furious', 'Jealous', 'Disrespected'],
  grateful: ['Thankful', 'Touched', 'Lucky', 'Blessed', 'Humbled', 'Supported'],
}

// A day has the mood it began with, and one more at midday and in the evening if you picked them, each with its closer word.
// Everything that counts moods counts them all, and a day is only as light as the heaviest.
export const feelings = day => [day, day.later, day.evening].filter(part => part.mood)
export const moodsOf = day => [...new Set(feelings(day).map(part => part.mood))]
export const lighter = day => moodsOf(day).every(mood => LIGHTER.includes(mood))
export const latest = day => feelings(day).at(-1)
export const aching = day => feelings(day).some(({ mood, closer }) => mood === 'heartbroken' || HEARTACHE.includes(closer))

// The closest words a day has: "Rested", "Rested then drained", or "Rested, drained, then calm".
export const word = ({ mood, closer }) => closer || MOODS[mood]
export function felt(day) {
  const words = feelings(day).map(word).filter((w, i, all) => w !== all[i - 1]).map((w, i) => i ? w.toLowerCase() : w)
  return words.length < 3 ? words.join(' then ') : `${words.slice(0, -1).join(', ')}, then ${words.at(-1)}`
}

export const painting = mood => `art/${mood}.webp`
export const large = mood => `<img src="${painting(mood)}" width="800" height="800" alt="${MOODS[mood]}">`
export const small = mood => `<img src="art/${mood}-small.webp" width="360" height="360" alt="${MOODS[mood]}">`
