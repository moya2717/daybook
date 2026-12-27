// One good prompt a day. Each asks for one thing, so a single line can be a whole answer. It takes turns between how
// you feel and what you lived, and it's always one you haven't had before, until you've had them all. Then the oldest comes back.
export const FOR_MOOD = {
  fired: ['What lit the fire?', 'What are you going after, and what’s the first small move?', 'What did you do lately that you’d quietly brag about?', 'Who gets you going?', 'Where would you like this energy to go?', 'What would you try this week if you knew you couldn’t lose?', 'What used to scare you that doesn’t anymore?', 'What does winning look like right now?'],
  happy: ['Which moment would you keep from today?', 'Who made today better?', 'What went right that could easily have gone wrong?', 'What do you want to remember about feeling like this?', 'What helped you get here?', 'What made you laugh?', 'Who would you like to share this with?', 'What small thing was better than it had to be?'],
  calm: ['Where were you when things went quiet?', 'What did you not rush?', 'What used to be loud in your life that’s quiet now?', 'What would you keep exactly as it is?', 'What helped you settle?', 'What can you see clearly now that you couldn’t last week?', 'Look up. What’s one thing in front of you worth noticing?', 'What’s enough, just as it is?'],
  okay: ['What’s one thing about today you’d like to remember?', 'What was the most ordinary good thing today?', 'What would have turned okay into good?', 'What nearly happened?', 'What are you looking forward to?', 'What do you do on autopilot that you’re glad you do?', 'If today were weather, what would it be?', 'What have you been meaning to write down?'],
  tired: ['What took the most out of you?', 'What did you get through anyway?', 'What can wait until tomorrow?', 'What kind of tired is this: body, mind or heart?', 'What would real rest look like?', 'What could you put down for tonight?', 'What gave you a little energy back?', 'What are you carrying that isn’t yours?'],
  stressed: ['What’s taking up the most room in your head?', 'Which part of this is yours to fix?', 'What’s the smallest next step?', 'What would you tell a friend with this on their plate?', 'What can you let be good enough?', 'What have you handled before that felt this big?', 'What could you say no to this week?', 'Will this still matter in a month?'],
  anxious: ['What is your stomach trying to tell you?', 'What’s most likely to happen, really?', 'Where do you feel it in your body?', 'What do you know for sure right now?', 'What’s one thing here you can control?', 'When did a worry like this turn out fine?', 'What would help you feel a little safer?', 'What can this worry hand over until tomorrow?'],
  heartbroken: ['What hurts the most right now?', 'What do you miss?', 'What do you wish you could say to them?', 'Who could you sit with this week?', 'What did you love about it that’s still yours to keep?', 'What would you tell a friend whose heart felt like this?', 'What got you through today?', 'What would be a kindness to yourself tonight?'],
  down: ['What’s weighing on you?', 'What do you wish someone knew about today?', 'What was one small thing that didn’t hurt?', 'Who could you talk to about this?', 'What do you need right now?', 'When did you last feel like yourself?', 'What would make tomorrow a little lighter?', 'What has helped before?'],
  angry: ['What set you off?', 'What did you want to say but didn’t?', 'What was unfair about it?', 'What’s under the anger?', 'What line got crossed?', 'What would settle this for you?', 'What might the other person not know?', 'What do you want to do with this once it cools?'],
  grateful: ['What are you glad happened?', 'Who deserves a thank-you, and for what?', 'What did someone do for you that they didn’t have to?', 'What do you have now that you once only hoped for?', 'What ordinary thing would you miss if it were gone?', 'What hard thing are you oddly thankful for?', 'What arrived at just the right time?', 'What would you like to give back, and to whom?'],
  confused: ['What doesn’t add up?', 'Which part of it is clear?', 'What are you torn between?', 'What question would clear this up?', 'Who might see this better than you can?', 'What changed that you haven’t caught up with yet?', 'If you had to guess, what would you say?', 'What could you leave unsolved for tonight?'],
}

export const ABOUT_YOU = [
  'What’s one moment from today you’d like to keep?', 'What did someone say lately that stuck with you?', 'What have you been thinking about?', 'What surprised you today?',
  'What did you make, fix or finish, even a small one?', 'What are you proud of that nobody saw?', 'What was the hardest ten minutes?', 'What do you want tomorrow to feel like?',
  'What makes more sense to you now than it used to?', 'Who’s on your mind, and why them?', 'What would you tell yourself from a year ago?', 'What did you see lately that was worth a picture?',
  'What idea won’t leave you alone?', 'What did you learn the hard way?', 'What are you getting better at?', 'Where does your mind go when you’re moving?',
  'What are you building toward?', 'What did today remind you of?', 'What do you want more of in your life?', 'What did someone in your family say that you want to keep?',
  'What have you changed your mind about?', 'When did you last lose track of time?', 'What are you avoiding, just between you and this page?', 'What’s a story you love to tell? One line of it will do.',
  'What are you grateful for, and why that?', 'What idea from a book or a show is still with you?', 'What did you used to love doing?', 'What are you ready to let go of?',
  'If today had a title, what would it be?', 'Who do you want to be a little more like?', 'What did you say no to, or wish you had?', 'What’s one thing you’re sure of?',
  'What does a good day look like for you right now?', 'Who have you been meaning to call?', 'What are you curious about?', 'What would you like to be remembered for this week?',
]

// When you've started and want to keep going, one of these pulls out the next piece. They fit anything you wrote.
export const KEEP_GOING = [
  'What happened right before that?', 'How did that feel?', 'Why does that matter to you?', 'What did you see, hear or smell?', 'What did you leave out?', 'What happened next?',
  'What does this remind you of?', 'What would you do differently?', 'What do you think they were feeling?', 'What’s the part you’d underline?', 'What do you want to do about it, if anything?', 'What do you know now that you didn’t this morning?',
]

const takeTurns = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(Boolean)
export const promptsFor = mood => takeTurns(FOR_MOOD[mood], ABOUT_YOU)

// The first one you've never been asked. Once you've had them all, the one you had longest ago.
export function freshest(list, asked) {
  const last = new Map(asked.map((q, i) => [q, i]))
  return list.find(q => !last.has(q)) || list.reduce((a, b) => last.get(b) < last.get(a) ? b : a)
}
