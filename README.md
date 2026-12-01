# Coq — Learn French (PWA)

Duolingo-style French course for English speakers. Installable on Android (Chrome → "Install app"), works offline.

- **Exercises:** picture choice, word ↔ meaning multiple choice, match pairs, listen & pick, listen & understand, tap-what-you-hear, word-bank translation (both directions), fill in the blank, typed translation (both directions), dictation, speaking (speech recognition)
- **Course:** 15 units × 5 levels (4 lessons + unit review), guidebooks with grammar tips, 5 stories, tap-a-word hints
- **Motivation:** daily streak with freezes + calendar, daily XP goal, 3 daily quests, hearts, gems shop, double-XP boost, achievements, combo bonus
- **Review:** spaced word strength, mistakes practice, listening/speaking practice, checkpoint "jump here" tests
- Progress lives in the browser's localStorage. Back up/restore from Profile → Settings.

Plain HTML/CSS/JS, no build step. `node tools/serve.js` for local dev, `node tools/selftest.js` to validate generated lessons. Bump `VERSION` in `sw.js` on each deploy.
