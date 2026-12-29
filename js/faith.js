// The garden folk read your story and get it wrong. When an ordinary thing turns up twice in a week, they take it for a
// sign, and one line of their scripture goes under that chapter. Each line knows which thing they knelt to before.
// They only ever see words on this list, so no name, no person and nothing private can become holy.
import { addDays, weekday } from './dates.js'
import { written } from './journal.js'
import { LIGHTER } from './moods.js'
import { tender, turn } from './reborn.js'
import { SPIRITS } from './spirits.js'
import { heavy } from './story.js'

const THINGS = new Set(`apple avocado bacon bagel banana bean biscuit blueberry bread breakfast broccoli broth brownie burger burrito butter cake candy carrot casserole cereal cheese cherry chicken chili chip chocolate coffee cookie corn croissant cucumber cupcake curry dinner donut dumpling egg empanada fish garlic grape gravy guacamole ham honey jam ketchup lasagna lemon lunch mango meatball melon milk muffin mushroom mustard noodle oatmeal omelet onion orange pancake pasta peach peanut pepper pickle pie pineapple pizza popcorn potato pretzel pumpkin quesadilla ramen rice salad salmon salsa sandwich sausage smoothie snack soup spaghetti steak stew strawberry sushi taco tamale tea toast tofu tomato tortilla turkey waffle watermelon yogurt
  bathtub blanket blender bookshelf bottle bowl box broom bucket button candle carpet chair closet clock couch cup curtain cushion desk dish dishwasher door drawer dryer faucet fence floor fork freezer fridge furniture garage hallway hammer hammock jar kettle key keyboard kitchen ladder lamp laundry lawnmower mailbox mattress microwave mirror mop mug napkin oven pan pantry pillow plate porch printer puzzle radio roof rug screwdriver shelf shower sink sofa spoon stair stapler stove table television toaster toilet towel tub umbrella vacuum vase wall window
  backyard beach bird bush butterfly cactus cloud creek crow duck fern field flower fog forest frog garden grass hill lake leaf lightning mountain moon moss mud ocean owl pigeon plant pond puddle rain rainbow river rock rose sand seagull sidewalk sky snail snow spider squirrel star storm sun sunrise sunset thunder trail tree turtle waterfall wave weather wind worm
  apron backpack blazer boot coat glove hat hoodie jacket mitten pajama pocket sandal scarf shirt shoe slipper sneaker sock sweater zipper
  airport bakery barbershop bicycle bike boat bookstore bus cafe campfire car cinema elevator escalator ferry highway library market museum parade park playground scooter shop stoplight supermarket taxi tent theater train truck van zoo
  barbell bell burpee deadlift dumbbell gym jog kettlebell lunge marathon mat mile pushup run squat sparring sprint stretch swim treadmill walk workout yoga
  alarm album audiobook battery book calendar camera cartoon chapter charger chess comic crossword email drum guitar homework joke karaoke laptop list magazine map meeting movie nap notebook novel page painting pen pencil phone photo piano playlist podcast poem poster receipt recipe screen song spreadsheet sticker stamp ticket`.split(/\s+/))

// The thing a word stands for, one of it: tacos are a taco, and berries a berry.
const thing = word => [word, word.replace(/s$/, ''), word.replace(/es$/, ''), word.replace(/ves$/, 'f'), word.replace(/ies$/, 'y')].find(w => THINGS.has(w))

// The things in a week's lighter days, each with how often it came up and the day it came up first.
export function signs(week) {
  const found = new Map()
  for (const day of week) {
    if (!LIGHTER.includes(day.mood) || heavy(day)) continue
    for (const word of written(day).join('\n').toLowerCase().match(/\p{L}+/gu) || []) {
      const name = thing(word), sign = name && (found.get(name) || { name, day: weekday(day.date), n: 0 })
      if (sign) found.set(name, { ...sign, n: sign.n + 1 })
    }
  }
  return [...found.values()].filter(sign => sign.n > 1).sort((a, b) => b.n - a.n)
}

const FIRST = ({ name, day }) => `On ${day} came the ${name}. Nobody in the garden knew what it was for. The ${name} is now holy.`
const VERSES = [
  ({ name, old }) => `The ${name} is now holy. Do not mention it near the ducks. The ducks are still ${old}.`,
  ({ name, n }) => `You wrote “${name}” ${n} times. The faithful copied it ${n},000 times and have run out of turtle.`,
  ({ name }) => `The ${name} people have split in two: those who kneel to the ${name}, and those who say the ${name} kneels to them. They share a kitchen.`,
  ({ name }) => `A frog said “${name}” in its sleep and is now the high priest. Nobody has told the frog.`,
  ({ name, old }) => `The ${old} was only practice. The true one is the ${name}. Please return your ${old} hats.`,
  ({ name }) => `They asked the oracle what the ${name} means. The oracle is a snail. So far it has said “${name[0].toUpperCase()}.”`,
  ({ name, old }) => `The ${old} people met the ${name} people on the bridge. Both sides bowed for so long that they missed the war.`,
  ({ name }) => `It is forbidden to sit on the ${name}, to rename the ${name}, or to ask which ${name}.`,
  ({ name, day }) => `The ${name} came on ${day}. It did not come the day after. They call this the Long Silence, and there is a play about it.`,
  ({ name }) => `A heretic says it is “just a word.” The heretic lives in the small pond now, with a painting of the ${name}.`,
  ({ name, old }) => `Rejoice, for the ${name} is the cousin of the ${old}. The wedding is off.`,
  ({ name }) => `Every morning at five they ring a bell for the ${name}. The ${name} has asked them to stop.`,
]
const AGAIN = [
  ({ name }) => `The ${name} has returned, as the ${name} people foretold every single week, about everything.`,
  ({ name }) => `The ${name} is back. The ${name} people said nothing. They only looked at everyone.`,
  ({ name, old }) => `The ${name} came back on the feast day of the ${old}. Lunch was very awkward.`,
]

// Who tells it. The habits that came later aren't here, because a longer list would give every old week a new teller.
const TELLERS = ['read', 'smoke', 'junk', 'stretch', 'train', 'work']

// Every finished week's scripture, by the week's first day. A thing they haven't knelt to yet comes before an old one.
export function scripture(chapters, today) {
  const verses = new Map(), known = []
  for (const { from, to, days } of chapters) {
    const [sign] = today < addDays(to, 2) || tender(days) ? [] : signs(days).sort((a, b) => known.includes(a.name) - known.includes(b.name))
    if (!sign) continue
    const say = !known.length ? FIRST : turn(known.includes(sign.name) ? AGAIN : VERSES, from), spirit = turn(TELLERS, from)
    verses.set(from, { spirit, text: say({ ...sign, old: known.at(-1) }), by: `The Book of You, as heard by ${SPIRITS[spirit].name.toLowerCase()}` })
    known.push(sign.name)
  }
  return verses
}
