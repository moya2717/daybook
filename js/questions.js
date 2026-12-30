// One good prompt a day. Each asks for one thing, so a single line can be a whole answer. It takes turns between how you
// feel and something else, and it's always one you haven't had before, until you've had them all. Then the oldest comes back.
import { LIGHTER } from './moods.js'

// Every day asks these three. A different one comes after the first two, and the last is for the evening.
export const GRATITUDE = 'What are you grateful for today?'
export const PRIORITIES = 'What are your top 3 priorities today?'
export const NIGHTLY = 'What did you miss today, and what will you do better tomorrow?'

// And this one is for the end of a week.
export const WEEKLY = 'What’s one thing for next week?'
export const REGULARS = [GRATITUDE, PRIORITIES, NIGHTLY, WEEKLY]

export const FOR_MOOD = {
  fired: ['What’s pulling you forward?', 'What could you start before you feel ready?', 'What lit the fire?', 'What are you going after, and what’s the first small move?', 'What did you do lately that you’d quietly brag about?', 'Who gets you going?', 'Where would you like this energy to go?', 'What would you try this week if you knew you couldn’t lose?', 'What used to scare you that doesn’t anymore?', 'What does winning look like right now?'],
  happy: ['What’s good that you nearly didn’t notice?', 'What would you like to hold on to from this stretch of your life?', 'Who made today better?', 'What went right that could easily have gone wrong?', 'If this feeling had a song, what’s playing?', 'What helped you get here?', 'What made you laugh?', 'Who would you like to share this with?', 'What small thing was better than it had to be?', 'Which moment would you keep from today?'],
  calm: ['What are you not worried about anymore?', 'What does your quiet place look like?', 'Where were you when things went quiet?', 'What did you not rush?', 'What used to be loud in your life that’s quiet now?', 'What would you keep exactly as it is?', 'What helped you settle?', 'What can you see clearly now that you couldn’t last week?', 'Look up. What’s one thing in front of you worth noticing?', 'What’s enough, just as it is?'],
  okay: ['What would make this an unexpectedly good day?', 'What’s steady in your life that you rarely mention?', 'What did today need a little more of?', 'What was the most ordinary good thing today?', 'What would have turned okay into good?', 'What nearly happened?', 'What are you looking forward to?', 'What do you do on autopilot that you’re glad you do?', 'If today were weather, what would it be?', 'What have you been meaning to write down?'],
  tired: ['What’s the least you can do and still be proud of?', 'Who could carry one thing for you?', 'What took the most out of you?', 'What did you get through anyway?', 'What can wait until tomorrow?', 'What kind of tired is this: body, mind or heart?', 'What would real rest look like?', 'What could you put down for tonight?', 'What gave you a little energy back?', 'What are you carrying that isn’t yours?'],
  stressed: ['What’s urgent, and what only feels urgent?', 'What are you doing well under all of this?', 'What’s taking up the most room in your head?', 'Which part of this is yours to fix?', 'What’s the smallest next step?', 'What would you tell a friend with this on their plate?', 'What can you let be good enough?', 'What have you handled before that felt this big?', 'What could you say no to this week?', 'Will this still matter in a month?'],
  anxious: ['What would you do if you weren’t afraid of it?', 'What has never gone as badly as you feared?', 'What is your stomach trying to tell you?', 'What’s most likely to happen, really?', 'Where do you feel it in your body?', 'What do you know for sure right now?', 'What’s one thing here you can control?', 'When did a worry like this turn out fine?', 'What would help you feel a little safer?', 'What can this worry hand over until tomorrow?'],
  heartbroken: ['What do you want to say today, even if nobody hears it?', 'What’s one thing that still feels like yours?', 'What hurts the most right now?', 'What do you miss?', 'What do you wish you could say to them?', 'Who could you sit with this week?', 'What did you love about it that’s still yours to keep?', 'What would you tell a friend whose heart felt like this?', 'What got you through today?', 'What would be a kindness to yourself tonight?'],
  down: ['What would you like someone to ask you?', 'What’s one thing you can leave undone without harm?', 'What’s weighing on you?', 'What do you wish someone knew about today?', 'What was one small thing that didn’t hurt?', 'Who could you talk to about this?', 'What do you need right now?', 'When did you last feel like yourself?', 'What would make tomorrow a little lighter?', 'What has helped before?'],
  angry: ['What do you need that you’re not getting?', 'What part of this can you put down?', 'What set you off?', 'What did you want to say but didn’t?', 'What was unfair about it?', 'What’s under the anger?', 'What line got crossed?', 'What would settle this for you?', 'What might the other person not know?', 'What do you want to do with this once it cools?'],
  grateful: ['What’s something small that always works?', 'Which old mistake are you glad you made?', 'What’s easier because of someone else?', 'Who deserves a thank-you, and for what?', 'What did someone do for you that they didn’t have to?', 'What do you have now that you once only hoped for?', 'What ordinary thing would you miss if it were gone?', 'What hard thing are you oddly thankful for?', 'What arrived at just the right time?', 'What would you like to give back, and to whom?'],
  confused: ['What would you do if both answers were fine?', 'What do you already know but haven’t said?', 'What doesn’t add up?', 'Which part of it is clear?', 'What are you torn between?', 'What question would clear this up?', 'Who might see this better than you can?', 'What changed that you haven’t caught up with yet?', 'If you had to guess, what would you say?', 'What could you leave unsolved for tonight?'],
}

// Everything else, by the kind of thing it asks for. No two days in a row ask for the same kind.
export const ABOUT_YOU = {
  playful: ['If someone narrated your day, what’s their first line?', 'What would a very honest sign on your door say?', 'Today was a meal. What was served?', 'Which tiny opinion will you defend forever?', 'If today had a title, what would it be?', 'What in your home has seen too much?', 'Who or what was today’s villain? A printer counts.', 'What are you suspiciously good at?',
    'What would your shoes say about today?', 'Which animal would have handled today best?', 'What rule would you make for everyone, for one day only?', 'When you were ten, what were you completely sure about?', 'What did you argue with today that couldn’t argue back?'],
  noticed: ['What can you hear from where you are?', 'What’s the light like right now?', 'What did you walk past today that you’d usually miss?', 'What surprised you today?', 'What sound goes with this time of year?', 'What did someone say lately that stuck with you?', 'What color was today, and why that one?', 'What did you see lately that was worth a picture?',
    'What smelled good lately?', 'What did your hands do today?', 'What’s different on your street?', 'What did you overhear?'],
  memory: ['What did your first kitchen smell like?', 'Which journey do you still think about?', 'What song takes you somewhere, and where?', 'What did someone in your family say that you want to keep?', 'What did someone teach you that you still do their way?', 'What did you used to love doing?', 'What meal could you still taste if you tried?', 'What did today remind you of?',
    'What’s a story you love to tell? One line of it will do.', 'What did you once own that you still think about?', 'When did you last lose track of time?', 'What place do you go back to in your head?'],
  whatIf: ['If you could be excellent at one thing by Friday, what?', 'If you had to teach a class tomorrow, what would it be on?', 'What would you do with one extra hour today?', 'If you opened a tiny shop, what would it sell?', 'What would you learn if you didn’t mind being bad at it?', 'If you woke up fluent in something, what would you pick?', 'If the power went out tonight, what would you do?', 'What would you ask someone from a hundred years ago?',
    'If you could keep one place exactly as it is, which one?', 'If tomorrow were a free day, how would it start?', 'What would you build if the parts just turned up?'],
  aLine: ['What would you say to the person you’ll be tonight?', 'Who deserves better news from you?', 'Write one line to someone who helped you.', 'Who’s on your mind, and why them?', 'What would you text an old friend right now?', 'What would you tell yourself from a year ago?', 'One line to yourself a year from now. What does it say?', 'Who have you been meaning to call?',
    'Thank someone who will never read this.', 'What would a postcard from today say?', 'Who do you want to be a little more like?', 'What do you wish you’d said out loud this week?', 'Who taught you something without knowing it?'],
  lived: ['What are you quietly getting through?', 'What did practice give you that luck couldn’t?', 'What did you make, fix or finish, even a small one?', 'What are you proud of that nobody saw?', 'What was the hardest ten minutes?', 'What are you getting better at?', 'What did you put off, and what happened?', 'What did you learn the hard way?',
    'What do you want tomorrow to feel like?', 'What did you say no to, or wish you had?', 'What took longer than it should have?', 'Where does your mind go when you’re moving?'],
  thinking: ['What do you know how to do that you never think about?', 'What question have you been carrying around?', 'What idea won’t leave you alone?', 'What makes more sense to you now than it used to?', 'What are you curious about?', 'What have you changed your mind about?', 'What are you building toward?', 'What idea from a book or a show is still with you?', 'What’s one thing you’re sure of?', 'What are you avoiding, just between you and this page?',
    'What do you want more of in your life?', 'What are you ready to let go of?', 'What does a good day look like for you right now?', 'What have you been thinking about?', 'What are you doing now that you’ll thank yourself for?', 'What would you like to be remembered for this week?'],
}
const LIGHT_ONLY = ['playful', 'whatIf'] // a hard day gets the gentle kinds
const kindsFor = mood => Object.keys(ABOUT_YOU).filter(kind => LIGHTER.includes(mood) || !LIGHT_ONLY.includes(kind))

// When you've started and want to keep going, one of these pulls out the next piece. They fit anything you wrote.
export const KEEP_GOING = [
  'What happened right before that?', 'How did that feel?', 'Why does that matter to you?', 'What did you see, hear or smell?', 'What did you leave out?', 'What happened next?',
  'What does this remind you of?', 'What would you do differently?', 'What do you think they were feeling?', 'What’s the part you’d underline?', 'What do you want to do about it, if anything?', 'What do you know now that you didn’t this morning?',
]

const KIND = new Map([['mood', Object.values(FOR_MOOD).flat()], ...Object.entries(ABOUT_YOU)].flatMap(([kind, list]) => list.map(q => [q, kind])))
export const promptsFor = mood => [...FOR_MOOD[mood], ...kindsFor(mood).flatMap(kind => ABOUT_YOU[kind])]

// What to ask next: about your mood one time, and the next time something from the kind you've gone longest without.
export function nextPrompt(mood, asked) {
  const past = asked.map(q => KIND.get(q)).filter(Boolean)
  const others = kindsFor(mood).sort((a, b) => past.lastIndexOf(a) - past.lastIndexOf(b)).flatMap(kind => ABOUT_YOU[kind])
  return freshest(past.at(-1) === 'mood' ? [...others, ...FOR_MOOD[mood]] : [...FOR_MOOD[mood], ...others], asked)
}

// The first one you've never been asked. Once you've had them all, the one you had longest ago.
export function freshest(list, asked) {
  const last = new Map(asked.map((q, i) => [q, i]))
  return list.find(q => !last.has(q)) || list.reduce((a, b) => last.get(b) < last.get(a) ? b : a)
}
