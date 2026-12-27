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
// The closest word a day has.
export const felt = day => day.closer || MOODS[day.mood]

export const painting = mood => `art/${mood}.webp`
export const large = mood => `<img src="${painting(mood)}" width="800" height="800" alt="${MOODS[mood]}">`
export const small = mood => `<img src="art/${mood}-small.webp" width="360" height="360" alt="${MOODS[mood]}">`
