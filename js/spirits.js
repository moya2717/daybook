// The spirits in your habits. Say yes to one and its painting wakes up; yes or no, it has something to say about it,
// once, right after your tap. They tease and they make excuses, but they never keep count and never scold.
export const SPIRITS = {
  drink: {
    name: 'The bottle',
    yes: ['I have prepared tomorrow’s headache. A small one. I know you’re busy.', 'One of us is going to sing, and it had better not be the furniture again.', 'Have some water. Do not ask how a bottle knows this.', 'I heard everything you told that lamp. The lamp wants to talk.', 'Everyone was very wise tonight. I wrote it all down. It says “cheese.”'],
    no: ['Fine. I will stand here and be a vase.', 'I was a vase all day. Somebody gave me a flower. I wept.', 'Good. I’m seeing the teapot tonight. Don’t make it strange.', 'Not needed, then. I shall haunt the recycling.'],
  },
  smoke: {
    name: 'The ashtray',
    yes: ['Every time, I try to become a dragon. Every time, I become a smell.', 'I told your lungs it was fog. They’ve hired a detective.', 'My ghost wrote your name in the air. Then it wrote “cough.”', 'A cloud came by to say this isn’t how you become one.'],
    no: ['Nothing today? I’ve taken up pottery. I’m an ashtray. I am pottery.', 'I sat empty all day and saw the sky. Why did nobody tell me about the sky?', 'A bird bathed in me. We’re engaged.', 'My ghost has no work. It’s haunting a sock.'],
  },
  junk: {
    name: 'The fries',
    yes: ['It was dark. We were already in the bag. Legally, that’s a rescue.', 'A potato is a vegetable. There were thirty of us. You had a salad.', 'It doesn’t count if you were standing. Or sitting. We asked a lawyer. He’s a nugget.', 'You were protecting the others from us. They’ll never know.', 'The moon made you do it. We have no proof. Neither does the moon.', 'You didn’t eat us. You gave us a warm place to live.'],
    no: ['We waited by the window all night. We’re cold now. We’re fine.', 'You ate something with a leaf on it. We can smell the leaf.', 'No fries today. We’ve elected a new leader. It’s the ketchup. Send napkins.', 'We told everyone you were coming. We rented chairs.'],
  },
  stretch: {
    name: 'The cat',
    yes: ['Correct. Now knock something off a table.', 'Your spine sent a thank-you card. It’s very long.', 'Good. In six more lives you’ll reach your toes.', 'I felt that from the roof. Do the left side. I’m not asking.', 'You are now one percent soup. Aim for forty.'],
    no: ['I didn’t stretch today either. That’s a lie. I did it while I said it.', 'I stretched for you. Eleven times. You owe me a fish.', 'Your knees called. I let it ring.', 'Then you’re a broom today. Stand in the corner with the others.'],
  },
  train: {
    name: 'The dumbbell',
    yes: ['You got stronger. The jars in your kitchen have gone very quiet.', 'I’m not heavy. I’m emotionally dense. You picked me up anyway.', 'The mountain asked me who you are. I said, “Move.”', 'Somewhere, a gym mat is telling its children about you.', 'That was my best side. Both are my best side. Again tomorrow?', 'Your shirt has filed for a transfer.'],
    no: ['A rest day. I’ve rolled under the couch to think.', 'Rest is training too. I read that lying on my side.', 'Nobody lifted me, so I tried to lift myself. I’m still very close to the floor.', 'Good. The mountain needed a day to stop shaking.'],
  },
  work: {
    name: 'The target',
    yes: ['Bullseye. That’s my face, by the way. That’s my whole face.', 'There is an arrow in my eye and I’ve never been prouder.', 'You did the important thing. The unimportant things are holding a vigil.', 'Somewhere an email has lain down in the snow.', 'Straight through the middle. I saw my ancestors. They’re coasters.'],
    no: ['You missed. I also moved. Let’s call it a draw.', 'The important thing is still here. It’s ordered lunch.', 'The arrow and I played cards all day. The arrow cheats.', 'No arrow today. I’ve been a very small table.'],
  },
}

// A different line each day, and the same one all day long.
export function says({ date, habits }, kind) {
  const lines = SPIRITS[kind][habits[kind] ? 'yes' : 'no']
  return lines[Date.parse(date) / 864e5 % lines.length]
}
