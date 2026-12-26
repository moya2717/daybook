// Made-up days for the preview and the sample booklet. Nobody's real journal.
import { addDays } from './dates.js'
import { QUOTES } from './sit.js'
const HILLS = { id: 'hills', w: 1600, h: 1200 }, COFFEE = { id: 'coffee', w: 1200, h: 1200 }, LIGHTS = { id: 'lights', w: 1200, h: 1600 }
// how long ago, mood, question and answer (then maybe a follow-up and its answer), free thought, pictures
const MADE_UP = [
  [1, 'happy', ['Which moment would you keep from today?', 'Coffee before anyone else was up. The kitchen was cold and the cup was hot, and for five whole minutes nobody needed anything.', 'What did you see, hear or smell?', 'The kettle ticking as it cooled. One bird that would not stop talking.'], 'Finished the shelf. It’s level, which surprised me.', [COFFEE]],
  [2, 'calm', ['What did you not rush?', 'The walk home. I took the long way, past the water, and left my phone in my pocket.'], 'Sky looked like someone had painted it and then leaned on it while it was wet.', [HILLS]],
  [3, 'tired', ['What did you get through anyway?', 'The last two hours. I made a list of three things and did three things.'], 'Soup, then bed. Good soup.', []],
  [5, 'fired', ['What did you do lately that you’d quietly brag about?', 'I ran the big hill without stopping. Halfway up I started bargaining with myself, and then I got bored of bargaining and just kept going.', 'What do you know now that you didn’t this morning?', 'That the voice that says stop shows up long before I actually have to.'], 'Also sent the message I’d been putting off for a week. Took four minutes.', []],
  [6, 'okay', ['What was the most ordinary good thing today?', 'Groceries at four. A kid in the next line was explaining sharks to his grandfather, who was asking very good questions.'], '', []],
  [7, 'stressed', ['What’s the smallest next step?', 'Open the file. That’s it. Not finish it, open it.'], 'Three things due on the same day. Wrote them down and the pile got smaller.', []],
  [8, 'anxious', ['What’s most likely to happen, really?', 'Afraid I’ll go blank. Most likely I’ll be slow for a minute, then fine, like every other time.'], 'Going over it once more, then lights out.', []],
  [9, 'happy', ['What made you laugh?', 'An old friend called out of nowhere and we got onto the broken tent again. It gets worse each time we tell it. By now there were wolves.'], 'Call more people out of nowhere.', [LIGHTS, COFFEE]],
  [10, 'down', ['What was one small thing that didn’t hurt?', 'The dog next door leaned on my leg like I was a fence.'], 'Missing people today. Looked through old photos, and that helped a little.', []],
  [13, 'calm', ['What’s enough, just as it is?', 'Rain on the window, forty pages, tea that stayed warm because I actually drank it.'], '', []],
  [14, 'angry', ['What did you want to say but didn’t?', 'That was my idea. I said it out loud in that room and somebody wrote it down as theirs.'], 'I want to say so tomorrow, calmly.', []],
  [15, 'okay', ['What nearly happened?', 'Nearly said the thing. Ended up saying it after lunch instead, and it went fine.'], 'Bought a plant. It has a better posture than I do.', []],
  [16, 'heartbroken', ['What did you love about it that’s still yours to keep?', 'How to make the bread. The songs, eventually.'], '', []],
  [17, 'tired', ['What can wait until tomorrow?', 'Nearly all of it, it turns out.'], '', []],
  [18, 'fired', ['What are you going after, and what’s the first small move?', 'A whole book, one page a day. First move: a bad page.'], 'Wrote the bad page.', [HILLS, LIGHTS]],
  [20, 'calm', ['Where were you when things went quiet?', 'Sitting in the car outside my own house with the engine off.'], 'Heard an owl.', []],
  [21, 'stressed', ['What could you say no to this week?', 'The second meeting about the first meeting.'], '', []],
  [22, 'happy', ['Who made today better?', 'The man at the hardware store who drew me a diagram on the back of a receipt.'], 'The tap doesn’t drip now.', []],
  [24, 'okay', ['What are you looking forward to?', 'The first cold morning run, the kind where your breath goes ahead of you.'], '', []],
]
const SAT = [2, 3, 5, 9, 13, 16, 20, 21]
export const madeUpDays = now => MADE_UP.map(([ago, mood, words, free, photos]) => ({
  date: addDays(now, -ago), mood, free, photos,
  sits: SAT.includes(ago) ? [{ at: ago, minutes: ago % 2 ? 10 : 15, quote: QUOTES[SAT.indexOf(ago)][0], by: QUOTES[SAT.indexOf(ago)][1] }] : [], drinks: { coffee: ago % 3, energy: ago % 5 === 0 ? 1 : 0, tea: ago % 4 === 1 ? 2 : ago % 2 }, createdAt: 1, updatedAt: 1,
  asks: words.filter((_, i) => i % 2 === 0).map((q, i) => ({ q, a: words[i * 2 + 1] })),
}))
