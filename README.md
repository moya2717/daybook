# Daybook

A private daily journal for your phone. It opens on one question: what mood are you in? Tap a painting and it gives you one prompt, and a single line is a whole answer. If you get stuck, **Help me keep going** asks the next thing. The free thought box takes anything else, pictures go in too, and three cups count your coffee, energy drinks and tea. An old tea master has a word for every mood, and a timer with a bell keeps your meditation: each sitting leaves a line from an old book on the day. Everything saves as you type.

- **Today** opens straight to the day. Until 4 AM it's still last night.
- **Look back** shows a painting for every day, searches everything you've written, and makes a booklet (a PDF) of any week, month or year. A small climber goes up a mountain that grows as you write. **Your story** strings your own words together, a chapter a week, and compares your moods on days you meditated and days you didn't.
- **Keep safe** makes a backup of every day and picture, and brings one back.

## Your words stay on your phone

Days and pictures are kept in the phone's own storage. Pictures are made smaller as they come in, which also leaves out where and when they were taken. There is no account, no server and no tracking, and the page tells the browser to refuse every connection to anywhere else (`Content-Security-Policy` in `index.html`). This code can be public; what you write is never part of it.

## Put it on an iPhone

Open the app's address in Safari, tap Share, then Add to Home Screen. Write in that one. It keeps its own days, separate from Safari's. Back up before you ever delete the icon.

## Change it

Plain JavaScript, no build step, nothing to install. The questions are in `js/questions.js`, the tea master's sayings in `js/tea.js`, the meditation quotes in `js/sit.js` and the moods in `js/moods.js`, with their paintings in `art/`. After any change, raise `VERSION` in `sw.js` so phones pick it up, and run `node tests/run.js`.

The heading font is Yuji Boku, under the SIL Open Font License (`fonts/OFL.txt`).
