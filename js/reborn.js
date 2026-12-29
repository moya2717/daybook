// Every week dies on Saturday night, and how you lived it decides what you come back as on Monday. All of it is worked out
// from the week's own days, so an old week keeps its creature unless you change what's in it.
import { addDays, weekday } from './dates.js'
import { did, slept } from './habits.js'
import { written } from './journal.js'
import { moodsOf } from './moods.js'
import { grave, often } from './story.js'
import { total } from './tea.js'

const BODIES = {
  fired: ['goose with a law degree', 'rooster who has declared war on the sun', 'ferret banned from three kingdoms', 'comet that runs a noodle stand', 'very small bull with a very large flag', 'volcano in a borrowed hat'],
  happy: ['otter who owns a trampoline', 'choir of eleven frogs in one coat', 'dog who has been told about tomorrow', 'dumpling with a pilot’s license', 'horse made of smaller, happier horses', 'badger who won the lottery and bought a hill'],
  calm: ['patch of moss with excellent credit', 'turtle who has seen how this ends and likes it', 'cloud that pays rent', 'heron with nowhere to be and a hat for it', 'pond that gives advice', 'whale parked neatly between two boats'],
  okay: ['pigeon with a briefcase', 'potato elected by a narrow margin', 'medium-sized owl', 'goat in charge of a different goat', 'snail with a commute', 'raccoon who only wants the receipt'],
  tired: ['bear who was promised winter', 'sock with memories', 'moth who clocked in for someone else', 'walrus leaning on a door marked pull', 'candle that asked for the morning off', 'sloth who missed the meeting about sloths'],
  stressed: ['squirrel with forty keys and no doors', 'octopus on nine phone calls', 'hedgehog made mostly of calendars', 'hummingbird in middle management', 'crab carrying a second, angrier crab', 'kettle with legs'],
  anxious: ['rabbit who has read the manual', 'meerkat on the night shift', 'deer with a backup deer', 'owl who heard that too', 'pufferfish at a job interview', 'mouse with a very detailed map of the exits'],
  down: ['small damp owl whom everybody likes', 'umbrella that waited for you', 'hedgehog under a good blanket', 'snail with the porch light on', 'old boat, tied up and dry', 'bear someone made soup for'],
  angry: ['swan with a list', 'dragon in a waiting room', 'rhino who read the comments', 'wasp with a point, and a point to make', 'thundercloud learning to whittle', 'goat who has met the wall and would like a rematch'],
  grateful: ['tortoise who tips everyone', 'loaf of bread that writes thank-you notes', 'mole who sends flowers to the sun', 'pear that remembers your birthday', 'very polite avalanche', 'walnut with a guest room'],
  confused: ['compass with several opinions', 'owl holding the map upside down', 'penguin in the wrong meeting', 'door that opens onto a second door', 'goose who missed south and founded a town', 'moose in a revolving door'],
}

// What it carried over. Each is counted from the week, and speaks up only from the number given.
const BAGGAGE = [
  [7, week => total(week).coffee, n => [`It had ${n} coffees and is suing the moon.`, `It ran on ${n} coffees and can hear next Wednesday.`, `It drank ${n} coffees, vibrated through a wall, and was offered the job.`]],
  [2, week => total(week).energy, n => [`After ${n} energy drinks its shadow left without it.`, `It had ${n} energy drinks and has already finished being this animal.`, `It had ${n} energy drinks. The clerk filed it under weather.`]],
  [7, week => total(week).tea, n => [`It had ${n} teas and will only speak to steam.`, `After ${n} teas it is legally a pond.`, `It had ${n} teas and now apologizes to spoons.`]],
  [2, week => week.flatMap(d => d.sits).length, n => [`It meditated ${n} times and has been sat on twice by mistake.`, `It meditated ${n} times. A bird has moved in and is asking about schools.`, `It meditated ${n} times and is now considered furniture in most provinces.`]],
  [2, week => did(week, 'train'), n => [`It trained on ${n} days and was asked to put the mountain back.`, `It trained on ${n} days and has folded a door.`, `It trained on ${n} days. Gravity has started calling it “boss.”`]],
  [2, week => did(week, 'stretch'), n => [`It stretched on ${n} days and can bite its own knees from behind.`, `It stretched on ${n} days and arrived as a bow, with a note.`, `It stretched on ${n} days and is now taller than its name.`]],
  [2, week => did(week, 'work'), n => [`It did important work on ${n} days, and the beetles have made it their king.`, `It did important work on ${n} days and has a tiny office inside a pear.`, `It did important work on ${n} days. Its desk also came back, as a horse.`]],
  [2, week => did(week, 'junk'), n => [`It ate junk on ${n} days, and three raccoons have asked for its autograph.`, `It ate junk on ${n} days and leaves a small trail of salt, like a wizard.`, `It ate junk on ${n} days and was buried in a paper bag, as it requested.`]],
  [2, week => did(week, 'drink'), n => [`It drank on ${n} days and owes a lamp an apology.`, `It drank on ${n} days and woke up wearing somebody else’s antlers.`, `It drank on ${n} days and is engaged to a coat rack. The coat rack has questions.`]],
  [2, week => did(week, 'smoke'), n => [`It smoked on ${n} days and keeps being mistaken for a small volcano.`, `It smoked on ${n} days, and the crows have filed one long complaint.`, `It smoked on ${n} days and had to be reborn twice. The first one coughed.`]],
  [2, week => did(week, 'read'), n => [`It read on ${n} days and now corrects the menu.`, `It read on ${n} days and owes a library in another life.`, `It read on ${n} days and arrived as a sequel.`]],
  [2, week => did(week, 'water'), n => [`It drank water on ${n} days and has been claimed by two rivers.`, `It drank water on ${n} days and sloshes when it is right.`, `It drank water on ${n} days. The plants stand up when it walks in.`]],
  [2, week => did(week, 'clean'), n => [`It cleaned on ${n} days, and the dust has asked for a treaty.`, `It cleaned on ${n} days and found last week’s body behind the couch.`, `It cleaned on ${n} days and can see its next life in the floor.`]],
  [2, week => did(week, 'squats'), n => [`It did 100 squats on ${n} days, and stairs now step aside.`, `It did 100 squats on ${n} days and can only leave rooms by jumping.`, `It did 100 squats on ${n} days. Its legs came back first.`]],
]
const NO_BAGGAGE = ['It brought no luggage, and customs is suspicious.', 'It left no paperwork, so nobody can prove a thing.', 'It arrived with one shoe and will not say whose.']

// How it went. A rough day takes the blame by name, though never a worried or a sad one, and a worried week hears nothing about dying.
const BLAME = ['tired', 'stressed', 'angry']
const VERDICTS = {
  rough: [day => `Cause of death: ${day}.`, day => `Witnesses say ${day} did it. ${day} has hired a lawyer.`, day => `The doctors found one ${day}, lodged sideways.`, day => `The underworld clerk looked at ${day}, whistled, and stamped it twice.`, day => `${day} sent flowers, which is what a guilty ${day} would do.`],
  smooth: ['Cause of death: Saturday, which was going to happen anyway.', 'It died in its sleep, smiling, which upset the clerk.', 'The clerk found nothing wrong with it and has taken the rest of the day off.', 'It died of natural causes, mainly otters.', 'The underworld had no notes.'],
}

// A week with real grief in it, or mostly low days, gets no joke.
export const tender = week => week.some(d => moodsOf(d).includes('heartbroken') || grave(written(d).join('\n'))) || week.filter(d => moodsOf(d).includes('down')).length * 2 >= week.length

// The same choice every time for the same week, and a new one the week after.
export const turn = (list, from) => list[Math.floor(Date.parse(from) / 6048e5) % list.length]

function rest(week) {
  const hours = slept(week)
  return !hours ? '' : hours >= 7.5 ? 'well-rested ' : hours < 5.5 ? 'sleepless ' : hours < 6.5 ? 'slightly unfinished ' : ''
}

export function reborn({ from, to, days: week }, today) {
  if (today <= to) return null
  if (tender(week)) return { text: 'You came back as you, and that was plenty.' }
  if (today < addDays(to, 2)) return { name: 'This week has died', text: 'Peacefully, on Saturday. What you come back as gets decided on Monday, when the clerk is in.' }
  const { mood } = often(week)[0], body = rest(week) + turn(BODIES[mood], from)
  const carried = BAGGAGE.map(([least, count, lines]) => ({ n: count(week), least, lines })).filter(b => b.n >= b.least).map(b => turn(b.lines(b.n), from))
  const worst = week.findLast(d => moodsOf(d).some(mood => BLAME.includes(mood)))
  const verdict = mood === 'anxious' ? '' : worst ? turn(VERDICTS.rough, from)(weekday(worst.date)) : turn(VERDICTS.smooth, from)
  return { name: 'Reborn on Monday', text: `You came back as ${/^[aeiou]/.test(body) ? 'an' : 'a'} ${body}. ${turn(carried.length ? carried : NO_BAGGAGE, from)} ${verdict}`.trim() }
}
