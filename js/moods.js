// The twelve moods. Each has its own ink and watercolor painting in art/, large for the day and small for lists.
export const MOODS = {
  fired: 'Fired up', happy: 'Happy', calm: 'Calm', okay: 'Okay', tired: 'Tired',
  stressed: 'Stressed', anxious: 'Anxious', down: 'Down', heartbroken: 'Heartbroken', angry: 'Angry',
  grateful: 'Grateful', confused: 'Confused',
}

// The good ones. The rest get a gentler app.
export const LIGHTER = ['fired', 'happy', 'grateful', 'calm', 'okay']

// Six closer words behind each mood. They only add to it: everything the app counts goes by the twelve. A day keeps the
// word itself, so changing this list never touches what you've already picked.
export const CLOSER = {
  fired: ['Excited', 'Determined', 'Inspired', 'Confident', 'Proud', 'Eager'],
  happy: ['Cheerful', 'Joyful', 'Playful', 'Hopeful', 'Loved', 'Connected'],
  calm: ['Peaceful', 'Content', 'Relieved', 'Rested', 'Clear-headed', 'Grounded'],
  okay: ['Steady', 'Comfortable', 'Quiet', 'Bored', 'Unsure', 'On autopilot'],
  tired: ['Sleepy', 'Drained', 'Worn out', 'Burned out', 'Foggy', 'Sore'],
  stressed: ['Swamped', 'Rushed', 'Under pressure', 'Scattered', 'Stretched thin', 'Tense'],
  anxious: ['Worried', 'Restless', 'Overwhelmed', 'On edge', 'Nervous', 'Afraid'],
  down: ['Sad', 'Lonely', 'Discouraged', 'Disappointed', 'Empty', 'Guilty'],
  heartbroken: ['Hurt', 'Grieving', 'Rejected', 'Betrayed', 'Missing someone', 'Regretful'],
  angry: ['Frustrated', 'Irritated', 'Resentful', 'Furious', 'Jealous', 'Disrespected'],
  grateful: ['Thankful', 'Touched', 'Lucky', 'Blessed', 'Humbled', 'Supported'],
  confused: ['Puzzled', 'Torn', 'Lost', 'Conflicted', 'Baffled', 'Disoriented'],
}
// A day has the mood it began with, and one more at midday and in the evening if you picked them, each with its closer word.
// Everything that counts moods counts them all, and a day is only as light as the heaviest.
export const feelings = day => [day, day.later, day.evening].filter(part => part.mood)
export const moodsOf = day => [...new Set(feelings(day).map(part => part.mood))]
export const lighter = day => moodsOf(day).every(mood => LIGHTER.includes(mood))
export const latest = day => feelings(day).at(-1)

// The closest words a day has: "Rested", "Rested then drained", or "Rested, drained, then calm".
export const word = ({ mood, closer }) => closer || MOODS[mood]
export function felt(day) {
  const words = feelings(day).map(word).filter((w, i, all) => w !== all[i - 1]).map((w, i) => i ? w.toLowerCase() : w)
  return words.length < 3 ? words.join(' then ') : `${words.slice(0, -1).join(', ')}, then ${words.at(-1)}`
}

export const painting = mood => `art/${mood}.webp`
export const large = mood => `<img src="${painting(mood)}" width="800" height="800" alt="${MOODS[mood]}">`
export const small = mood => `<img src="art/${mood}-small.webp" width="360" height="360" alt="${MOODS[mood]}">`
