# Daybook

A private daily journal for your phone. It opens on one question: what mood are you in? Tap a face and it gives you one prompt to write from. If you get stuck, **Help me keep going** asks the next thing. The free thought box takes anything else. Everything saves as you type.

- **Today** opens straight to the day. Until 4 AM it's still last night.
- **Look back** shows a face for every day, and searches everything you've written.
- **Keep safe** makes a backup file and brings one back.

## Your words stay on your phone

Days are kept in the phone's own storage. There is no account, no server and no tracking, and the page tells the browser to refuse every connection to anywhere else (`Content-Security-Policy` in `index.html`). This code can be public; what you write is never part of it.

## Put it on an iPhone

Open the app's address in Safari, tap Share, then Add to Home Screen. Write in that one. It keeps its own days, separate from Safari's. Back up before you ever delete the icon.

## Change it

Plain JavaScript, no build step, nothing to install. The questions are in `js/questions.js` and the faces in `js/faces.js`. After any change, raise `VERSION` in `sw.js` so phones pick it up, and run `node tests/run.js`.

The heading font is Dela Gothic One, under the SIL Open Font License (`fonts/OFL.txt`).
