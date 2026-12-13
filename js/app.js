// EduPlay Naija - main app: screens, adventure map, results, shop and parent dashboard.
import { h, toast, modal, confirmBox, fmtTime, sleep, shuffle } from './util.js';
import { sfx, setSound } from './audio.js';
import { confetti } from './fx.js';
import * as store from './store.js';
import { CLASSES, STAGES, AVATARS, BADGES, classInfo } from './store.js';
import { SUBJECTS, subjectById } from './content/index.js';
import { worldOf, chapter, QUESTS } from './content/story.js';
import { topicsFor, subjectCovers, hasQuestions, hasPairs, hasGroups, hasWords, buildQuestions, pairsFor, groupsFor, wordsFor, LEVELS, levelOf } from './engine.js';
import battle from './games/battle.js';
import balloon from './games/balloon.js';
import memory from './games/memory.js';
import sort from './games/sort.js';
import words from './games/words.js';
import lightning from './games/lightning.js';
import exam, { examInfo } from './games/exam.js';
import * as telemetry from './telemetry.js';
import * as cloud from './cloud.js';
import * as ranks from './ranks.js';

const GAMES = { battle, balloon, lightning, memory, sort, words, exam };
const app = document.getElementById('app');
let cleanups = [];
const runCleanups = () => { cleanups.forEach((f) => { try { f(); } catch { /* ignore */ } }); cleanups = []; };

setSound(store.getState().settings.sound);
telemetry.init(() => store.getState().settings.analytics !== false);
// Cloud save never runs in the middle of a game; when another phone's progress arrives, redraw the screen.
const playing = () => location.hash.startsWith('#/play');
cloud.init({ isPaused: playing });
cloud.onStatus((st, dataChanged) => { if (dataChanged && !playing() && !document.querySelector('.modal-bg')) route(); });
if (store.profiles().length) cloud.protectStorage();
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
{
  const p = store.active();
  telemetry.track('app_open', {
    player: p ? store.anonOf(p) : null, grade: p ? p.grade : null,
    data: { installed: matchMedia('(display-mode: standalone)').matches, players: store.profiles().length },
  });
}

// ---------------- routing ----------------
const go = (path) => { if (location.hash !== '#' + path) location.hash = path; else route(); };
window.addEventListener('hashchange', route);
document.addEventListener('click', (e) => { if (e.target.closest('button')) sfx.click(); }, true);

function route() {
  runCleanups();
  window.scrollTo(0, 0);
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const p = store.active();
  const [r, a, b, c] = parts;
  if (r === 'parent') return parentScreen();
  if (!p || !r) return profilesScreen();
  if (r === 'home') return homeScreen(p);
  if (r === 'subject') return subjectScreen(p, a);
  if (r === 'topic') return topicScreen(p, a, b);
  if (r === 'play') return playScreen(p, a, b, c, parts[4]);
  if (r === 'shop') return shopScreen(p);
  if (r === 'ranks') return ranksScreen(p);
  if (r === 'badges') return badgesScreen(p);
  return homeScreen(p);
}

function screen(...kids) {
  app.innerHTML = ''; app.append(...kids.filter(Boolean));
  app.classList.toggle('has-tabs', !!app.querySelector(':scope > .tabbar'));
}

// Bottom navigation on the main screens.
const TABS = [['home', '🏠', 'Home', '/home'], ['ranks', '🏆', 'Ranks', '/ranks'], ['shop', '🛍️', 'Shop', '/shop'], ['badges', '🏅', 'Badges', '/badges'], ['players', '👥', 'Players', '/']];
function tabbar(active) {
  return h('nav.tabbar', { 'aria-label': 'Main' }, TABS.map(([id, icon, label, path]) =>
    h(`button.tab${id === active ? '.on' : ''}`, { onclick: () => go(path), 'aria-current': id === active ? 'page' : null },
      h('span.ti', { 'aria-hidden': 'true' }, icon), h('span.tl', label))));
}

function topbar(title, back, extra = []) {
  return h('header.topbar',
    back ? h('button.back', { onclick: () => go(back), 'aria-label': 'Back' }, '◀') : null,
    h('h1', title), ...extra);
}

const coinsChip = (p) => h('span.chip', '🪙 ' + p.coins);

// ---------------- profiles ----------------
function profilesScreen() {
  const list = store.profiles();
  screen(
    h('div.hero-banner',
      h('span.floaty', { style: { left: '6%', top: '20%' } }, '📐'),
      h('span.floaty', { style: { right: '8%', top: '15%', animationDelay: '-1s' } }, '🔬'),
      h('span.floaty', { style: { left: '14%', bottom: '12%', animationDelay: '-2s' } }, '📖'),
      h('span.floaty', { style: { right: '15%', bottom: '10%', animationDelay: '-.5s' } }, '🌍'),
      h('div', { style: { fontSize: '54px' } }, '🎮'),
      h('h1', 'EduPlay Naija'),
      h('p', 'Learn, play and win!', h('br'), 'Basic 1–6 · JSS 1–3 · SSS 1–3')),
    h('div.page',
      h('div.section-title', list.length ? "Who's playing?" : 'Welcome! Add your first player to begin.'),
      h('div.grid',
        list.map((pr) => h('button.profile-card', { onclick: () => { store.setActive(pr.id); go('/home'); } },
          h('span.av', pr.avatar), h('div.nm', pr.name), h('div.cl', `${classInfo(pr.grade).label} · Lv ${store.levelFromXp(pr.xp)}`))),
        h('button.profile-card', { onclick: () => profileForm() }, h('span.av', '➕'), h('div.nm', 'Add player'), h('div.cl', 'For each child'))),
      h('div.center', { style: { marginTop: '28px' } },
        h('button.btn.secondary', { onclick: () => go('/parent') }, '👨‍👩‍👧 Parents’ corner')),
      h('div.center', { style: { marginTop: '12px' } },
        h('button.btn.secondary.small', { onclick: () => restoreDialog() }, '🔑 Have a recovery code? Get your progress back')),
      h('p.center.muted', { style: { fontSize: '13px', marginTop: '20px' } }, 'Works offline. Progress is saved on this phone and backed up online, locked with your family’s recovery code.')),
  );
}

function classPicker(selected, onPick) {
  const wrap = h('div');
  const draw = () => {
    wrap.innerHTML = '';
    for (const stage of Object.keys(STAGES)) {
      wrap.append(h('div.class-group', STAGES[stage]),
        h('div.class-pick', CLASSES.filter((c) => c.stage === stage).map((c) =>
          h(`button${c.n === selected ? '.sel' : ''}`, { type: 'button', onclick: () => { selected = c.n; onPick(c.n); draw(); } }, c.label))));
    }
  };
  draw();
  return wrap;
}

function profileForm(existing) {
  let avatar = existing ? existing.avatar : AVATARS[0].a;
  let grade = existing ? existing.grade : 1;
  const name = h('input', { placeholder: 'e.g. Chiamaka', maxLength: 16, value: existing ? existing.name : '' });
  const avWrap = h('div.avatar-pick');
  const drawAv = () => {
    avWrap.innerHTML = '';
    AVATARS.filter((x) => x.price === 0 || (existing && existing.owned.includes(x.a))).forEach((x) =>
      avWrap.append(h(`button${x.a === avatar ? '.sel' : ''}`, { type: 'button', onclick: () => { avatar = x.a; drawAv(); } }, x.a)));
  };
  drawAv();
  const m = modal([
    h('h2', existing ? 'Edit player' : 'New player'),
    h('label', 'Name'), name,
    h('label', 'Choose a character'), avWrap,
    h('label', 'Class'), classPicker(grade, (g) => { grade = g; }),
    h('div.row', { style: { marginTop: '18px', justifyContent: 'flex-end' } },
      h('button.btn.secondary.small', { onclick: () => m.close() }, 'Cancel'),
      h('button.btn.small', {
        onclick: () => {
          const nm = name.value.trim();
          if (!nm) { name.focus(); toast('Please type a name'); return; }
          if (existing) store.updateProfile(existing.id, { name: nm, avatar, grade });
          else { store.createProfile({ name: nm, avatar, grade }); cloud.protectStorage(); }
          m.close();
          existing ? route() : go('/home');
        },
      }, existing ? 'Save' : "Let's play! 🚀")),
  ]);
  setTimeout(() => name.focus(), 50);
}

// ---------------- home ----------------
function subjectProgress(p, s) {
  const ts = topicsFor(s, p.grade);
  const keys = ts.map((t) => store.starKey(s.id, t.id, p.grade));
  const got = keys.reduce((a, k) => a + store.getStars(p, k), 0);
  const quests = keys.reduce((a, k) => a + store.questCount(p, k), 0);
  return { got, max: ts.length * 3, quests, crowns: keys.filter((k) => store.crowned(p, k)).length, chapters: ts.length };
}

/** Where the child should carry on: the next level of the subject they played last (or their first subject). */
function continueTarget(p, subs) {
  const lastId = (p.sessions.find((x) => subs.some((s) => s.id === x.subject)) || {}).subject;
  const order = lastId ? [subjectById(lastId), ...subs.filter((s) => s.id !== lastId)] : subs;
  for (const s of order) {
    const ts = topicsFor(s, p.grade);
    const i = ts.findIndex((t, k) => isUnlocked(p, s, ts, k) && !store.crowned(p, store.starKey(s.id, t.id, p.grade)));
    if (i >= 0) {
      const k = store.starKey(s.id, ts[i].id, p.grade);
      return { s, t: ts[i], i, quests: store.questCount(p, k), fresh: !lastId };
    }
  }
  return null;
}

function homeScreen(p) {
  const lvl = store.levelFromXp(p.xp);
  const lo = store.xpForLevel(lvl); const hi = store.xpForLevel(lvl + 1);
  const subs = SUBJECTS.filter((s) => subjectCovers(s, p.grade));
  const dailyDone = !!p.daily && p.daily.date === todayStr();
  const next = continueTarget(p, subs);
  const cls = classInfo(p.grade).label;
  const board = p.lb && p.lb.on ? ranks.cached('week', p.grade) : null;
  const myRank = board && board.me ? board.me.rank : null;
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  screen(
    h('div.page.home',
      h('header.home-head',
        h('button.home-av', { onclick: () => go('/shop'), 'aria-label': 'Change character' }, p.avatar),
        h('div.home-hi', h('div.eyebrow', hello), h('h1', p.name)),
        h('span.pill.fire', { title: 'Day streak' }, '🔥 ' + (p.streak.count || 0)),
        h('span.pill.coin', { title: 'Coins' }, '🪙 ' + p.coins)),
      safetyBanner(p),
      next ? h('button.hero-card', { onclick: () => go(`/topic/${next.s.id}/${next.t.id}`) },
        h('div.eyebrow', next.fresh ? 'START LEARNING' : 'CONTINUE LEARNING'),
        h('div.hero-title', next.t.title),
        h('div.hero-sub', `${next.s.icon} ${worldOf(next.s).world} · Chapter ${next.i + 1} · ${next.quests}/3 quests`),
        h('span.hero-btn', '▶  Play now'),
        h('span.hero-deco', { 'aria-hidden': 'true' }, next.t.icon || next.s.icon)) : null,
      h('div.card.xp-card',
        h('div.xp-row', h('b', `Level ${lvl}`), h('span.muted', `${p.xp - lo} / ${hi - lo} XP`)),
        h('div.xpbar', h('i', { style: { width: Math.round(((p.xp - lo) / (hi - lo)) * 100) + '%' } })),
        h('div.xp-row.muted', { style: { fontSize: '13px', marginTop: '6px' } }, h('span', `⭐ ${store.totalStars(p)} stars · 🏅 ${p.badges.length} badges`), h('span', `${ranks.weekXp(p)} XP this week`))),
      h('div.duo',
        h(`button.duo-card.daily${dailyDone ? '.done' : ''}`, { onclick: () => (dailyDone ? toast('Come back tomorrow for a new challenge!') : go('/play/battle/daily/all')) },
          h('span.ico', dailyDone ? '✅' : '🎁'), h('b', dailyDone ? 'Done for today' : 'Daily boss'), h('span', dailyDone ? 'New one tomorrow' : '+30 bonus coins')),
        h('button.duo-card.rank', { onclick: () => go('/ranks') },
          h('span.ico', '🏆'), h('b', myRank ? `#${myRank} this week` : 'Leaderboard'), h('span', myRank ? `in ${cls} · ${ranks.weekXp(p)} XP` : `See who leads ${cls}`))),
      h('div.section-head', h('h2', 'Your subjects'), h('button.link', { onclick: () => changeClass(p) }, `${cls} ▾`)),
      h('div.subj-grid', subs.map((s) => {
        const pr = subjectProgress(p, s);
        return h('button.subj-card', { style: { '--c': s.color }, onclick: () => go('/subject/' + s.id) },
          h('span.subj-ico', s.icon),
          h('span.subj-name', s.name),
          h('span.subj-meta', `👑 ${pr.crowns}/${pr.chapters} · ⭐ ${pr.got}`),
          h('span.subj-bar', h('i', { style: { width: (pr.chapters ? (pr.quests / (pr.chapters * 3)) * 100 : 0) + '%' } })));
      })),
      h('div.center', { style: { marginTop: '22px' } },
        h('button.btn.secondary.small', { onclick: () => go('/parent') }, '👨‍👩‍👧 Parents’ corner'))),
    tabbar('home'),
  );
}

// ---------------- leaderboard ----------------
let rankView = { scope: 'class', period: 'week' };

function ranksScreen(p) {
  const st = store.getState();
  const allowed = st.settings.leaderboard !== false;
  const cls = classInfo(p.grade).label;
  const anon = store.anonOf(p);
  if (!allowed && rankView.scope !== 'family') rankView.scope = 'family';
  const body = h('div.rank-body');

  const seg = (items, cur, pick) => h('div.seg', { role: 'tablist' }, items.map(([id, label]) =>
    h(`button${id === cur ? '.on' : ''}`, { role: 'tab', 'aria-selected': String(id === cur), onclick: () => pick(id) }, label)));

  const podium = (rows) => {
    const [a, b, c] = rows;
    const spot = (r, place) => (r ? h(`div.pod.p${place}${r.me ? '.me' : ''}`,
      h('div.pod-av', r.avatar), h('div.pod-name', r.nick), h('div.pod-xp', `${r.xp.toLocaleString('en-NG')} XP`),
      h('div.pod-block', h('span', r.rank))) : h('div.pod.empty'));
    return h('div.podium', spot(b, 2), spot(a, 1), spot(c, 3));
  };
  const rowEl = (r) => h(`div.lb-row${r.me ? '.me' : ''}`,
    h('span.lb-rank', r.rank), h('span.lb-av', r.avatar),
    h('span.lb-who', h('b', r.nick + (r.me ? ' (you)' : '')), h('small', classInfo(r.grade).label)),
    h('span.lb-xp', `${r.xp.toLocaleString('en-NG')} XP`));
  const showBoard = (rows, me) => {
    if (!rows.length) return [h('div.card.center.empty-state', h('div', { style: { fontSize: '44px' } }, '🌱'), h('b', 'No scores yet'), h('p.muted', rankView.period === 'week' ? 'Be the first on the board this week: play any game to earn XP.' : 'Play any game to earn XP and get on the board.'))];
    const out = [podium(rows.slice(0, 3)), h('div.lb-list', rows.slice(3).map(rowEl))];
    if (me && !rows.some((r) => r.me)) out.push(h('div.lb-list.mine', rowEl({ rank: me.rank, avatar: p.avatar, nick: p.lb.nick, grade: p.grade, xp: me.xp, me: true })));
    return out;
  };

  const joinCard = () => {
    const input = h('input', { value: (p.lb && p.lb.nick) || p.name.split(/\s+/)[0], maxLength: 14, 'aria-label': 'Name on the leaderboard' });
    const msg = h('p.muted', { style: { fontSize: '13px', margin: '8px 0 0' } }, 'Only this first name, your character and your class are shown. A parent can remove you any time.');
    const btn = h('button.btn.block', {
      onclick: async () => {
        btn.disabled = true; msg.textContent = 'Joining…';
        p.lb = { on: true, nick: input.value.trim() };
        try {
          const nick = await ranks.publish(p, anon);
          store.updateProfile(p.id, { lb: { on: true, nick } }); sfx.coin(); confetti(80); toast(`Welcome to the leaderboard, ${nick}!`); draw();
        } catch (e) { p.lb = { on: false, nick: input.value.trim() }; store.save(); msg.textContent = '⚠️ ' + e.message; btn.disabled = false; }
      },
    }, '🏆 Join the leaderboard');
    return h('div.card.join-card', h('div.join-top', h('span', { style: { fontSize: '40px' } }, p.avatar), h('div', h('b', 'Compete with pupils across Nigeria'), h('div.muted', `Earn XP to climb the ${cls} board. It resets every Monday.`))),
      h('label', 'Your name on the board'), input, h('div', { style: { marginTop: '12px' } }, btn), msg);
  };

  const draw = async () => {
    const { scope, period } = rankView;
    body.replaceChildren(
      seg(allowed ? [['class', 'My class'], ['all', 'All Nigeria'], ['family', 'Family']] : [['family', 'Family']], scope, (v) => { rankView.scope = v; draw(); }),
      seg([['week', 'This week'], ['all', 'All time']], period, (v) => { rankView.period = v; draw(); }),
    );
    body.lastChild.classList.add('small');
    if (scope === 'family') {
      const list = store.profiles().map((c) => ({ c, xp: period === 'week' ? ranks.weekXp(c) : c.xp })).sort((x, y) => y.xp - x.xp);
      const rows = list.map(({ c, xp }, i) => ({ rank: i && xp === list[i - 1].xp ? null : i + 1, avatar: c.avatar, nick: c.name, grade: c.grade, xp, me: c.id === p.id }));
      rows.forEach((r, i) => { if (r.rank === null) r.rank = rows[i - 1].rank; });
      body.append(...(rows.length < 2 ? [h('div.card.center', h('div', { style: { fontSize: '40px' } }, '👨‍👩‍👧'), h('p.muted', 'Add brothers, sisters or friends on this phone to compete as a family.'))] : showBoard(rows.filter((r) => r.xp > 0))));
      if (!allowed) body.append(h('p.muted.center.fine', 'The online leaderboard is switched off in Parents’ corner.'));
      return;
    }
    if (!p.lb || !p.lb.on) { body.append(joinCard()); return; }
    const grade = scope === 'class' ? p.grade : null;
    const old = ranks.cached(period, grade);
    const slot = h('div');
    body.append(slot);
    const paint = (d, note) => slot.replaceChildren(
      ...showBoard(d.rows, d.me),
      !d.me && d.rows.length ? h('div.card.center.join-card', { style: { marginTop: '12px' } }, h('b', `${p.avatar} You are on the board, ${p.lb.nick}!`), h('p.muted', { style: { margin: '4px 0 0' } }, period === 'week' ? 'Earn XP in any game this week to get your rank.' : 'Earn XP in any game to get your rank.')) : null,
      note ? h('p.muted.center.fine', note) : null);
    if (old) paint(old, 'Updating…'); else slot.replaceChildren(h('div.card.center.muted', 'Loading the leaderboard…'));
    try {
      await ranks.publish(p, anon).catch(() => {});
      const d = await ranks.board(period, grade, anon);
      if (!slot.isConnected) return;
      paint(d, `${d.total.toLocaleString('en-NG')} player${d.total === 1 ? '' : 's'} on this board${period === 'week' ? ' · resets Monday' : ''}`);
    } catch (e) {
      if (!slot.isConnected) return;
      if (old) paint(old, `Offline: showing the board from ${new Date(old.at).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`);
      else slot.replaceChildren(h('div.card.center', h('div', { style: { fontSize: '40px' } }, '📡'), h('p.muted', 'Connect to the internet to see the leaderboard. Family ranks work offline.')));
    }
  };
  draw();
  screen(
    h('div.page',
      h('header.home-head', h('div.home-hi', h('div.eyebrow', `Week of ${ranks.weekLabel()} · resets Monday`), h('h1', 'Leaderboard'))),
      body,
      p.lb && p.lb.on && allowed ? h('p.center.fine', h('button.link', {
        onclick: async () => {
          if (!(await confirmBox('Leave the leaderboard?', 'Your name and XP are removed from the online board. Your progress is kept.', 'Leave', true))) return;
          try { await ranks.leave(anon); store.updateProfile(p.id, { lb: { on: false, nick: p.lb.nick } }); toast('You left the leaderboard'); route(); } catch (e) { toast('⚠️ ' + e.message); }
        },
      }, 'Leave the leaderboard')) : null),
    tabbar('ranks'),
  );
}

/** After a game: send the new XP to the online board (quietly; it is sent again next time if offline). */
function syncRank(p) {
  if (store.getState().settings.leaderboard === false || !p.lb || !p.lb.on) return;
  ranks.publish(p, store.anonOf(p)).then(() => ranks.board('week', p.grade, store.anonOf(p))).catch(() => {});
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function changeClass(p) {
  let g = p.grade;
  const m = modal([
    h('h2', 'Change class'),
    h('p.muted', 'Pick the class you want to play. You can practise any class.'),
    classPicker(g, (x) => { g = x; }),
    h('div.row', { style: { marginTop: '16px', justifyContent: 'flex-end' } },
      h('button.btn.secondary.small', { onclick: () => m.close() }, 'Cancel'),
      h('button.btn.small', { onclick: () => { store.updateProfile(p.id, { grade: g }); m.close(); route(); } }, 'Done')),
  ]);
}

// ---------------- subject: adventure map ----------------
const DECOS = ['🌴', '🌳', '🏠', '⛰️', '🌻', '🐐', '🌵', '🏞️', '🛖', '🌾'];

function isUnlocked(p, s, ts, i) {
  if (store.getState().settings.freePlay || i === 0) return true;
  return store.getStars(p, store.starKey(s.id, ts[i - 1].id, p.grade)) >= 1;
}

function subjectScreen(p, sid) {
  const s = subjectById(sid);
  if (!s) return go('/home');
  const ts = topicsFor(s, p.grade);
  const starred = ts.filter((t) => store.getStars(p, store.starKey(s.id, t.id, p.grade)) > 0).length;
  const bossOpen = store.getState().settings.freePlay || starred >= Math.ceil(ts.length / 2);
  const bossStars = store.getStars(p, store.starKey(s.id, 'boss', p.grade));
  const currentIdx = ts.findIndex((t, i) => isUnlocked(p, s, ts, i) && store.getStars(p, store.starKey(s.id, t.id, p.grade)) === 0);
  const info = examInfo(p.grade);
  const hasQ = ts.some(hasQuestions);

  const w = worldOf(s);
  const map = h('div.map', { style: { '--c': s.color } });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'path');
  map.append(svg);
  ts.forEach((t, i) => {
    const open = isUnlocked(p, s, ts, i);
    const st = store.getStars(p, store.starKey(s.id, t.id, p.grade));
    const x = Math.round(Math.sin(i * 1.3) * 32);
    const k = store.starKey(s.id, t.id, p.grade);
    const qm = store.questMask(p, k);
    map.append(h(`div.map-node${open ? '' : '.locked'}${i === currentIdx ? '.current' : ''}${st ? '.done' : ''}${qm === 7 ? '.crowned' : ''}`, { style: { transform: `translateX(${x}%)` } },
      h('button.orb', {
        style: { background: s.color }, 'aria-label': t.title,
        onclick: () => (open ? go(`/topic/${s.id}/${t.id}`) : toast('🔒 Earn a star on the level before this one to unlock it')),
      }, !open ? '🔒' : i === currentIdx ? '▶' : (t.icon || i + 1)),
      h('div.lbl', h('small', `Chapter ${i + 1}`), t.title),
      h('div.pips', { 'aria-label': `${store.questCount(p, k)} of 3 quests cleared` }, [1, 2, 3].map((n) => h(`i${qm & (1 << (n - 1)) ? '.on' : ''}`))),
      h('div.stars', '⭐'.repeat(st) + '☆'.repeat(3 - st))));
    if (i % 2 === 0) map.append(h('span.map-deco', { style: { top: `${40 + i * 150}px`, [i % 4 === 0 ? 'right' : 'left']: '6%' } }, DECOS[i % DECOS.length]));
  });
  if (hasQ) {
    map.append(h(`div.map-node.boss${bossOpen ? '' : '.locked'}`,
      h('button.orb', { onclick: () => (bossOpen ? go(`/play/battle/${s.id}/boss`) : toast(`🔒 Get stars on ${Math.ceil(ts.length / 2)} levels to face the boss`)) }, bossOpen ? '🐲' : '🔒'),
      h('div.lbl', 'BOSS LEVEL'), h('div.stars', '⭐'.repeat(bossStars) + '☆'.repeat(3 - bossStars))));
  }

  const crowns = ts.filter((t) => store.crowned(p, store.starKey(s.id, t.id, p.grade))).length;
  const quests = ts.reduce((a, t) => a + store.questCount(p, store.starKey(s.id, t.id, p.grade)), 0);
  screen(
    topbar(`${s.icon} ${s.name}`, '/home', [coinsChip(p)]),
    h('div.page',
      h('button.world-card', { onclick: () => storyIntro(p, s), style: { '--c': s.color } },
        h('span.world-guide', w.guide),
        h('span.world-txt', h('span.eyebrow', `${classInfo(p.grade).label} · Story world`), h('b', w.world),
          h('span.world-bar', h('i', { style: { width: `${ts.length ? (quests / (ts.length * 3)) * 100 : 0}%` } })),
          h('span.world-meta', `👑 ${crowns}/${ts.length} chapters · ${quests}/${ts.length * 3} quests`)),
        h('span.world-play', '📜')),
      s.note ? h('p.muted', { style: { marginTop: '10px', fontSize: '13px' } }, s.note) : null,
      hasQ ? levelPicker(p) : null,
      hasQ ? h('div.row', { style: { marginBottom: '14px' } },
        h('button.btn.gold.small', { onclick: () => go(`/play/exam/${s.id}/all`) }, `📝 ${info.label}`),
        h('button.btn.blue.small', { onclick: () => go(`/play/lightning/${s.id}/all`) }, '⚡ Lightning round (all topics)')) : null,
      map),
  );
  // Draw the dotted road between the level orbs.
  requestAnimationFrame(() => {
    const mr = map.getBoundingClientRect();
    const pts = [...map.querySelectorAll('.orb')].map((o) => { const r = o.getBoundingClientRect(); return [r.left - mr.left + r.width / 2, r.top - mr.top + r.height / 2]; });
    if (pts.length < 2) return;
    svg.setAttribute('viewBox', `0 0 ${mr.width} ${mr.height}`);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i];
      d += ` C${x0},${(y0 + y1) / 2} ${x1},${(y0 + y1) / 2} ${x1},${y1}`;
    }
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity=".7"/><path d="${d}" fill="none" stroke="#c08a4a" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>`;
  });
  if (!(p.story && p.story[s.id])) storyIntro(p, s);
}

/** The world's opening scene: the guide speaks, one line at a time. */
function storyIntro(p, s) {
  const w = worldOf(s);
  const lines = w.intro.map((l) => l.replace('{name}', p.name));
  let i = 0;
  const bubble = h('p.story-line');
  const dots = h('div.story-dots', lines.map(() => h('i')));
  const btn = h('button.btn.block', { onclick: () => { if (i < lines.length - 1) { i++; draw(); } else done(); } });
  const done = () => { (p.story ||= {})[s.id] = 1; store.save(); m.close(); };
  const draw = () => {
    bubble.textContent = lines[i];
    bubble.classList.remove('in'); void bubble.offsetWidth; bubble.classList.add('in');
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k <= i));
    btn.textContent = i < lines.length - 1 ? 'Next ▶' : 'Start the adventure! 🚀';
  };
  const m = modal([
    h('div.story', { style: { '--c': s.color } },
      h('div.story-scene', h('span.story-guide', w.guide), h('span.story-hero', p.avatar)),
      h('div.eyebrow.center', w.world),
      h('div.story-who', w.guideName), bubble, dots, btn,
      h('button.link.story-skip', { onclick: done }, 'Skip story')),
  ]);
  draw();
}

// ---------------- difficulty ----------------
/** Easy / Medium / Hard switch. The choice is saved on the player and used by every quiz game. */
function levelPicker(p) {
  const note = h('div.muted.level-note');
  const btns = Object.values(LEVELS).map((L) => h('button.level-btn', {
    type: 'button', 'aria-pressed': 'false', 'data-level': L.id,
    onclick: () => { store.updateProfile(p.id, { level: L.id }); paint(); },
  }, `${L.icon} ${L.name}`));
  const paint = () => {
    const cur = levelOf(p);
    btns.forEach((b) => { const on = b.dataset.level === cur.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    note.textContent = cur.note;
  };
  paint();
  return h('div.card.level-card', h('div.level-row', h('b', 'Difficulty'), h('div.level-btns', { role: 'group', 'aria-label': 'Difficulty' }, btns)), note);
}

// ---------------- topic: choose a game ----------------
function gamesForTopic(t) {
  const out = [];
  if (hasQuestions(t)) {
    out.push(battle);
    const shortQs = t.gen || (t.q || []).filter((x) => x[1].every((o) => String(o).length <= 26)).length >= 5;
    if (shortQs) out.push(balloon);
    out.push(lightning);
  }
  if (hasPairs(t)) out.push(memory);
  if (hasGroups(t)) out.push(sort);
  if (hasWords(t)) out.push(words);
  return out;
}

/** The game used for a quest: Quiz Battle for Learn and Master, a different game for Practise. */
function questGame(t, n) {
  const games = gamesForTopic(t);
  if (!games.length) return null;
  if (n === 2) return ['memory', 'sort', 'words', 'balloon', 'lightning'].map((id) => games.find((g) => g.id === id)).find(Boolean) || games[0];
  return games.find((g) => g.id === 'battle') || games[0];
}

/** The first quest of a chapter not cleared yet (1-3), or 0 when all three are done. */
function nextQuest(p, k) { return [1, 2, 3].find((n) => !store.questDone(p, k, n)) || 0; }

function topicScreen(p, sid, tid) {
  const s = subjectById(sid);
  const t = s && s.topics.find((x) => x.id === tid);
  if (!t) return go('/home');
  const ts = topicsFor(s, p.grade);
  const idx = Math.max(0, ts.findIndex((x) => x.id === t.id));
  const ch = chapter(s, t, idx);
  const w = worldOf(s);
  const k = store.starKey(s.id, t.id, p.grade);
  const st = store.getStars(p, k);
  const games = gamesForTopic(t);
  const acc = p.topics[`${s.id}/${t.id}`];
  const nq = nextQuest(p, k);
  const questCard = (q) => {
    const g = questGame(t, q.n);
    const done = store.questDone(p, k, q.n);
    const open = q.n === 1 || store.questDone(p, k, q.n - 1) || store.getState().settings.freePlay;
    const cls = `button.quest${done ? '.done' : ''}${q.n === nq ? '.next' : ''}${open ? '' : '.locked'}`;
    return h(cls, {
      disabled: !g,
      onclick: () => (open ? go(`/play/${g.id}/${s.id}/${t.id}/q${q.n}`) : toast(`🔒 Clear the ${QUESTS[q.n - 2].name} quest first`)),
    },
    h('span.q-ico', done ? '✅' : open ? q.icon : '🔒'),
    h('span.q-txt', h('b', `Quest ${q.n} · ${q.name}`), h('small', `${q.goal}${g ? ` · ${g.icon} ${g.name}` : ''}`)),
    h('span.q-go', done ? 'Replay' : q.n === nq ? 'Play ▶' : ''));
  };
  screen(
    topbar(`${t.icon || s.icon} ${t.title}`, '/subject/' + s.id, [coinsChip(p)]),
    h('div.page',
      h('div.chapter-card', { style: { '--c': s.color } },
        h('div.eyebrow', `${w.world} · ${ch.title}`),
        h('div.chapter-row', h('span.chapter-guide', w.guide), h('p.chapter-line', ch.line)),
        h('div.chapter-stats', h('span', '⭐'.repeat(st) + '☆'.repeat(3 - st)),
          h('span', store.crowned(p, k) ? '👑 Chapter mastered!' : `${store.questCount(p, k)}/3 quests`),
          acc ? h('span', `${Math.round((acc.correct / acc.total) * 100)}% accuracy`) : null)),
      t.learn ? h('details.lesson', { open: !store.questDone(p, k, 1) }, h('summary', '📖 Quick lesson'), h('p', t.learn)) : null,
      h('div.section-head', h('h2', 'Quests')),
      h('div.quests', QUESTS.map(questCard)),
      hasQuestions(t) ? levelPicker(p) : null,
      h('div.section-head', h('h2', 'Free play')),
      h('div.game-pick', games.map((g) => h('button.tile', { style: { background: g.color, color: g.id === 'lightning' ? '#3b2a00' : '#fff' }, onclick: () => go(`/play/${g.id}/${s.id}/${t.id}`) },
        h('div.ico', g.icon), h('div', h('div.name', g.name), h('div.sub', g.desc))))),
      h('p.muted.center', { style: { marginTop: '18px', fontSize: '14px' } }, 'Score 50% for ⭐, 70% for ⭐⭐ and 90% for ⭐⭐⭐. A star unlocks the next chapter; clear all 3 quests for a 👑.')),
  );
}

// ---------------- play ----------------
function dailySubject(p) {
  const topics = [];
  for (const s of SUBJECTS) for (const t of topicsFor(s, p.grade)) if (hasQuestions(t)) topics.push({ ...t, id: `${s.id}.${t.id}`, title: `${s.name}: ${t.title}`, ks: s.id, kt: t.id });
  return { id: 'daily', name: 'Daily Challenge', icon: '🎁', color: '#7c4dff', topics: topics.map((t) => ({ ...t, grades: [p.grade, p.grade] })) };
}

function playScreen(p, gid, sid, tid, questArg) {
  const game = GAMES[gid];
  const daily = sid === 'daily';
  const s = daily ? dailySubject(p) : subjectById(sid);
  if (!game || !s) return go('/home');
  let topics; let topic; let title; let back; let starKey = null; const boss = tid === 'boss';
  if (daily) {
    topics = shuffle(s.topics).slice(0, 12); title = '🎁 Daily Challenge'; back = '/home';
  } else if (tid === 'all' || boss) {
    // Exam papers cover everything from the start of the current stage up to the child's class.
    topics = gid === 'exam'
      ? s.topics.filter((t) => t.grades[0] <= p.grade && t.grades[1] >= stageStart(p.grade))
      : topicsFor(s, p.grade);
    if (!topics.length) topics = topicsFor(s, p.grade);
    title = boss ? `🐲 ${s.name} Boss` : `${game.icon} ${s.name}`; back = '/subject/' + s.id;
    if (boss) starKey = store.starKey(s.id, 'boss', p.grade);
  } else {
    topic = s.topics.find((x) => x.id === tid);
    if (!topic) return go('/home');
    topics = [topic]; title = `${game.icon} ${topic.title}`; back = `/topic/${s.id}/${topic.id}`;
    starKey = store.starKey(s.id, topic.id, p.grade);
  }
  topic = topic || topics[0];
  const root = h('div');
  // Story quest: /play/<game>/<subject>/<topic>/q1..q3. The Master quest is always played on Hard.
  const quest = !daily && !boss && tid !== 'all' && /^q[123]$/.test(questArg || '') ? Number(questArg[1]) : 0;
  const L = quest === 3 ? LEVELS.hard : levelOf(p);
  if (quest) title = `${QUESTS[quest - 1].icon} Quest ${quest}: ${topic.title}`;
  screen(topbar(title, back, [h('span.chip', game.kind === 'questions' || game.kind === 'exam' ? `${L.icon} ${L.name}` : game.name)]), root);
  let done = false;

  const ctx = {
    subject: s, topic, topics, grade: p.grade, profile: p, boss: boss || daily, level: L,
    questions: (n, o) => buildQuestions(s, topics, p.grade, n, p, { level: L.id, ...o }),
    pairs: (n) => pairsFor(topics, n),
    groups: (n) => groupsFor(topic, n),
    words: (n) => wordsFor(topics, n),
    onCleanup: (f) => cleanups.push(f),
    finish: (res) => {
      // A game can only finish once, and never after the player has left it (a pending timer may still fire).
      if (done || !root.isConnected) return;
      done = true;
      runCleanups();
      const rewards = store.recordGame(p, {
        subject: s.id, topic: daily ? 'mixed' : tid, topicTitle: daily ? 'Mixed subjects' : boss ? 'Boss level' : tid === 'all' ? 'All topics' : topic.title,
        game: game.id, gameName: boss ? 'Boss Battle' : daily ? 'Daily Challenge' : game.name, grade: p.grade, correct: res.correct, total: res.total, ms: res.ms,
        perTopic: daily ? {} : res.perTopic, won: res.won, boss, daily, exam: res.exam, starKey,
        level: game.kind === 'questions' || game.kind === 'exam' ? L.id : null, quest,
      });
      syncRank(p);
      let next = null;
      if (!daily && !boss && tid !== 'all') {
        const ns = nextStep(p, s, topic, res, rewards);
        const qs = quest ? questStep(p, s, topic, quest, rewards) : null;
        next = qs ? { ...qs, unlocked: ns && ns.unlocked, alt: ns && ns.path ? ns : null } : ns;
      }
      resultScreen(p, { game, s, res, rewards, back, again: location.hash, title, daily, next });
    },
  };
  try {
    game.start(root, ctx);
  } catch (err) {
    console.error(err);
    root.append(h('div.page', h('div.card', 'Sorry, this game could not start. ', h('button.btn.small', { onclick: () => go(back) }, 'Go back'))));
  }
}

/**
 * After a story quest: go on to the next quest of the chapter, or say what is needed to clear this one.
 * Returns null to fall back to the normal next-level step (after the last quest).
 */
function questStep(p, s, topic, quest, rewards) {
  const k = store.starKey(s.id, topic.id, p.grade);
  const q = rewards.quest || { ok: false };
  if (!q.ok) {
    return { hint: quest === 3 ? 'To clear the Master quest, score 80% or more on Hard. You can do it!' : 'Win with a star (50% or more) to clear this quest.', questFail: true };
  }
  const n = nextQuest(p, k);
  if (!n) return null;
  const g = questGame(topic, n);
  if (!g) return null;
  return { path: `/play/${g.id}/${s.id}/${topic.id}/q${n}`, label: `Quest ${n}: ${QUESTS[n - 1].name} ${QUESTS[n - 1].icon} ▶`, skip: true };
}

function stageStart(g) { return g <= 6 ? 1 : g <= 9 ? 7 : 10; }

/**
 * After a level: where the child can go next, and what to say about it.
 * Returns { path, label, unlocked } when the next level (or the boss) is open, or { hint } when it is not yet.
 */
function nextStep(p, s, topic, res, rewards) {
  const ts = topicsFor(s, p.grade);
  const i = ts.findIndex((t) => t.id === topic.id);
  if (i < 0) return null;
  const free = !!store.getState().settings.freePlay;
  const best = Math.max(rewards.stars, rewards.prevStars);
  const firstStar = rewards.prevStars === 0 && rewards.stars >= 1;
  if (best < 1 && !free) {
    const need = Math.ceil(res.total * 0.5);
    const hint = res.won === false
      ? `Finish with at least one ❤️ left and get ${need} or more right to earn a ⭐ and unlock the next level.`
      : `Get ${need} or more right out of ${res.total} (50%) to earn a ⭐ and unlock the next level.`;
    return { hint };
  }
  if (i + 1 < ts.length) {
    const t = ts[i + 1];
    return { path: `/topic/${s.id}/${t.id}`, label: `Next chapter: ${t.title} ▶`, unlocked: firstStar && !free ? t.title : null };
  }
  // Last level of the map: the boss is next, once half the levels have a star.
  if (!ts.some(hasQuestions)) return null;
  const starred = ts.filter((t) => store.getStars(p, store.starKey(s.id, t.id, p.grade)) > 0).length;
  const needed = Math.ceil(ts.length / 2);
  if (free || starred >= needed) {
    return { path: `/play/battle/${s.id}/boss`, label: 'Face the boss 🐲', unlocked: firstStar && !free && starred - 1 < needed ? 'the BOSS LEVEL' : null };
  }
  return { hint: `You reached the last level! Get a ⭐ on ${needed - starred} more level${needed - starred === 1 ? '' : 's'} to face the boss 🐲.` };
}

function resultScreen(p, { game, s, res, rewards, back, again, title, daily, next }) {
  const won = res.won !== false;
  const pct = rewards.pct;
  const trophy = res.exam ? (pct >= 50 ? '🎓' : '📘') : won ? (rewards.stars === 3 ? '🏆' : '🥳') : '💪';
  const headline = res.exam ? (pct >= 75 ? 'Excellent work!' : pct >= 50 ? 'Good effort!' : 'Keep practising!')
    : won ? (rewards.stars === 3 ? 'Superstar!' : 'You did it!') : 'Nice try!';
  const extra = res.extra || {};

  screen(
    topbar(title, back),
    h('div.page',
      h('div.card.result',
        h('div.trophy', trophy),
        h('h2', headline),
        h('div', { style: { fontSize: '20px', fontWeight: 800 } }, `${res.correct} / ${res.total} correct · ${pct}%`),
        res.note ? h('div.muted', res.note) : null,
        extra.waec ? h('div', { style: { margin: '10px 0' } }, h('div.grade-big', extra.waec[0]), h('div.muted', `${extra.waec[1]} (WAEC grading)`)) : null,
        extra.timeUp ? h('div.muted', '⏰ Time ran out, so your paper was submitted.') : null,
        rewards.stars || rewards.prevStars ? h('div.stars-big', [0, 1, 2].map((k) => h('span', { style: { animationDelay: `${0.3 + k * 0.25}s` } }, k < rewards.stars ? '⭐' : '☆'))) : null,
        !won && !res.exam ? h('p.muted', 'Every mistake is a lesson. Read the explanations and try again!') : null,
        h('div.reward-row', h('div.reward', `+${rewards.xp} XP`), h('div.reward', `+${rewards.coins} 🪙`), h('div.reward', `⏱ ${fmtTime(res.ms)}`)),
        rewards.newBadges.length ? h('div', h('b', 'New badge!'), h('div.badges', { style: { justifyContent: 'center', marginTop: '8px' } },
          rewards.newBadges.map((b) => h('div.badge', h('span', b.icon), b.name)))) : null,
        rewards.quest && rewards.quest.first ? h(`div.quest-won${rewards.quest.crown ? '.crown' : ''}`,
          rewards.quest.crown ? `👑 Chapter mastered! +25 🪙` : `✅ Quest ${rewards.quest.n} cleared! +10 🪙`) : null,
        next && next.unlocked ? h('div.unlocked', `🔓 New chapter unlocked: ${next.unlocked}!`) : null,
        next && next.hint ? h('p.next-hint', next.hint) : null,
        next && next.path ? h('div.row', { style: { justifyContent: 'center', marginTop: '18px' } },
          h('button.btn.next-btn', { onclick: () => go(next.path) }, next.label)) : null,
        h('div.row', { style: { justifyContent: 'center', marginTop: next && next.path ? '10px' : '18px' } },
          daily ? null : h(`button.btn${next && next.path ? '.secondary' : ''}`, { onclick: () => go(again.slice(1)) }, '🔁 Play again'),
          h('button.btn.secondary', { onclick: () => go(back) }, daily ? 'Home' : 'Back')),
        next && next.alt ? h('p.center', { style: { marginTop: '12px' } }, h('button.link', { onclick: () => go(next.alt.path) }, `Skip to ${next.alt.label.replace(/ ▶$/, '')}`)) : null),
      extra.review || null),
  );
  if (won || pct >= 50) { sfx.win(); confetti(rewards.stars === 3 ? 220 : 120); } else sfx.lose();
  if (rewards.levelUp) {
    sleep(900).then(() => {
      sfx.levelup();
      const lu = h('div.levelup', h('div', `⬆️ LEVEL UP!`, h('div', { style: { fontSize: '20px' } }, `You are now level ${store.levelFromXp(p.xp)}`)));
      document.body.append(lu); confetti(160);
      setTimeout(() => lu.remove(), 2300);
    });
  }
}

// ---------------- shop & badges ----------------
function shopScreen(p) {
  screen(
    topbar('🛍️ Character shop', null, [coinsChip(p)]),
    h('div.page',
      h('p.muted', 'Earn coins by playing. Buy a new character and wear it in battles!'),
      h('div.grid', AVATARS.map((x) => {
        const owned = p.owned.includes(x.a);
        const wearing = p.avatar === x.a;
        return h('div.card.center',
          h('div', { style: { fontSize: '56px' } }, x.a),
          wearing ? h('button.btn.small.secondary', { disabled: true }, 'Wearing')
            : owned || x.price === 0 ? h('button.btn.small', { onclick: () => { if (!owned) p.owned.push(x.a); store.updateProfile(p.id, { avatar: x.a }); route(); } }, 'Wear')
              : h(`button.btn.small.gold`, {
                onclick: () => {
                  if (p.coins < x.price) { toast(`You need ${x.price - p.coins} more coins. Keep playing!`); return; }
                  p.coins -= x.price; p.owned.push(x.a); store.updateProfile(p.id, { avatar: x.a });
                  sfx.coin(); confetti(80); toast('New character unlocked!'); route();
                },
              }, `🪙 ${x.price}`));
      }))),
    tabbar('shop'),
  );
}

function badgesScreen(p) {
  screen(
    topbar('🏅 My badges', null, [h('span.chip', `${p.badges.length}/${BADGES.length}`)]),
    h('div.page', h('div.grid.wide', BADGES.map((b) => h(`div.badge${p.badges.includes(b.id) ? '' : '.off'}`, { style: { padding: '14px' } },
      h('span', { style: { fontSize: '36px' } }, b.icon), h('div', h('b', b.name), h('div.muted', { style: { fontWeight: 600 } }, b.desc)))))),
    tabbar('badges'),
  );
}

// ---------------- parents ----------------
let parentUnlocked = false;

// Reminders that keep progress safe: add to the home screen on iPhone, and note the recovery code.
function safetyBanner(p) {
  const st = cloud.status(); const dismissed = (k) => localStorage.getItem('eduplay-naija.hide.' + k);
  const hide = (k, el) => { localStorage.setItem('eduplay-naija.hide.' + k, '1'); el.remove(); };
  const banner = (k, icon, text, action) => {
    const el = h('div.card.safety', h('span.ico', icon), h('div', { style: { flex: 1 } }, text, action || null),
      h('button.icon-btn', { onclick: () => hide(k, el), 'aria-label': 'Hide' }, '✕'));
    return el;
  };
  if (isIOS && !installed() && !dismissed('ios')) {
    return banner('ios', '📲', 'On iPhone, tap Share then “Add to Home Screen”. The phone then keeps your progress safe.');
  }
  if (st.on && st.code && !st.seen && p.sessions.length >= 1 && !dismissed('code')) {
    return banner('code', '🔐', 'Keep your progress safe! Ask a parent to write down your recovery code. ',
      h('button.btn.small', { onclick: () => go('/parent') }, 'Parents’ corner'));
  }
  return null;
}

function restoreDialog() {
  const input = h('input.code-input', { placeholder: 'e.g. 7KQ2-M9XD-4TPA-HW3E', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Recovery code' });
  const msg = h('p.muted', { role: 'status' }, 'Type the 16-letter recovery code from the Parents’ corner of your other phone. Players from that code are added to this phone.');
  const btn = h('button.btn.small', {
    onclick: async () => {
      btn.disabled = true; msg.textContent = 'Getting your progress…';
      try {
        const r = await cloud.restore(input.value);
        m.close(); confetti(); toast(`Welcome back! ${r.players} player${r.players === 1 ? '' : 's'} restored.`, 3500);
        go('/');
      } catch (e) { msg.textContent = '⚠️ ' + e.message; btn.disabled = false; }
    },
  }, 'Restore');
  const m = modal([h('h2', '🔑 Restore progress'), msg, input,
    h('div.row', { style: { justifyContent: 'flex-end', marginTop: '16px' } }, h('button.btn.secondary.small', { onclick: () => m.close() }, 'Cancel'), btn)]);
  input.focus();
}

function cloudCard() {
  const card = h('div.card');
  const draw = (st = cloud.status()) => {
    if (!card.isConnected && card.childElementCount) return;
    const when = st.lastSync ? new Date(st.lastSync).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : null;
    const line = !st.on ? 'Cloud save is off. Progress is only on this phone.'
      : st.error ? `⚠️ Last try failed: ${st.error}`
        : navigator.onLine === false ? `Offline. It will back up when there is internet${when ? ` (last backup ${when})` : ''}.`
          : st.pending ? 'Backing up…' : when ? `✅ Backed up ${when}` : 'Waiting to back up…';
    card.replaceChildren(...[
      toggleRow('Back up progress online (locked with your recovery code)', st.on, (v) => { cloud.setOn(v); draw(); }),
      st.on && st.code ? [
        h('p', { style: { margin: '10px 0 4px' } }, 'Your family’s recovery code:'),
        h('div.code-box', cloud.prettyCode(st.code)),
        h('p.muted', { style: { fontSize: '13px' } }, 'Write it down and keep it safe. On a new phone, choose “Get your progress back” and type this code to bring every player back. Anyone with this code can see your children’s progress, so keep it private. We cannot recover a lost code.'),
        h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
          h('button.btn.secondary.small', { onclick: async () => { try { await navigator.clipboard.writeText(cloud.prettyCode(st.code)); toast('Code copied'); } catch { toast('Copy failed: please write it down'); } } }, '📋 Copy code'),
          h('button.btn.secondary.small', { onclick: async () => { await cloud.sync(); draw(); toast('Up to date'); } }, '🔄 Back up now')),
      ] : null,
      h('p.muted', { style: { fontSize: '13px', marginTop: '10px' } }, line),
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap', marginTop: '6px' } },
        h('button.btn.secondary.small', { onclick: () => restoreDialog() }, '🔑 Use a code from another phone'),
        st.on && st.code ? h('button.btn.red.small', {
          onclick: async () => {
            if (!(await confirmBox('Delete the online backup?', 'The copy on our server is deleted and cloud save is switched off. Progress on this phone is kept.', 'Delete backup', true))) return;
            try { await cloud.deleteBackup(); toast('Online backup deleted'); } catch (e) { toast('⚠️ ' + e.message, 3500); }
            draw();
          },
        }, '🗑 Delete online backup') : null),
    ].flat().filter(Boolean));
    if (st.on && st.code) cloud.markSeen();
  };
  draw();
  cleanups.push(cloud.onStatus((st) => { if (card.isConnected) draw(st); }));
  return card;
}

function parentScreen() {
  const st = store.getState();
  const back = store.active() ? '/home' : '/';
  if (!parentUnlocked) return pinScreen(back, !st.parentPin);
  const list = store.profiles();
  let sel = (store.active() || list[0] || {}).id;
  const body = h('div');
  const draw = () => {
    body.innerHTML = '';
    if (!list.length) { body.append(h('div.card', 'No players yet. Add a child from the start screen.')); return; }
    body.append(h('div.tabs', list.map((c) => h(`button${c.id === sel ? '.sel' : ''}`, { onclick: () => { sel = c.id; draw(); } }, `${c.avatar} ${c.name}`))));
    body.append(childReport(list.find((c) => c.id === sel), draw));
  };
  draw();
  screen(
    topbar('👨‍👩‍👧 Parents’ corner', back, [h('button.icon-btn', { onclick: () => { parentUnlocked = false; go(back); }, 'aria-label': 'Lock' }, '🔒')]),
    h('div.page', body,
      h('div.section-title', '☁️ Cloud save'),
      cloudCard(),
      h('div.section-title', '⚙️ Settings'),
      h('div.card',
        toggleRow('Sound effects', st.settings.sound, (v) => { store.setSetting('sound', v); setSound(v); }),
        toggleRow('Unlock all levels (free play, no need to earn stars first)', !!st.settings.freePlay, (v) => store.setSetting('freePlay', v)),
        toggleRow('Let children join the online leaderboard (first name, character, class and XP only)', st.settings.leaderboard !== false, async (v) => {
          store.setSetting('leaderboard', v);
          if (v) return;
          for (const c of store.profiles()) {
            if (c.lb && c.lb.on) { c.lb = { ...c.lb, on: false }; ranks.leave(store.anonOf(c)).catch(() => {}); }
          }
          store.save(); toast('Removed from the online leaderboard');
        }),
        toggleRow('Share anonymous usage numbers (no names, no answers) to help us improve EduPlay Naija', st.settings.analytics !== false, (v) => { store.setSetting('analytics', v); if (!v) telemetry.clearQueue(); }),
        h('div.row', { style: { marginTop: '12px' } },
          h('button.btn.secondary.small', { onclick: () => { parentUnlocked = false; store.setPin(null); go('/parent'); } }, 'Change PIN'))),
      h('p.muted', { style: { fontSize: '13px' } }, 'Progress is stored on this phone. With cloud save on, an encrypted copy is kept online: it can only be opened with your recovery code, so we cannot read it. If sharing is on, anonymous counts are also sent (class, subject, game and score, never names).')),
  );
}

function toggleRow(label, on, onChange) {
  const cb = h('input', { type: 'checkbox', checked: on, style: { width: '24px', height: '24px', flex: '0 0 auto', margin: '0' }, onchange: () => onChange(cb.checked) });
  return h('label.row', { style: { fontWeight: 700, margin: '10px 0', cursor: 'pointer', flexWrap: 'nowrap', alignItems: 'flex-start', gap: '12px' } }, cb, h('span', { style: { flex: '1 1 auto' } }, label));
}

function pinScreen(back, creating) {
  let pin = ''; let first = null;
  const dots = h('div.pin-dots', [0, 1, 2, 3].map(() => h('i')));
  const msg = h('p.center.muted', creating ? 'Create a 4-digit parent PIN so children cannot change settings.' : 'Enter your parent PIN.');
  const update = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i < pin.length));
  const press = async (k) => {
    if (k === '⌫') pin = pin.slice(0, -1);
    else if (pin.length < 4) pin += k;
    update();
    if (pin.length < 4) return;
    await sleep(150);
    if (creating) {
      if (!first) { first = pin; pin = ''; msg.textContent = 'Type the same PIN again to confirm.'; update(); return; }
      if (first === pin) { store.setPin(pin); parentUnlocked = true; toast('PIN saved'); parentScreen(); return; }
      first = null; msg.textContent = 'The PINs did not match. Start again.';
    } else if (pin === store.getState().parentPin) { parentUnlocked = true; parentScreen(); return; } else msg.textContent = 'Wrong PIN. Try again.';
    sfx.wrong(); dots.classList.add('bad'); setTimeout(() => dots.classList.remove('bad'), 400);
    pin = ''; update();
  };
  screen(
    topbar('👨‍👩‍👧 Parents’ corner', back),
    h('div.page', h('div.card.center', { style: { maxWidth: '380px', margin: '0 auto' } },
      h('div', { style: { fontSize: '44px' } }, '🔐'), msg, dots,
      h('div.pinpad', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k) => (k ? h('button', { onclick: () => press(k) }, k) : h('span')))),
      creating ? null : h('p.muted', { style: { fontSize: '12px', marginTop: '16px' } }, 'Forgot the PIN? Clearing this site’s data in the browser resets the app (and its progress).'))),
  );
}

function childReport(c, redraw) {
  const totalQ = Object.values(c.subj).reduce((a, b) => a + b.total, 0);
  const totalC = Object.values(c.subj).reduce((a, b) => a + b.correct, 0);
  const color = (pct) => (pct >= 75 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444');
  const topicRows = Object.entries(c.topics).map(([k, v]) => ({ k, ...v, pct: Math.round((v.correct / v.total) * 100), subject: subjectById(k.split('/')[0]) }));
  const weak = topicRows.filter((t) => t.total >= 4 && t.pct < 60).sort((a, b) => a.pct - b.pct).slice(0, 8);
  const strong = topicRows.filter((t) => t.total >= 4 && t.pct >= 85).sort((a, b) => b.pct - a.pct).slice(0, 8);
  const subjName = (id) => (id === 'daily' ? '🎁 Daily challenge' : (subjectById(id) || { name: id }).name);

  return h('div',
    h('div.card', { style: { marginTop: '12px' } },
      h('div.row', h('div', { style: { fontSize: '44px' } }, c.avatar),
        h('div', { style: { flex: 1 } }, h('b', { style: { fontSize: '20px' } }, c.name), h('div.muted', `${classInfo(c.grade).label} · Level ${store.levelFromXp(c.xp)}`)),
        h('button.btn.secondary.small', { onclick: () => profileForm(c) }, '✏️ Edit')),
      h('div.stat-grid', { style: { marginTop: '12px' } },
        h('div.stat', h('b', fmtTime(c.timeMs || 0)), h('span', 'Time learning')),
        h('div.stat', h('b', totalQ), h('span', 'Questions answered')),
        h('div.stat', h('b', totalQ ? Math.round((totalC / totalQ) * 100) + '%' : '–'), h('span', 'Accuracy')),
        h('div.stat', h('b', '🔥 ' + (c.streak.count || 0)), h('span', 'Day streak')),
        h('div.stat', h('b', '⭐ ' + store.totalStars(c)), h('span', 'Stars')),
        h('div.stat', h('b', c.badges.length + '/' + BADGES.length), h('span', 'Badges')))),
    h('div.section-title', '📊 Subjects'),
    h('div.card', Object.keys(c.subj).length ? Object.entries(c.subj).map(([id, v]) => {
      const pct = Math.round((v.correct / Math.max(1, v.total)) * 100);
      return h('div.hbar', h('span', subjName(id)), h('div.t', h('i', { style: { width: pct + '%', background: color(pct) } })), h('b', pct + '%'));
    }) : h('p.muted', 'No games played yet.')),
    h('div.section-title', '🎯 Needs more practice'),
    h('div.card', weak.length ? weak.map((t) => h('div.hbar', h('span', `${t.title}`), h('div.t', h('i', { style: { width: t.pct + '%', background: color(t.pct) } })), h('b', t.pct + '%'))) : h('p.muted', 'Nothing flagged yet. Topics show here once a child has answered at least 4 questions on them and scored under 60%.'),
      weak.length ? h('p.muted', { style: { fontSize: '13px' } }, 'Tip: questions answered wrongly are automatically repeated in later games until they are answered correctly.') : null),
    strong.length ? [h('div.section-title', '💪 Strong topics'), h('div.card', strong.map((t) => h('div.hbar', h('span', t.title), h('div.t', h('i', { style: { width: t.pct + '%', background: color(t.pct) } })), h('b', t.pct + '%'))))] : null,
    c.exams.length ? [h('div.section-title', '📝 Exam practice results'), h('div.card', { style: { overflowX: 'auto' } }, h('table.log',
      h('tr', h('th', 'Date'), h('th', 'Subject'), h('th', 'Paper'), h('th', 'Score')),
      c.exams.slice(0, 15).map((e) => h('tr', h('td', new Date(e.t).toLocaleDateString('en-NG')), h('td', subjName(e.subject)), h('td', `${e.label} (${classInfo(e.grade).label})`), h('td', h('b', e.pct + '%'))))))] : null,
    h('div.section-title', '🕒 Recent activity'),
    h('div.card', { style: { overflowX: 'auto' } }, c.sessions.length ? h('table.log',
      h('tr', h('th', 'When'), h('th', 'Subject'), h('th', 'Game'), h('th', 'Topic'), h('th', 'Score'), h('th', 'Time')),
      c.sessions.slice(0, 25).map((x) => h('tr',
        h('td', new Date(x.t).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })),
        h('td', subjName(x.subject)), h('td', x.game), h('td', x.topic), h('td', `${x.correct}/${x.total}`), h('td', fmtTime(x.ms || 0))))) : h('p.muted', 'No activity yet.')),
    h('div.row', { style: { marginTop: '16px' } },
      h('button.btn.secondary.small', { onclick: async () => { if (await confirmBox('Reset progress?', `All of ${c.name}'s stars, coins and history will be cleared.`, 'Reset', true)) { store.resetProfile(c.id); redraw(); } } }, '↺ Reset progress'),
      h('button.btn.red.small', { onclick: async () => { if (await confirmBox('Delete player?', `${c.name} and all their progress will be removed from this device.`, 'Delete', true)) { if (c.lb && c.lb.on) ranks.leave(store.anonOf(c)).catch(() => {}); store.deleteProfile(c.id); parentScreen(); } } }, '🗑 Delete player')),
  );
}

// ---------------- start ----------------
route();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
