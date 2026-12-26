import { art } from './art.js'
// The ten moods. Each has its own ink and watercolor painting in art/, large for the day and small for lists.
export const MOODS = {
  fired: 'Fired up', happy: 'Happy', calm: 'Calm', okay: 'Okay', tired: 'Tired',
  stressed: 'Stressed', anxious: 'Anxious', down: 'Down', heartbroken: 'Heartbroken', angry: 'Angry',
}

export const painting = mood => art[mood + ".webp"]
export const large = mood => `<img src="${painting(mood)}" width="800" height="800" alt="${MOODS[mood]}">`
export const small = mood => `<img src="${art[mood + "-small.webp"]}" width="360" height="360" alt="${MOODS[mood]}">`
