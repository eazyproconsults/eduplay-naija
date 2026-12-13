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
| ⚡ **Lightning Round** | 60 seconds on the clock (84 on Easy, 45 on Hard). Right answers add time and wrong ones take it away. |
| 🃏 **Memory Match** | Flip cards to match terms with their meanings. |
| 🗂️ **Sort It** | Drag (or tap) each item into the right group. |
| 🔤 **Word Builder** | Build the word from letter tiles using the clue. |
| 📝 **Exam Practice** | Timed papers with a question map and flagging, marked on the WAEC grade scale (A1–F9). Styles: class test, term exam, Common Entrance (Basic 6), BECE (JSS 3) and SSCE/WAEC/NECO (SSS). |

### Game features

- **Adventure map** for every subject. Earn ⭐ stars to unlock the next level and the boss.
- **XP, levels, coins and a character shop**: spend coins on new characters.
- **12 badges** and a **daily challenge** (mixed subjects) with a streak counter 🔥.
- **Three difficulty levels** (on every topic page), saved for each player:
  - 🟢 **Easy**: 3 answer choices, more time, an extra heart.
  - 🟡 **Medium**: 4 choices, with harder questions mixed in.
  - 🔴 **Hard**: the toughest questions first, less time, and 1.5× coins and XP.
  Maths questions get bigger numbers and extra steps on Hard.
- **No repeats**: a question never appears twice in one game. Questions a child already got right wait until the fresh ones are used up.
- **Spaced review**: questions a child got wrong come back in later games.
- Every answer has a short **explanation**, and every topic has a **quick lesson**.
- Sound effects, confetti and animations, all built in so they work offline.

### Story mode

- Every subject is a **story world** with its own guide: Numberland with 🐢 Ijapa the Tortoise, Wordland with 🦜 Aroko the Parrot, Discovery Forest with 🦉 Professor Owiwi, Cyber City with 🤖 Robo-Bayo, and so on for all 15 subjects. On the first visit the guide tells a short intro story, which can be replayed with 📜.
- Every topic is a **chapter** with **3 quests**:
  1. 📖 **Learn**: read the lesson, then win a Quiz Battle.
  2. 🎯 **Practise**: win a different game (Memory, Sort It, Word Builder…).
  3. 👑 **Master**: score 80% or more on Hard.
  Each quest unlocks the next. Clearing a quest gives +10 coins, and a crown gives +25. The Next button leads the child from quest to quest and then on to the next chapter.
- A star still unlocks the next chapter, so children can move on. Getting the 👑 on every chapter takes far longer: about 3 quests × 142 topics, plus Hard mode.
- New badges: 🗺️ Adventurer (10 quests), 👑 Chapter Master, 🏰 Royal Scholar (10 crowns).
- Story text lives in `js/content/story.js`.

### Question bank

- **1,875 hand-written questions** (including the harder ones), plus maths generators that make endless new sums at every level.
- **About 1,800 more questions** are built when the app loads (`js/content/derive.js`). They come from each topic's matching pairs, sorting groups and spelling words, which were already checked. Examples: "What is the capital of Osun State?", "Which group does “Frog” belong to?", "Fill the gap: …".
  - Wording is chosen per topic.
  - Pairs that could have two right answers (for example synonyms) are skipped or kept apart.
  - The checker tests every one of these questions.

### Parents' corner (PIN protected)

- Separate player profiles for each child on one device.
- For each child: time played, questions answered, accuracy, streak, stars, badges, progress by subject, **topics that need practice**, strong topics, exam results with WAEC grades, and recent activity.
- Edit, reset or delete a player. Settings: sound on/off, and **free play** (unlock all map levels).

## Design and leaderboard

The look follows the **EduPlay Naija – Redesign** Figma file (tokens, components and the Home, Leaderboard, Subject path and Battle screens). Colours and radii live as CSS variables at the top of `css/style.css`; the Nunito font is bundled in `fonts/` (SIL Open Font License, see `fonts/OFL.txt`) so it works offline.

Main screens have a bottom tab bar: Home, Ranks, Shop, Badges, Players. Home shows a "Continue learning" card for the next level of the last subject played, level/XP progress, the daily boss, your weekly rank and the subject grid.

**Leaderboard** (`js/ranks.js`, `api/leaderboard.js`):
- **Family** ranks the players on this phone and works offline.
- **My class** and **All Nigeria** are online boards, ranked by XP **this week** (weeks start Monday, Nigerian time) or **all time**.
- A child appears online only after tapping *Join the leaderboard*. Only one first name (letters only; rude words refused), the emoji character, the class and XP are stored, in the `leaderboard` table. Player ids are never sent back to other phones.
- Parents can switch the online leaderboard off in Parents' corner; that removes every player on the phone from it. Deleting a player also removes them.
- The last board seen is cached on the phone, so the screen still shows something offline.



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
  gen(grade, level) { return { q: 'Question?', a: 42, w: [41, 43, 24], e: 'Explanation' }; },  // optional generator; level is 1 easy, 2 medium, 3 hard
  pairs: [['term', 'meaning']],              // Memory Match
  groups: { 'Group A': ['item', …], … },     // Sort It
  words: [['WORD', 'clue']],                 // Word Builder
}
```

Harder questions for the Medium and Hard levels go in `js/content/hard/<subject>.js`, keyed by topic id, in the same format as `q`.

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
js/content/derive.js                       extra quiz questions built from pairs, groups and words
js/content/story.js                        story worlds, guides, chapters and quests
js/games/*.js                              the seven games
js/content/*.js                            the curriculum, one file per subject
tools/validate.mjs                         content checker
```

## Keeping progress safe

**On the phone.** Progress is saved after every game in the browser's storage. The app asks the browser to keep that storage permanently (`navigator.storage.persist()`), so it is not cleared when space runs low. On iPhone, Safari can delete website data that has not been used for about a week unless the site is added to the Home Screen, so iPhone users see a one-time reminder to do that.

**Cloud save.** Each family gets a 16-character recovery code (like `7KQ2-M9XD-4TPA-HW3E`), made on the phone and shown only in the PIN-protected Parents' corner. A copy of all players is encrypted on the phone with a key made from that code (AES-GCM) and uploaded to `/api/save` whenever there is internet. On a new phone, **Get your progress back** on the start screen (or **Use a code from another phone** in the Parents' corner) downloads and unlocks it.

- **Private by design:** the server stores only encrypted data and a hash of a password derived from the code. It cannot read names or progress, and neither can anyone with database access. The flip side: if the family loses the code, nobody can recover the backup.
- **Several phones:** phones using the same code are merged on every sync. Game history, exam results, stars, badges and characters from every phone are combined; XP and coins come from the most recent copy. A player deleted on one phone is removed on the others.
- **Offline:** changes wait on the phone and are uploaded when it reconnects. Syncing never happens in the middle of a game.
- **Control:** parents can switch cloud save off or delete the online copy in the Parents' corner. It is on by default.

It uses the same database as the usage dashboard (the `saves` table is created automatically), so the database setup below is all that is needed.

## Usage numbers

There are two layers. Both are anonymous: no names, no answers, no free text ever leave the device.

### 1. Visits (Vercel Web Analytics)

Counts visits, unique visitors, countries, devices and referrers, with no cookies. In the Vercel dashboard open the project, go to **Analytics** and click **Enable**. Offline visits are not counted. It is enabled for the production project; after enabling it in a new project, redeploy once so Vercel serves the analytics script.

### 2. Learning numbers (your own dashboard at `/admin.html`)

The app records a few events: app opened, player created, class changed, and game finished (class, subject, topic, game, score, time). Each device and each player has a random ID. Events wait in a queue on the phone (up to 1,000) and are sent to `/api/events` whenever there is a connection, so offline play is counted too. Parents can switch this off in the parents' corner (**Share anonymous usage numbers**); it is on by default.

`/admin.html` shows active devices per day, players, games, accuracy and learning time, plus breakdowns by subject, class, game and exam paper, and the topics children find hardest.

**Setup (once, about 10 minutes):**

1. **Add a database** (needed for cloud save and the dashboard). In the Vercel dashboard open the project, go to **Storage**, and create a Postgres database (Neon is the usual choice; the free plan is enough to start). Connect it to this project. Vercel then adds a `DATABASE_URL` (or `POSTGRES_URL`) environment variable by itself. Any Postgres works, for example Supabase: just set `DATABASE_URL` to its connection string.
2. **Admin password.** A password is built in (only its SHA-256 hash is in `api/stats.js`). To use your own instead, add `ADMIN_TOKEN` (at least 12 characters) in **Settings → Environment Variables**; it then replaces the built-in one. Keep it private: anyone with it can see the dashboard.
3. **Redeploy** (Deployments → ⋯ → Redeploy), so the new variables are picked up.
4. Open `https://<your-site>/admin.html` and sign in with the password.

The `events` table is created automatically on the first event. To check things by hand, run SQL against it in your database console, for example `SELECT count(DISTINCT device) FROM events;`.

**Run it locally:** `npm install`, then `DATABASE_URL=postgres://… ADMIN_TOKEN=… npm run dev` and open http://localhost:3000. The dev server runs the `api/` functions the same way Vercel does.
