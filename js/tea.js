// The tea corner: what you drank today, and the old tea master, who has a word for every mood.
export const DRINKS = { coffee: ['coffee', 'coffees'], energy: ['energy drink', 'energy drinks'], tea: ['tea', 'teas'] }

export const count = (kind, n) => `${n} ${DRINKS[kind][n === 1 ? 0 : 1]}`
export const tally = drinks => Object.keys(DRINKS).filter(k => drinks[k]).map(k => count(k, drinks[k])).join(', ')
export const total = days => Object.fromEntries(Object.keys(DRINKS).map(k => [k, days.reduce((n, day) => n + (day.drinks[k] || 0), 0)]))
export const most = (a, b) => Object.fromEntries(Object.keys(DRINKS).filter(k => a[k] || b[k]).map(k => [k, Math.max(a[k] || 0, b[k] || 0)]))

const SAYINGS = {
  fired: ['A full boil makes a fine noise. Pour before it all turns to steam.', 'Good, there is fire. Now, what are we cooking?', 'The mountain likes a goat who starts early and packs a snack.', 'Strike while the kettle sings. Then sit down and drink what you made.'],
  happy: ['Drink this one slowly. It is the good tin.', 'Joy does not need a reason, but it does like a second cup.', 'Remember the way here. You will want to visit again.', 'A laugh warms the pot faster than wood does.'],
  calm: ['Still water shows the whole sky. No need to stir it.', 'Nothing to fix. My favorite kind of afternoon.', 'The garden grew today and nobody shouted at it.', 'Quiet is also a guest. Set out a cup.'],
  okay: ['Plain rice, plain tea, plain day. I have built a long life out of these.', 'Not every cup must be the best cup. This one is warm.', 'The path between two mountains is still the path.', 'An ordinary day is a good chair. Sit.'],
  tired: ['Even the kettle comes off the fire at night.', 'You carried enough. Put it by the door. It will not walk away.', 'The field rests under snow, and nobody calls it lazy.', 'One line, one sip, then bed. The mountain will be there.'],
  stressed: ['You have one mouth. Drink from one cup.', 'I once tried to climb four hills in one morning. I have only four legs, and they all disagreed.', 'A knot likes to be looked at before it is pulled.', 'Set the tray down first. Then we will see what is on it.'],
  anxious: ['The kettle shakes hardest just before it is ready.', 'Fog makes every bush a tiger. Wait a little. Most of them are bushes.', 'Hold the warm cup with both hands. That is all this minute asks.', 'My knees have shaken on every mountain I ever climbed.'],
  heartbroken: ['When a good bowl breaks, we sit with it before anyone says the word mend.', 'You loved well. The cup is empty and your hands are still warm.', 'No wise words tonight. I have put the kettle on, and I am staying.', 'Grief takes the best cushion. Let it. There is room for you here too.'],
  down: ['Rain today. Come under the roof. You do not have to be good company.', 'Some days the tea is only hot water, and hot water is still warm.', 'The lotus does not argue with the mud. It takes its time.', 'Small sips. Nobody is counting.'],
  angry: ['Too hot to drink. Set it down. It will still be your tea in a while.', 'I have horns too. I have found the wall is rarely sorry.', 'Fire boils the water and fire burns the house. Tell me where you would like it.', 'Someone stepped on your garden. Of course you noticed.'],
  grateful: ['Thank the cup too. It has held everything you ever gave it.', 'I thank the rice, the rain and the mouse who left me some of both. Start anywhere.', 'A full heart pours better than a full pot.', 'Bow a little. It is good for the heart, and for the back.'],
  confused: ['Muddy tea. Let it sit. The leaves know where the bottom is.', 'I have been lost on my own mountain. I sat down, and the path came back for me.', 'Not knowing is also a chair. You may sit in it.', 'Turn the cup around. Perhaps that is not the handle.'],
}
// A different one each day, and the same one all day long.
export const saying = ({ date, mood }) => SAYINGS[mood][Date.parse(date) / 864e5 % SAYINGS[mood].length]
