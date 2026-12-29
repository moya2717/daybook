# WarriorGarden

A private daily journal for your phone. It opens on one question: what mood are you in? Tap a painting, pick a closer word if one fits, and it asks what you're grateful for, your top 3 priorities and one thing more, and a single line is a whole answer. The page turns with the day: at noon the morning folds into a line for each answer and leaves you a place of its own for the afternoon, and at 5 it asks what you missed and what you'll do better tomorrow. Midday and the evening can each have a mood of their own, so a day keeps up to three. That last part comes back above the next morning's priorities. If you get stuck, **Help me keep going** asks the next thing. The free thought box takes anything else, pictures go in too, and three cups count your coffee, energy drinks and tea. A few quick taps keep last night's sleep in the morning and nine habits in the evening, and a blank stays a blank, not a no. Each habit has a spirit in it with an opinion. An old tea master has a word for every mood, and a timer with a bell keeps your meditation: a brush paints an animal's outline as the minutes pass, the longer you sit the bigger the animal, from a hummingbird at 3 minutes to a phoenix at 30, and it wakes when you sit all the way through, and each sitting leaves a line from an old book on the day. On an anxious or stressed day you can seal a worry in a jar, and a month later it asks whether it happened. Everything saves as you type.

- **Today** opens straight to the day. Until 4 AM it's still last night. It brings back what you wrote a year, a month or a week ago, unless that was a hard day.
- **Look back** has five pages. **Days** shows a painting for every day and each one in a line of your own words, with all of it a tap away, and searches everything you've written, or shows only the days you starred. **Photos** hangs every picture on one wall, and puts the ones you pick on a sheet to save or print. **Numbers** shows a small climber on a mountain that grows as you write, the month's counts, your moods on days you meditated and days you didn't, and a pond where every animal you finish painting comes to live, a fresh one each month, with the old ones kept and the year's spirits counted under them. **Story** goes a chapter a week, looks each finished week over and asks for one thing for the next, ends each with what you came back as and what the garden’s tiny religion made of it, points out what tends to go together once there are enough days to tell, and makes a booklet (a PDF) of any week, month or year, or of your starred days. **Badges** holds what you've earned: a week or a month of yeses to a good habit, and a week up to a year of noes to smoking or junk food.
- **Keep safe** makes a backup of every day and picture, and brings one back. It also holds the choice of day or night: match the phone, light, or dark, where the garden is lit from behind and faint spirits glow behind the pages. If you like, it can ask for a PIN when you open the app, or when you come back after a minute.

## Your words stay on your phone

Days and pictures are kept in the phone's own storage. Pictures are made smaller as they come in, which also leaves out where and when they were taken. There is no account, no server and no tracking, and the page tells the browser to refuse every connection to anywhere else (`Content-Security-Policy` in `index.html`). This code can be public; what you write is never part of it.

The PIN is a door, not a safe. It keeps out someone who picks up your unlocked phone. The entries behind it aren't scrambled, so someone with the right tools and your unlocked phone could still read them, and in return a forgotten PIN can't cost you a word: say you forgot it, and a day later the app opens by itself with the PIN off. Every fifth wrong try costs a minute. The PIN stays out of backups, which open without it on any phone. The door is in `js/lock.js` and what it remembers in `js/pin.js`.

## Put it on an iPhone

Open the app's address in Safari, tap Share, then Add to Home Screen. Write in that one. It keeps its own days, separate from Safari's. Back up before you ever delete the icon.

A phone keeps the name and picture an icon was added with. To change to a newer icon: save a backup in **Keep safe**, add the new icon, open it and bring the backup back there, and look through your days before you delete the old one.

The app began as Daybook. Its address, its storage and the inside of its backups keep that name, so every old entry and backup still opens.

## Change it

Plain JavaScript, no build step, nothing to install. The questions are in `js/questions.js`, the tea master's sayings in `js/tea.js`, the meditation quotes in `js/sit.js`, the brush's strokes in `js/brush.js`, the habits in `js/habits.js`, the badges in `js/badges.js`, what their spirits say in `js/spirits.js`, what a week can come back as in `js/reborn.js`, the religion and everything it can worship in `js/faith.js`, what the story compares in `js/patterns.js` and the moods and their closer words in `js/moods.js`, with their paintings in `art/`. After any change, raise `VERSION` in `sw.js` so phones pick it up, and run `node tests/run.js`.

The heading font is Yuji Boku, under the SIL Open Font License (`fonts/OFL.txt`).
