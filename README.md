# EduPlay Naija 🇳🇬🎮

A game-based learning platform for Nigerian pupils and students from **Basic 1 to SSS 3**, built around the Nigerian school curriculum (NERDC). It works **offline**, installs on a phone or computer like an app, and lets **parents** follow each child's progress.

No account, no server and no data leaves the device: everything is saved in the browser.

## What's inside

### Classes and subjects

| Stage | Classes | Subjects |
|---|---|---|
| Primary (Basic) | Basic 1 – 6 | Mathematics, English Studies, Basic Science (& Technology), Social & Citizenship Studies, Nigerian History, Digital Literacy (Basic 4+) |
| Junior Secondary | JSS 1 – 3 | Mathematics, English, Intermediate Science, Basic Technology, Business Studies, Social & Citizenship Studies, Nigerian History, Digital Technologies, Agricultural Science |
| Senior Secondary | SSS 1 – 3 | General Mathematics, English, Biology, Chemistry, Physics, Economics, Citizenship & Heritage Studies, Digital Technologies, Agricultural Science |

15 subjects, 142 topics and about 1,000 hand-written questions. Maths, physics, chemistry, economics and parts of other subjects also have **question generators**, so children get new questions every time. A computer works out every generated answer, so none are typed in by hand.

> **Note on class names:** Nigerian primary school runs from Primary/Basic **1 to 6** (the 6-3-3-4 system), so the app covers Basic 1–6 rather than Basic 1–5.

### Games

| Game | How it plays |
|---|---|
| ⚔️ **Quiz Battle** | Answer questions to attack a monster. Build combos, keep your 3 hearts and win the fight. Each subject has a **boss battle**. |
| 🎈 **Balloon Pop** | Pop the balloon with the right answer before it floats away. |
| ⚡ **Lightning Round** | 60 seconds on the clock. Right answers add time and wrong ones take it away. |
| 🃏 **Memory Match** | Flip cards to match terms with their meanings. |
| 🗂️ **Sort It** | Drag (or tap) each item into the right group. |
| 🔤 **Word Builder** | Build the word from letter tiles using the clue. |
| 📝 **Exam Practice** | Timed papers with a question map and flagging, marked on the WAEC grade scale (A1–F9). Styles: class test, term exam, Common Entrance (Basic 6), BECE (JSS 3) and SSCE/WAEC/NECO (SSS). |

### Game features

- **Adventure map** for every subject. Earn ⭐ stars to unlock the next level and the boss.
- **XP, levels, coins and a character shop**: spend coins on new characters.
- **12 badges** and a **daily challenge** (mixed subjects) with a streak counter 🔥.
- **Spaced review**: questions a child got wrong come back in later games.
- Every answer has a short **explanation**, and every topic has a **quick lesson**.
- Sound effects, confetti and animations, all built in so they work offline.

### Parents' corner (PIN protected)

- Separate player profiles for each child on one device.
- For each child: time played, questions answered, accuracy, streak, stars, badges, progress by subject, **topics that need practice**, strong topics, exam results with WAEC grades, and recent activity.
- Edit, reset or delete a player. Settings: sound on/off, and **free play** (unlock all map levels).

## Curriculum notes

The content follows the subject names and themes of the **NERDC revised basic and senior secondary curriculum** that starts in the 2025/26 session. Examples are Social & Citizenship Studies, Nigerian History, Basic/Intermediate Science, Digital Technologies and Citizenship & Heritage Studies. It also keeps the topics that the BECE and WAEC/NECO syllabuses still examine.

The facts were checked against current sources. For example:
- the national anthem is "Nigeria, We Hail Thee" again since May 2024;
- the FRSC kerb drill is "look **left, right, left** again", because Nigeria drives on the right;
- there are two UNESCO sites, Sukur (1999) and Osun-Osogbo (2005);
- crude oil was found at Oloibiri in 1956.

Teachers or parents who spot an error can fix it in the content files (see below).

## Run it

It is a static website with no build step.

```bash
npm run serve        # or: python3 -m http.server 8080
# then open http://localhost:8080
```

To **host** it, upload the folder to any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages…). Open it once while online, then use **Install / Add to Home screen**, and it will work fully offline.

## Add or change content

Each subject is one file in `js/content/`. A topic looks like this:

```js
{
  id: 'fractions', title: 'Fractions', icon: '🍕', grades: [3, 6],   // 1–6 Basic, 7–9 JSS, 10–12 SSS
  learn: 'Short lesson text…',
  q: [ ['Question?', ['correct answer', 'wrong', 'wrong', 'wrong'], 'Explanation'] ],  // first option is correct; options are shuffled
  gen(grade) { return { q: 'Question?', a: 42, w: [41, 43, 24], e: 'Explanation' }; },     // optional generator
  pairs: [['term', 'meaning']],              // Memory Match
  groups: { 'Group A': ['item', …], … },     // Sort It
  words: [['WORD', 'clue']],                 // Word Builder
}
```

Then run the checker:

```bash
npm run validate
```

The checker does the following:
- runs every generator thousands of times at every class level;
- checks for duplicate or missing options, duplicate questions, and Memory/Sort/Word set problems;
- checks that every topic is playable;
- checks that the offline cache lists every file.

**After changing any file**, change `VERSION` in `sw.js` (for example `eduplay-v2`), so installed copies download the update.

## Project layout

```
index.html, manifest.webmanifest, sw.js   app shell, install info, offline cache
css/style.css                              all styles and animations
js/app.js                                  screens and navigation
js/store.js                                profiles, progress, stars, badges (localStorage)
js/engine.js                               turns content into questions, pairs, groups, words
js/games/*.js                              the seven games
js/content/*.js                            the curriculum, one file per subject
tools/validate.mjs                         content checker
```

## Usage numbers (Vercel Web Analytics)

The page loads Vercel Web Analytics, which counts visits, unique visitors, countries, devices and referrers. It uses no cookies and sends no names or learning progress. To see the numbers, open the project in the Vercel dashboard, go to the **Analytics** tab and click **Enable**; data appears after the next deploy. Visits made while offline are not counted, and progress data stays on each child's device.
