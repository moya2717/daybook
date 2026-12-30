// Made-up days for the preview and the sample booklet. Nobody's real journal.
import { addDays } from './dates.js'
import { QUOTES } from './sit.js'
import { BY_LENGTH } from './brush.js'
const SNAPS = { pond: [1600, 1120], fox: [1200, 1600], crane: [1600, 1200], soup: [1200, 1200], cat: [1600, 1200], gate: [1600, 960], frog: [1200, 1500], hill: [1200, 1200], dumb: [1600, 1200] }
const HUNG = { 3: ['cat'], 5: ['dumb', 'fox'], 6: ['frog'], 9: ['soup'], 13: ['crane'], 18: ['gate'], 23: ['pond'], 29: ['hill'] } // more pictures, by how many days ago
const WEEK = { 9: 'Say no to one thing.' }
const HILLS = { id: 'hills', w: 1600, h: 1200 }, COFFEE = { id: 'coffee', w: 1200, h: 1200 }, LIGHTS = { id: 'lights', w: 1200, h: 1600 }
// how long ago, mood, closer word, sleep and the habits that were a yes (D drank, S smoked, J ate junk, T stretched, W important work; '' is blank),
// question and answer (then maybe a follow-up and its answer), free thought, pictures, star
const MADE_UP = [
  [1, 'happy', 'Grateful', '8 TGW', ['What are you grateful for today?', 'The shelf, and my neighbor for lending me the good drill without asking what for.', 'What are your top 3 priorities today?', 'Finish the shelf\nCall my brother back\nBuy lightbulbs', 'What did the morning get right?', 'Coffee before anyone else was up. The kitchen was cold and the cup was hot, and for five whole minutes nobody needed anything.', 'What did you see, hear or smell?', 'The kettle ticking as it cooled. One bird that would not stop talking.', 'What did you miss today, and what will you do better tomorrow?', 'The lightbulbs. Tomorrow the list comes with me to the store.'], 'Finished the shelf. It’s level, which surprised me.', [COFFEE], true],
  [2, 'calm', 'Peaceful', '7.5 TG', ['What are you grateful for today?', 'That the water is a ten minute walk away. I forget that for weeks at a time.', 'What are your top 3 priorities today?', 'Walk before dark\nAnswer the two old emails\nBeans for dinner', 'What did you not rush?', 'The walk home. I took the long way, past the water, and left my phone in my pocket.', 'What did you miss today, and what will you do better tomorrow?', 'The second email. I’ll write it before I open anything else.'], 'Sky looked like someone had painted it and then leaned on it while it was wet. Two kids were racing sticks under the bridge and one of them asked me to be the judge. I took it very seriously. The stick called Gary won by a leaf. I got home later than I meant to and it didn’t cost me a single thing.', [HILLS]],
  [3, 'tired', 'Drained', '5 J', ['What are you grateful for today?', 'My own bed.', 'What are your top 3 priorities today?', 'Send the report\nEat an actual lunch\nBed by ten', 'What did you get through anyway?', 'The last two hours. I made a list of three things and did three things.', 'What did you miss today, and what will you do better tomorrow?', 'Lunch was crackers. Tomorrow I’ll pack one tonight.'], 'Soup, then bed. Good soup.', []],
  [4, 'okay', '', '7 DJ', ['What are you grateful for today?', 'My friend who saved me a chair.', 'What are your top 3 priorities today?', 'Laundry\nTacos\nLeave the party early', 'What would have turned okay into good?', 'Leaving the party an hour sooner.', 'What did you miss today, and what will you do better tomorrow?', 'I stayed too long again. Next time I pick the hour before I go.'], 'Tacos on the way home, standing up.', []],
  [5, 'fired', 'Proud', '8 TGW', ['What are you grateful for today?', 'Knees that still work.', 'What are your top 3 priorities today?', 'Run the big hill\nPay the water bill\nFix the squeaky door', 'What did you do lately that you’d quietly brag about?', 'I ran the big hill without stopping. Halfway up I started bargaining with myself, and then I got bored of bargaining and just kept going.', 'What do you know now that you didn’t this morning?', 'That the voice that says stop shows up long before I actually have to.', 'What did you miss today, and what will you do better tomorrow?', 'The door still squeaks. Oil it first thing.'], 'Also sent the message I’d been putting off for a week. Took four minutes.', [], true],
  [6, 'okay', 'Steady', '7.5 W', ['What are you grateful for today?', 'The heat came back on.', 'What are your top 3 priorities today?', 'Groceries\nOne hard phone call\nStretch', 'What was the most ordinary good thing today?', 'Groceries at four. A kid in the next line was explaining sharks to his grandfather, who was asking very good questions.', 'What did you miss today, and what will you do better tomorrow?', 'Skipped stretching. Ten minutes while the coffee brews.'], 'Came home with everything for tacos except the tacos.', []],
  [7, 'stressed', 'Swamped', '5.5 SJ', ['What are your top 3 priorities today?', 'Open the file\nWater the plants', 'What’s the smallest next step?', 'Open the file. That’s it. Not finish it, open it.', 'What did you miss today, and what will you do better tomorrow?', 'The plants. They look at me every morning now. I’ll do it while the kettle boils.'], 'Three things due on the same day. Wrote them down and the pile got smaller.', []],
  [8, 'anxious', 'On edge', '6 D', ['What are you grateful for today?', 'A phone call that was only going to be five minutes.', 'What’s most likely to happen, really?', 'Afraid I’ll go blank. Most likely I’ll be slow for a minute, then fine, like every other time.'], 'Going over it once more, then lights out.', []],
  [9, 'happy', 'Connected', '7.5 TG', ['What are your top 3 priorities today?', 'Clean the gutters\nFix the tent', 'What made you laugh?', 'An old friend called out of nowhere and we got onto the broken tent again. It gets worse each time we tell it. By now there were wolves.', 'What did you miss today, and what will you do better tomorrow?', 'The gutters, happily.'], 'Call more people out of nowhere.', [LIGHTS, COFFEE], true],
  [10, 'down', 'Lonely', '6 J', ['What was one small thing that didn’t hurt?', 'The dog next door leaned on my leg like I was a fence.'], 'Missing people today. Looked through old photos, and that helped a little.', []],
  [11, 'stressed', 'Rushed', '5.5 DS', ['Which part of this is yours to fix?', 'Only the first page. The rest belongs to other people.'], '', []],
  [12, 'happy', '', '8 TGW', ['What are your top 3 priorities today?', 'Bake the cake\nMail the package', 'What went right that could easily have gone wrong?', 'The cake. I forgot the timer and it came out perfect anyway.', 'What did you miss today, and what will you do better tomorrow?', 'The package. Tomorrow, before lunch.'], '', []],
  [13, 'calm', 'Peaceful', '7.5 TG', ['What are your top 3 priorities today?', 'Read forty pages', 'What’s enough, just as it is?', 'Rain on the window, forty pages, tea that stayed warm because I actually drank it.', 'What did you miss today, and what will you do better tomorrow?', 'Nothing. Same again tomorrow.'], 'Last of the cake for breakfast.', []],
  [14, 'angry', 'Disrespected', '5 J', ['What did you want to say but didn’t?', 'That was my idea. I said it out loud in that room and somebody wrote it down as theirs.'], 'I want to say so tomorrow, calmly.', []],
  [15, 'okay', '', '6 DW', ['What nearly happened?', 'Nearly said the thing. Ended up saying it after lunch instead, and it went fine.'], 'Bought a plant. It has a better posture than I do.', []],
  [16, 'heartbroken', 'Missing someone', '', ['What did you love about it that’s still yours to keep?', 'How to make the bread. The songs, eventually.'], '', []],
  [17, 'tired', 'Foggy', '7 DW', ['What can wait until tomorrow?', 'Nearly all of it, it turns out.'], '', []],
  [18, 'fired', 'Determined', '8.5 TW', ['What are you going after, and what’s the first small move?', 'A whole book, one page a day. First move: a bad page.'], 'Wrote the bad page.', [HILLS, LIGHTS]],
  [19, 'okay', 'Comfortable', '5.5 JT', ['What was the most ordinary good thing today?', 'Sore arms, happily. Carried a couch up two floors with my neighbor.'], '', []],
  [20, 'calm', 'Relieved', '7 D', ['Where were you when things went quiet?', 'Sitting in the car outside my own house with the engine off.'], 'Heard an owl.', []],
  [21, 'stressed', 'Tense', '7 SJ', ['What could you say no to this week?', 'The second meeting about the first meeting.'], '', []],
  [22, 'happy', 'Grateful', '8 TGW', ['Who made today better?', 'The man at the hardware store who drew me a diagram on the back of a receipt.'], 'The tap doesn’t drip now.', []],
  [23, 'calm', 'Rested', '8.5 T', ['What helped you settle?', 'Doing the dishes slowly, with the window open.'], 'Soup on the stove the whole time.', []],
  [24, 'okay', 'On autopilot', '', ['What are you looking forward to?', 'The first cold morning run, the kind where your breath goes ahead of you.'], '', []],
  [25, 'anxious', 'On edge', '5.5 D', ['What’s one thing here you can control?', 'What time I leave the house. So I left early and sat in the parking lot like a champion.'], '', []],
  [26, 'happy', 'Loved', '7.5 TW', ['Who would you like to share this with?', 'My brother. Sent him the picture and he sent back eleven exclamation marks.'], 'Made the soup again.', []],
  [27, 'okay', '', '5.5 J', ['What do you do on autopilot that you’re glad you do?', 'Ten minutes on the floor with my legs up the wall.'], '', []],
  [28, 'calm', '', '6 D', ['What did you not rush?', 'Breakfast. Two eggs, one song at a time.'], '', []],
  [29, 'okay', 'Quiet', '7 W', ['What have you been meaning to write down?', 'The name of that tree. It’s a ginkgo.'], 'Went back to look at the tree twice.', []],
  [30, 'down', 'Discouraged', '5.5 S', ['What’s one small thing you could do for yourself?', 'Put the phone in the other room. It helped more than it should.'], '', []],
  [31, 'fired', 'Inspired', '7.5 DTW', ['Who gets you going?', 'A woman at the pool, easily seventy, doing laps like she had somewhere to be.'], '', []],
  [32, 'stressed', 'Scattered', '5 JT', ['What can you let be good enough?', 'The garage.'], '', []],
  [33, 'happy', 'Hopeful', '7.5 DTW', ['What small thing was better than it had to be?', 'The bus driver waited. He saw me running and he just waited.'], '', []],
  [34, 'calm', 'Grounded', '8 T', ['What can you see clearly now that you couldn’t last week?', 'That I was tired, not lazy.'], '', []],
  [35, 'tired', 'Burned out', '6 J', ['What are you carrying that isn’t yours?', 'Somebody else’s deadline.'], '', []],
  [36, 'okay', '', '7 D', ['If today were weather, what would it be?', 'Gray, no wind, good for walking.'], '', []],
  [37, 'fired', 'Excited', '8 TGW', ['What would you try this week if you knew you couldn’t lose?', 'The hard class. I lost to everyone and grinned the whole way home.'], '', []],
  [38, 'happy', 'Playful', '7.5 G', ['What small thing was better than it had to be?', 'The tacos from the truck by the bank. One taco made me stop walking.'], '', []],
  [39, 'okay', '', '6.5 J', ['What nearly happened?', 'I nearly didn’t go back for more tacos. I went back.'], '', []],
  [40, 'stressed', 'Rushed', '5.5 J', ['What have you handled before that felt this big?', 'The move. That was forty boxes and I’m still here.'], '', []],
  [41, 'calm', 'Content', '7.5 GT', ['What did you not rush?', 'A whole orange, one piece at a time.'], '', []],
  [43, 'happy', 'Joyful', '8 GT', ['What went right that could easily have gone wrong?', 'Found the missing sock. It was inside the other sock.'], '', []],
  [44, 'okay', 'Steady', '7.5 W', ['What was the most ordinary good thing today?', 'Both socks, on both feet.'], '', []],
  [45, 'anxious', 'Worried', '6 D', ['What’s most likely to happen, really?', 'They’ll nod, ask one thing, and go to lunch.'], '', []],
  [46, 'calm', '', '7.5 GT', ['What helped you settle?', 'Sweeping. It turns out I like sweeping.'], '', []],
  [47, 'stressed', 'Under pressure', '6 J', ['What’s the smallest next step?', 'Find the form. Then look at the form.'], '', []],
  [365, 'happy', 'Playful', '', ['What made you laugh?', 'We tried to build a snow fort with half an inch of snow. It came up to my ankles and we defended it all afternoon.'], 'Do this again next year, snow or not.', [HILLS], true],
]
const NEW = 10 // days ago: before that, Drank was still asked
const since = (ago, was) => { if (ago > NEW) return was; const { drink, ...rest } = was; return { read: ago % 2 > 0, ...rest, water: true, train: ago < 7, clean: ago % 3 === 0, squats: ago % 4 === 1 } }
const YES = { D: 'drink', S: 'smoke', J: 'junk', T: 'stretch', G: 'train', W: 'work' }
// Worries by the day they went in the jar: how they ended, if they have, and how many days ago.
const WORRIES = { 47: [['I sent the form to the wrong office', 'yes', 16]], 45: [['Everyone will hate the slides', 'no', 14]], 40: [['The car will never make that noise only once', 'half', 9]], 32: [['I’ll forget every word of my talk and just stand there', '', -2]], 8: [['They’ll find out I only read the first chapter', '', 22]] }
const aYearBefore = date => `${date.slice(0, 4) - 1}${date.slice(4)}`
const once = new Set()
const fresh = p => !once.has(p.id) && once.add(p.id)
// A morning and an evening sitting nearly every day, for a whole year.
const LENGTHS = [[3, 5, 10, 5, 3, 10], [10, 20, 15, 30, 10, 20, 5]]
const satOn = ago => ago % 11 === 4 ? [] : LENGTHS.map((list, evening) => {
  const minutes = list[(ago * 5 + (ago >> 2)) % list.length], turns = BY_LENGTH[minutes], [quote, by] = QUOTES[(ago * 2 + evening) % QUOTES.length]
  return { at: 1e6 - ago * 2 + evening, minutes, quote, by, spirit: turns[Math.floor(ago / 3) % turns.length] }
})
const LINES = ['Rain all morning, then a yellow sort of light.', 'Walked to the water and back.', 'Made too much rice. Ate it.', 'Quiet one. I liked it.', 'Found a good bench.', 'The neighbor’s dog said hello.', 'Swept the porch twice.'], FELT = ['calm', 'okay', 'happy', 'tired', 'grateful', 'okay', 'fired', 'calm', 'confused']
const EARLIER = Array.from({ length: 316 }, (_, i) => 48 + i).map(ago => [ago, FELT[ago * 7 % FELT.length], '', '', ['What did you not rush?', LINES[ago * 3 % LINES.length]], '', []])
const TODAY = [0, 'calm', 'Rested', '7.5', ['What are you grateful for today?', 'Slept straight through, and woke up before the alarm.', 'What are your top 3 priorities today?', 'Call the plumber\nLong run\nBook the train', 'What did you hear when you woke up?', 'Rain on the gutter, then nothing.', 'What did you miss today, and what will you do better tomorrow?', ''], '', []]
const LATER = { 1: ['calm', 'Content', 'Read on the couch until the tea went cold.'], 2: ['tired', '', ''], 4: ['fired', 'Excited', 'Tacos turned the whole day around.'], 6: ['tired', 'Sleepy', 'Too much sun, not enough water.'], 9: ['okay', '', ''], 12: ['calm', '', 'It passed.'] }
const laterOn = ago => { const [mood, closer, text] = LATER[ago] || (ago > 47 && ago % 3 === 0 ? [FELT[ago % FELT.length], '', ''] : ['', '', '']); return { mood, closer, text } }
export const madeUpDays = now => [...MADE_UP, ...EARLIER].map(([ago, mood, closer, log, words, free, photos, starred = false]) => ({
  date: ago === 365 ? aYearBefore(now) : addDays(now, -ago), mood, closer, free, starred, photos: [...photos, ...(HUNG[ago] || []).map(id => ({ id, w: SNAPS[id][0], h: SNAPS[id][1] }))].filter(fresh),
  sleep: log ? parseFloat(log) : null, later: laterOn(ago), evening: ago === 4 ? { mood: 'calm', closer: 'Content', text: 'Early night.' } : { mood: '', closer: '', text: '' }, habits: ago && ago < 42 ? { ...(log ? since(ago, Object.fromEntries(Object.entries(YES).map(([letter, kind]) => [kind, log.includes(letter)]))) : {}), smoke: false } : {},
  sits: ago ? satOn(ago) : satOn(ago).slice(0, 1), drinks: { coffee: ago % 3, energy: ago % 5 === 0 ? 1 : 0, tea: ago % 4 === 1 ? 2 : ago % 2 },
  worries: (WORRIES[ago] || []).map(([text, ended, when]) => ({ at: ago, text, ended, opens: addDays(now, ended ? -when : when) })), createdAt: ago ? 1 : new Date().setHours(8, 0, 0, 0), updatedAt: 1,
  asks: [...words, ...(WEEK[ago] ? ['What’s one thing for next week?', WEEK[ago]] : [])].filter((_, i) => i % 2 === 0).map((q, i) => ({ q, a: [...words, 0, WEEK[ago]][i * 2 + 1] })),
}))
