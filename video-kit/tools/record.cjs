// Records EduPlay Naija demo clips for the video kit.
// Usage: node record.cjs <outDir> [mobile|desktop] [clipName...]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = process.argv[2];
const MODE = process.argv[3] || 'mobile';
const ONLY = process.argv.slice(4);
const BASE = process.env.BASE || 'http://localhost:8765/';
const RAW = path.join(OUT, 'raw-' + MODE);
fs.mkdirSync(RAW, { recursive: true });
fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true });

const PROFILE = MODE === 'mobile'
  ? { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: false, video: { width: 1080, height: 1920 } }
  : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, video: { width: 1920, height: 1080 } };

// Demo-only hints: mark the correct answer in the DOM so the recording plays like a confident child.
// They are added when the browser loads the files; the app itself is unchanged.
const PATCHES = {
  'js/games/common.js': [["const btns = q.options.map((o, i) => h('button.opt', {", "const btns = q.options.map((o, i) => h('button.opt', { 'data-ok': i === q.answer ? '1' : '0',"]],
  'js/games/balloon.js': [["const el = h('button.balloon', { 'aria-label': opt },", "const el = h('button.balloon', { 'aria-label': opt, 'data-ok': k === q.answer ? '1' : '0' },"]],
  'js/games/memory.js': [["const el = h('button.mcard', { 'aria-label': 'Hidden card' },", "const el = h('button.mcard', { 'aria-label': 'Hidden card', 'data-pair': String(c.id) },"]],
  'js/games/sort.js': [
    ["card.textContent = items[idx].it;", "card.textContent = items[idx].it; card.dataset.g = items[idx].g;"],
    ["role: 'button', tabindex: 0 },", "role: 'button', tabindex: 0, 'data-name': n },"],
  ],
  'js/games/exam.js': [["h(`button.opt${picks[cur] === i ? '.picked' : ''}`, { onclick: () => choose(i) }", "h(`button.opt${picks[cur] === i ? '.picked' : ''}`, { onclick: () => choose(i), 'data-ok': i === q.answer ? '1' : '0' }"]],
  'js/games/words.js': [["const word = w.toUpperCase();", "const word = w.toUpperCase(); area.dataset.word = word;"]],
};

// A soft circle where each tap lands, so viewers can follow the action.
const TAP_SCRIPT = `
  addEventListener('DOMContentLoaded', () => {
    const st = document.createElement('style');
    st.textContent = '.demo-tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.55);border:3px solid rgba(11,138,74,.85);pointer-events:none;z-index:99999;animation:demotap .55s ease-out forwards}@keyframes demotap{from{transform:scale(.4);opacity:1}to{transform:scale(1.5);opacity:0}}';
    document.head.append(st);
  });
  addEventListener('pointerdown', (e) => {
    const d = document.createElement('div'); d.className = 'demo-tap';
    d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
    document.body.append(d); setTimeout(() => d.remove(), 600);
  }, true);
`;


// Sharp recording: capture the browser's own frames (full device pixels) and join them with ffmpeg.
const { execFileSync } = require('child_process');
async function startRec(page, name) {
  const dir = path.join(RAW, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  const rec = { name, dir, cdp, frames, t0: 0, stopped: false };
  cdp.on('Page.screencastFrame', async (f) => {
    if (rec.stopped) return;
    const file = path.join(dir, String(frames.length).padStart(5, '0') + '.jpg');
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, t: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: PROFILE.video.width, maxHeight: PROFILE.video.height, everyNthFrame: 1 });
  rec.t0 = Date.now() / 1000;
  return rec;
}
async function stopRec(rec) {
  await new Promise((r) => setTimeout(r, 300));
  rec.stopped = true;
  await rec.cdp.send('Page.stopScreencast').catch(() => {});
  const f = rec.frames; if (f.length < 2) return null;
  console.log('frames', rec.name, f.length, f[0].t, f[f.length - 1].t, Date.now() / 1000, (Date.now() / 1000 - rec.t0).toFixed(1));
  const now = Date.now() / 1000; const end = Math.abs(f[0].t - now) < 3600 ? now : f[f.length - 1].t + 0.5; // hold the last frame until the clip ended
  let list = '';
  for (let i = 0; i < f.length; i++) {
    const d = Math.max(0.001, (i + 1 < f.length ? f[i + 1].t : Math.max(f[i].t + 0.5, end)) - f[i].t);
    list += `file '${f[i].file}'\nduration ${d.toFixed(4)}\n`;
  }
  list += `file '${f[f.length - 1].file}'\n`;
  const lf = path.join(rec.dir, 'list.txt'); fs.writeFileSync(lf, list);
  const out = path.join(OUT, 'clips', `${rec.name}.mp4`); fs.mkdirSync(path.dirname(out), { recursive: true });
  const W = PROFILE.video.width, H = PROFILE.video.height;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lf, '-vf', `scale=${W}:${H}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0xf3f7fb,fps=30,format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-movflags', '+faststart', out]);
  fs.rmSync(rec.dir, { recursive: true, force: true });
  return out;
}

const wait = (p, ms) => p.waitForTimeout(ms);
const log = [];

async function newContext(browser, storageState) {
  const ctx = await browser.newContext({
    viewport: PROFILE.viewport, deviceScaleFactor: PROFILE.deviceScaleFactor, isMobile: PROFILE.isMobile,
    storageState: storageState && { cookies: storageState.cookies, origins: storageState.origins },
  });
  await ctx.addInitScript(TAP_SCRIPT);
  await ctx.route('**/js/**/*.js', async (route) => {
    const url = new URL(route.request().url());
    const rel = url.pathname.replace(/^\//, '');
    const p = PATCHES[rel];
    if (!p) return route.continue();
    const res = await route.fetch();
    let body = await res.text();
    for (const [a, b] of p) { if (!body.includes(a)) throw new Error('patch failed ' + rel + ': ' + a); body = body.replace(a, b); }
    route.fulfill({ response: res, body, headers: { ...res.headers(), 'content-type': 'text/javascript' } });
  });
  return ctx;
}

async function tap(page, sel, opts = {}) {
  const loc = typeof sel === 'string' ? page.locator(sel).first() : sel;
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  await loc.click({ timeout: 5000, ...opts });
}

async function smoothScroll(page, to, ms = 1600) {
  await page.evaluate(async ([to, ms]) => {
    const from = scrollY; const target = to === 'bottom' ? document.body.scrollHeight - innerHeight : to; const t0 = performance.now();
    await new Promise((r) => { const step = (t) => { const k = Math.min(1, (t - t0) / ms); const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, from + (target - from) * e); k < 1 ? requestAnimationFrame(step) : r(); }; requestAnimationFrame(step); });
  }, [to, ms]);
}

async function still(page, name) {
  await page.screenshot({ path: path.join(OUT, 'stills', `${MODE}-${name}.png`) });
}

async function answerRight(page, pause = 900) {
  const ok = page.locator('.opt[data-ok="1"]:not([disabled])').first();
  await ok.waitFor({ timeout: 8000 });
  await wait(page, pause);
  await ok.click();
}
async function answerWrong(page, pause = 900) {
  const bad = page.locator('.opt[data-ok="0"]:not([disabled])').first();
  await bad.waitFor({ timeout: 8000 });
  await wait(page, pause);
  await bad.click();
}
async function clickIf(page, sel) { const l = page.locator(sel); if (await l.count()) { await l.first().click().catch(() => {}); return true; } return false; }

async function playBattleToEnd(page, { wrongAt = -1, pause = 800 } = {}) {
  for (let i = 0; i < 40; i++) {
    if (await page.$('.card.result')) return;
    if (await clickIf(page, 'button:has-text("Continue")')) { await wait(page, 600); continue; }
    if (await clickIf(page, 'button:has-text("See results")')) { await wait(page, 600); continue; }
    if (await page.locator('.opt:not([disabled])').count()) {
      if (i === wrongAt) await answerWrong(page, pause); else await answerRight(page, pause);
      await wait(page, 1400);
    } else await wait(page, 300);
  }
}

async function createProfile(page, name, avatar, cls, slow) {
  await tap(page, '.profile-card:has-text("Add player")');
  await wait(page, slow ? 900 : 200);
  if (slow) await page.locator('.modal input').pressSequentially(name, { delay: 140 }); else await page.fill('.modal input', name);
  await wait(page, slow ? 600 : 100);
  await tap(page, page.locator('.avatar-pick button', { hasText: avatar }));
  await wait(page, slow ? 700 : 100);
  await tap(page, page.locator('.class-pick button', { hasText: new RegExp('^' + cls + '$') }));
  await wait(page, slow ? 900 : 100);
  await tap(page, '.modal button:has-text("Let")');
  await wait(page, slow ? 1500 : 400);
}

async function setActive(page, name) {
  // Runs before the app loads on every navigation of this clip's page.
  await page.addInitScript((name) => {
    try {
      const k = 'eduplay-naija.v1'; const st = JSON.parse(localStorage.getItem(k));
      const p = st && st.profiles.find((x) => x.name === name);
      if (p) { st.activeId = p.id; if (name === 'Tobi' && !window.__keepGrade) p.grade = 9; localStorage.setItem(k, JSON.stringify(st)); }
    } catch (e) { /* first load */ }
  }, name);
}
async function editState(page, fn, arg) {
  await page.evaluate(([src, arg]) => {
    const k = 'eduplay-naija.v1'; const st = JSON.parse(localStorage.getItem(k));
    (new Function('st', 'arg', src))(st, arg); localStorage.setItem(k, JSON.stringify(st));
  }, [fn, arg]);
}

// ---------------- clips ----------------
const CLIPS = {
  async m01_create_player(page) {
    await page.goto(BASE); await wait(page, 1800);
    await still(page, 'welcome');
    await createProfile(page, 'Amina', '👧🏾', 'Basic 3', true);
    await still(page, 'home-amina');
    await wait(page, 1200);
  },
  async m02_home_tour(page) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/home'); await wait(page, 1500);
    await smoothScroll(page, 'bottom', 2600); await wait(page, 1200);
    await smoothScroll(page, 0, 1800); await wait(page, 1200);
  },
  async m03_class_levels(page) {
    await page.addInitScript(() => { window.__keepGrade = true; });
    await setActive(page, 'Tobi'); await page.goto(BASE + '#/home'); await wait(page, 1500);
    for (const cls of ['Basic 1', 'JSS 1', 'SSS 2']) {
      await tap(page, '.player-strip .btn'); await wait(page, 1100);
      await tap(page, page.locator('.modal .class-pick button', { hasText: new RegExp('^' + cls + '$') })); await wait(page, 700);
      await tap(page, '.modal button:has-text("Done")'); await wait(page, 1500);
      await smoothScroll(page, 420, 900); await wait(page, 1300);
      if (cls === 'SSS 2') await still(page, 'home-sss2');
      await smoothScroll(page, 0, 700); await wait(page, 500);
    }
  },
  async m04_adventure_map(page) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/home'); await wait(page, 1200);
    await tap(page, page.locator('.tile', { hasText: 'Mathematics' })); await wait(page, 1800);
    await still(page, 'map-maths');
    await smoothScroll(page, 'bottom', 3200); await wait(page, 1000);
    await smoothScroll(page, 0, 1600); await wait(page, 900);
    await tap(page, '.orb >> nth=0', { force: true }); await wait(page, 2200);
    await still(page, 'topic-lesson');
    await smoothScroll(page, 'bottom', 1600); await wait(page, 1600);
  },
  async m05_quiz_battle(page) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/play/battle/math/add'); await wait(page, 1500);
    await still(page, 'battle');
    await playBattleToEnd(page, { wrongAt: 2, pause: 1100 });
    await wait(page, 2500);
    await still(page, 'battle-result');
    await wait(page, 1500);
  },
  async m06_balloon_pop(page) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/play/balloon/math/add'); await wait(page, 1200);
    for (let r = 0; r < 5; r++) {
      const b = page.locator('.balloon[data-ok="1"]').first();
      await b.waitFor({ timeout: 8000 });
      await wait(page, 1700);
      if (r === 2) await still(page, 'balloons');
      await b.click({ force: true }).catch(() => {});
      await wait(page, 1600);
    }
  },
  async m07_memory_match(page) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/play/memory/english/opposites'); await wait(page, 1500);
    // one honest miss first, then clean matches
    const ids = await page.$$eval('.mcard', (els) => els.map((e) => e.dataset.pair));
    const firstMiss = ids.findIndex((x, i) => i > 0 && x !== ids[0]);
    await tap(page, `.mcard >> nth=0`); await wait(page, 500); await tap(page, `.mcard >> nth=${firstMiss}`); await wait(page, 1600);
    const done = new Set();
    for (let i = 0; i < ids.length; i++) {
      if (done.has(i)) continue;
      const j = ids.findIndex((x, k) => k !== i && x === ids[i]);
      done.add(i); done.add(j);
      await tap(page, `.mcard >> nth=${i}`); await wait(page, 450); await tap(page, `.mcard >> nth=${j}`); await wait(page, 900);
      if (done.size === 6) await still(page, 'memory');
    }
    await page.locator('.card.result').waitFor({ timeout: 8000 }); await wait(page, 3000);
  },
  async m08_sort_it(page) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/play/sort/basicsci/animals'); await wait(page, 1500);
    await still(page, 'sort');
    for (let r = 0; r < 5; r++) {
      const card = page.locator('.sort-item');
      const g = await card.getAttribute('data-g');
      const bin = page.locator(`.bin[data-name="${g}"]`);
      const a = await card.boundingBox(); const b = await bin.boundingBox();
      await wait(page, 900);
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 22 }); await page.mouse.up();
      await wait(page, 1200);
    }
    await wait(page, 600);
  },
  async m09_word_builder(page) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/play/words/basicsci/animals'); await wait(page, 1500);
    for (let r = 0; r < 2; r++) {
      const word = await page.$eval('.game-wrap', (e) => e.querySelector('[data-word]').dataset.word);
      await wait(page, 1200);
      if (r === 1) { await tap(page, 'button:has-text("Hint")'); await wait(page, 900); }
      for (let k = 0; k < word.length; k++) {
        const filled = await page.$$eval('.slot', (s) => s.map((x) => x.textContent));
        if (filled[k]) continue;
        await tap(page, page.locator('.ltile:not(.used)', { hasText: new RegExp('^' + word[k] + '$') }).first());
        await wait(page, 380);
        if (r === 0 && k === word.length - 2) await still(page, 'words');
      }
      await wait(page, 2200);
    }
  },
  async m10_lightning(page) {
    await setActive(page, 'Tobi'); await page.goto(BASE + '#/play/lightning/math/all'); await wait(page, 1000);
    for (let r = 0; r < 9; r++) { await answerRight(page, 650); await wait(page, 500); if (r === 4) await still(page, 'lightning'); }
    await wait(page, 600);
  },
  async m11_exam_bece(page) {
    await setActive(page, 'Tobi'); await page.goto(BASE + '#/subject/math'); await wait(page, 1500);
    await tap(page, 'button:has-text("BECE")'); await wait(page, 1800);
    await still(page, 'exam');
    for (let q = 0; q < 4; q++) {
      if (q === 2) { await answerWrong(page, 1300); await wait(page, 600); await tap(page, 'button:has-text("Flag")'); await wait(page, 900); }
      else { await answerRight(page, 1300); await wait(page, 600); }
      await tap(page, 'button:has-text("Next ▶")'); await wait(page, 700);
    }
    await smoothScroll(page, 'bottom', 1400); await wait(page, 1500);
    await smoothScroll(page, 0, 800);
    // fast-forward through the rest (the editor cuts this part)
    for (let q = 4; q < 30; q++) {
      if (q % 7 === 3) await answerWrong(page, 80); else await answerRight(page, 80);
      if (q < 29) await tap(page, 'button:has-text("Next ▶")');
      await wait(page, 120);
    }
    await wait(page, 600);
    await tap(page, 'button:has-text("Submit paper")'); await wait(page, 1200);
    await clickIf(page, '.modal .btn:not(.secondary)'); await wait(page, 3000);
    await still(page, 'exam-result');
    await smoothScroll(page, 900, 2200); await wait(page, 2000);
  },
  async m12_offline(page, ctx) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/home'); await wait(page, 2500); // service worker caches everything
    await ctx.setOffline(true);
    await page.reload(); await wait(page, 2000);
    await tap(page, page.locator('.tile', { hasText: 'English' })); await wait(page, 1600);
    await tap(page, '.orb >> nth=0', { force: true }); await wait(page, 1500);
    await tap(page, page.locator('.game-pick .tile').first()); await wait(page, 1500);
    await answerRight(page, 900); await wait(page, 1800);
    await ctx.setOffline(false);
  },
  async m13_shop_badges(page) {
    await setActive(page, 'Amina'); await page.goto(BASE + '#/shop'); await wait(page, 1600);
    await still(page, 'shop');
    await tap(page, page.locator('.card:has-text("🦄") button')); await wait(page, 1600);
    await page.goto(BASE + '#/home'); await wait(page, 1500);
    await page.goto(BASE + '#/badges'); await wait(page, 1500);
    await still(page, 'badges');
    await smoothScroll(page, 'bottom', 1800); await wait(page, 1200);
  },
  async m14_parent_corner(page) {
    await setActive(page, 'Tobi'); await setActive(page, 'Amina');
    await page.goto(BASE + '#/home'); await wait(page, 1200);
    await tap(page, page.locator('.tile', { hasText: 'Parents' })); await wait(page, 1200);
    for (let r = 0; r < 2 && await page.locator('.pinpad').count(); r++) { for (const d of '2580') { await tap(page, page.locator('.pinpad button', { hasText: new RegExp('^' + d + '$') })); await wait(page, 280); } await wait(page, 900); }
    await wait(page, 1500);
    await still(page, 'parent-report');
    await smoothScroll(page, 1300, 3200); await wait(page, 1800);
    await smoothScroll(page, 0, 1200); await wait(page, 600);
    await tap(page, page.locator('button', { hasText: 'Tobi' }).first()); await wait(page, 1800);
    await smoothScroll(page, 1100, 2600); await wait(page, 1800);
    await still(page, 'parent-exams');
  },
  async m15_daily_challenge(page) {
    await setActive(page, 'Tobi'); await page.goto(BASE + '#/home'); await wait(page, 1300);
    await tap(page, '.daily'); await wait(page, 1600);
    for (let r = 0; r < 3; r++) { await answerRight(page, 1000); await wait(page, 1600); }
  },
};

const DESKTOP_CLIPS = {
  async d01_home(page) { await setActive(page, 'Amina'); await page.goto(BASE + '#/home'); await wait(page, 1800); await still(page, 'home'); await smoothScroll(page, 'bottom', 2200); await wait(page, 1200); },
  async d02_map(page) { await setActive(page, 'Amina'); await page.goto(BASE + '#/subject/math'); await wait(page, 1800); await still(page, 'map'); await smoothScroll(page, 'bottom', 3600); await wait(page, 1200); },
  async d03_battle(page) { await setActive(page, 'Amina'); await page.goto(BASE + '#/play/battle/math/add'); await wait(page, 1500); await still(page, 'battle'); await playBattleToEnd(page, { wrongAt: 3, pause: 900 }); await wait(page, 3500); await still(page, 'result'); },
  async d04_exam(page) {
    await setActive(page, 'Tobi'); await page.goto(BASE + '#/play/exam/english/all'); await wait(page, 1800); await still(page, 'exam');
    for (let q = 0; q < 3; q++) { await answerRight(page, 1200); await wait(page, 500); await tap(page, 'button:has-text("Next ▶")'); await wait(page, 600); }
  },
  async d05_parent(page) {
    await setActive(page, 'Tobi'); await setActive(page, 'Amina');
    await page.goto(BASE + '#/parent'); await wait(page, 1200);
    for (const d of '2580') { await tap(page, page.locator('.pinpad button', { hasText: new RegExp('^' + d + '$') })); await wait(page, 260); }
    await wait(page, 1800); await still(page, 'parent'); await smoothScroll(page, 1400, 3600); await wait(page, 1500);
  },
};

// Demo history so the parents' report and streak look like a week of use (clearly demo data).
const SEED_FN = `
  const day = 864e5; const now = Date.now();
  for (const p of st.profiles) {
    p.streak.count = p.name === 'Amina' ? 6 : 4; p.coins = (p.coins || 0) + 400;
    (p.sessions || []).forEach((s, i) => { s.t = now - (i % 6) * day - i * 37 * 60000; s.ms = Math.max(s.ms || 0, 240000); });
    p.timeMs = (p.timeMs || 0) + (p.name === 'Amina' ? 5400000 : 7900000);
  }
`;

(async () => {
  const browser = await chromium.launch();
  const statePath = path.join(OUT, 'state.json');
  let state;
  if (MODE === 'mobile' && (!ONLY.length || ONLY.includes('m01_create_player'))) {
    // m01 starts from an empty app; record it first.
    const ctx = await newContext(browser);
    const page = await ctx.newPage();
    const rec0 = await startRec(page, 'm01_create_player');
    const t0 = Date.now(); await CLIPS.m01_create_player(page);
    const name = await stopRec(rec0); await page.close();
    log.push({ clip: 'm01_create_player', file: name, secs: (Date.now() - t0) / 1000 });
    // Off camera: add Tobi (JSS 3).
    const work = await ctx.newPage();
    await work.goto(BASE + '#/'); await wait(work, 400);
    await createProfile(work, 'Tobi', '👦🏾', 'JSS 3', false);
    await work.close();
    await ctx.storageState({ path: statePath }); await ctx.close();
  }
  if (!fs.existsSync(statePath)) throw new Error('run m01 first');
  state = JSON.parse(fs.readFileSync(statePath, 'utf8'));

  const list = MODE === 'mobile' ? CLIPS : DESKTOP_CLIPS;
  for (const [name, fn] of Object.entries(list)) {
    if (name === 'm01_create_player') continue;
    if (ONLY.length && !ONLY.includes(name)) continue;
    if (name === 'm14_parent_corner' || name === 'm13_shop_badges') {
      // Make the report look lived-in before it is filmed.
      const c = await browser.newContext(); await c.addInitScript(() => {}); const p = await c.newPage();
      await c.addCookies([]); await p.goto(BASE); await p.evaluate((s) => { for (const o of s.origins) for (const it of o.localStorage) localStorage.setItem(it.name, it.value); }, state);
      if (!state.seeded) { await editState(p, SEED_FN); }
      state = await c.storageState(); state.seeded = true; await c.close();
    }
    const ctx = await newContext(browser, state);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('pageerror', name, e.message));
    const rec = await startRec(page, name);
    const t0 = Date.now();
    try { await fn(page, ctx); } catch (e) { console.log('FAILED', name, e.message.split('\n')[0]); }
    const file = await stopRec(rec);
    await page.close();
    state = { ...(await ctx.storageState()), seeded: state.seeded };
    await ctx.close();
    log.push({ clip: name, file, secs: (Date.now() - t0) / 1000 });
    console.log('recorded', name, ((Date.now() - t0) / 1000).toFixed(1) + 's');
    fs.writeFileSync(statePath, JSON.stringify(state));
  }
  fs.writeFileSync(path.join(OUT, `log-${MODE}.json`), JSON.stringify(log, null, 2));
  await browser.close();
})();
