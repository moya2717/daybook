// One good prompt a day. It takes turns between how you feel and what you lived, and it's always one you haven't
// had before, until you've had them all. Then the oldest comes back.
export const FOR_MOOD = {
  fired: ['What lit the fire today? Start at the moment it caught.', 'What are you going after, and what’s the first move?', 'What did you do today that you’d brag about?', 'Who got you going, and what did they do?', 'You have all this energy. Where should it go?', 'What would you try this week if you knew you couldn’t lose?', 'What used to scare you that doesn’t anymore?', 'What does winning look like to you right now?'],
  happy: ['Describe the best five minutes of today.', 'Who made today better, and how?', 'What went right that could easily have gone wrong?', 'What do you want to remember about feeling like this?', 'What did you do that led to this mood?', 'Which moment would you play again, start to finish?', 'What made you laugh? Set the scene.', 'Who would you want to share today with?'],
  calm: ['Where were you when things went quiet today?', 'What did you not rush?', 'What used to be loud in your life that’s quiet now?', 'What would you keep exactly as it is?', 'What helped you get to calm today?', 'What can you see clearly tonight that you couldn’t last week?', 'Describe the room you’re in right now.', 'What’s enough for you, just as it is?'],
  okay: ['Walk through today from the moment you woke up.', 'What was the most ordinary part of today, and what was good about it?', 'What would have turned today from okay to good?', 'What nearly happened today?', 'What are you looking forward to?', 'What did you do on autopilot today?', 'Pick one hour from today and describe it.', 'What have you been meaning to write down?'],
  tired: ['What took the most out of you today?', 'What did you get through anyway?', 'What can wait until tomorrow?', 'What kind of tired is this: body, mind or heart?', 'What would real rest look like this week?', 'What were you still doing when you should have stopped?', 'What gave you a little energy back today?', 'What are you carrying that isn’t yours?'],
  stressed: ['What’s taking up the most space in your head? Put all of it here.', 'Which part of this is yours to fix, and which isn’t?', 'What’s the smallest next step?', 'What would you tell a friend with this on their plate?', 'When did it start building up?', 'What have you handled before that felt this big?', 'What could you say no to this week?', 'What will this look like a month from now?'],
  anxious: ['What is your stomach trying to tell you?', 'What are you afraid might happen? Then write what’s most likely.', 'Where do you feel it in your body, and when did it start?', 'What do you know for sure right now?', 'What’s one thing here you can control?', 'When did a worry like this turn out fine?', 'What would help you feel safe tonight?', 'What have you been putting off because of this feeling?'],
  heartbroken: ['What hurts the most tonight?', 'What do you miss?', 'What do you wish you could say to them?', 'Who can you call or sit with this week?', 'What did you love about it that’s still yours to keep?', 'What would you tell a friend whose heart felt like this?', 'What got you through today?', 'What has your heart come back from before?'],
  down: ['What’s weighing on you? Say it plainly.', 'What do you wish someone knew about today?', 'What was one small thing today that didn’t hurt?', 'Who could you talk to about this?', 'What do you need right now?', 'When did you last feel like yourself, and what were you doing?', 'What would make tomorrow a little lighter?', 'What has helped before?'],
  angry: ['What set you off? Tell it from the start.', 'What did you want to say but didn’t?', 'What was unfair about it?', 'What’s under the anger?', 'What line got crossed?', 'What would settle this for you?', 'How would the other person tell this story?', 'What do you want to do with this once it cools?'],
}

export const ABOUT_YOU = [
  'Tell one moment from today like a story. Where were you?', 'What did someone say today that stuck with you?', 'What have you been thinking about lately?', 'What surprised you today?',
  'What did you make or fix today, and what did it teach you?', 'What are you proud of that nobody saw?', 'What was the hardest ten minutes, and how did you get through?', 'What do you want tomorrow to look like?',
  'What clicked today that didn’t yesterday?', 'Who did you spend time with, and how are they really doing?', 'What would you tell yourself from a year ago?', 'What did you see today that you’d take a picture of?',
  'What idea won’t leave you alone?', 'What did you learn the hard way?', 'What are you getting better at?', 'Where did your mind go when you were moving?',
  'What are you building toward?', 'What did today remind you of?', 'What do you want more of in your life?', 'What did someone in your family say that you want to keep?',
  'What have you changed your mind about?', 'When did you lose track of time?', 'What are you avoiding?', 'What’s a story you always tell? Write it down once, properly.',
  'What are you grateful for tonight, and why that?', 'What idea from a book or a show is still with you?', 'What did you used to love doing that you miss?', 'What do you want to let go of?',
  'If today had a title, what would it be, and why?', 'Who do you want to be more like?', 'What did you say no to, or wish you had?', 'What’s one thing you’re sure of?',
  'What does a good day look like for you right now?', 'Who have you been meaning to call, and what would you say?', 'What are you curious about?', 'What would you write about if nobody ever read it?',
]

// When you've started and want to keep going, one of these pulls out the next piece. They fit anything you wrote.
export const KEEP_GOING = [
  'What happened right before that?', 'What did you feel, and where in your body?', 'Why does that matter to you?', 'What did you see, hear or smell?', 'What did you leave out?', 'What happened next?',
  'What does this remind you of?', 'What would you do differently?', 'What do you think they were feeling?', 'What’s the part you’d underline?', 'What do you want to do about it?', 'What do you know now that you didn’t this morning?',
]

const takeTurns = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(Boolean)
export const promptsFor = mood => takeTurns(FOR_MOOD[mood], ABOUT_YOU)

// The first one you've never been asked. Once you've had them all, the one you had longest ago.
export function freshest(list, asked) {
  const last = new Map(asked.map((q, i) => [q, i]))
  return list.find(q => !last.has(q)) || list.reduce((a, b) => last.get(b) < last.get(a) ? b : a)
}
