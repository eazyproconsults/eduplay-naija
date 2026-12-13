// Saves profiles and progress in the browser (localStorage). Progress only leaves the device as an
// encrypted cloud backup (see cloud.js) that only the family's recovery code can unlock, and as
// anonymous usage numbers (see telemetry.js). Parents can switch either off.
import { today, hash } from './util.js';
import { track, randomId } from './telemetry.js';
import { addWeekXp } from './ranks.js';

const KEY = 'eduplay-naija.v1';

// Classes are numbered 1-12 inside the app.
export const CLASSES = [
  { n: 1, label: 'Basic 1', short: 'B1', stage: 'basic' },
  { n: 2, label: 'Basic 2', short: 'B2', stage: 'basic' },
  { n: 3, label: 'Basic 3', short: 'B3', stage: 'basic' },
  { n: 4, label: 'Basic 4', short: 'B4', stage: 'basic' },
  { n: 5, label: 'Basic 5', short: 'B5', stage: 'basic' },
  { n: 6, label: 'Basic 6', short: 'B6', stage: 'basic' },
  { n: 7, label: 'JSS 1', short: 'JSS1', stage: 'jss' },
  { n: 8, label: 'JSS 2', short: 'JSS2', stage: 'jss' },
  { n: 9, label: 'JSS 3', short: 'JSS3', stage: 'jss' },
  { n: 10, label: 'SSS 1', short: 'SS1', stage: 'sss' },
  { n: 11, label: 'SSS 2', short: 'SS2', stage: 'sss' },
  { n: 12, label: 'SSS 3', short: 'SS3', stage: 'sss' },
];
export const STAGES = {
  basic: 'Basic (Primary) 1–6',
  jss: 'Junior Secondary (JSS 1–3)',
  sss: 'Senior Secondary (SSS 1–3)',
};
export const classInfo = (n) => CLASSES[n - 1];

export const AVATARS = [
  { a: '🦁', price: 0 }, { a: '🐯', price: 0 }, { a: '🐼', price: 0 }, { a: '🦊', price: 0 },
  { a: '🐸', price: 0 }, { a: '🐵', price: 0 }, { a: '👧🏾', price: 0 }, { a: '👦🏾', price: 0 },
  { a: '🦄', price: 150 }, { a: '🐲', price: 200 }, { a: '🦅', price: 250 }, { a: '🤖', price: 300 },
  { a: '🧙🏾', price: 400 }, { a: '🦸🏾‍♀️', price: 500 }, { a: '🦸🏾‍♂️', price: 500 }, { a: '👑', price: 800 },
];

export const BADGES = [
  { id: 'first', icon: '🎉', name: 'First Game', desc: 'Finish your first game' },
  { id: 'perfect', icon: '💯', name: 'Perfect!', desc: 'Get every answer right in a game' },
  { id: 'three', icon: '🌟', name: 'Star Collector', desc: 'Earn 3 stars on a level' },
  { id: 'stars25', icon: '✨', name: '25 Stars', desc: 'Collect 25 stars' },
  { id: 'boss', icon: '🐉', name: 'Boss Slayer', desc: 'Beat a boss level' },
  { id: 'q100', icon: '🧠', name: 'Big Brain', desc: 'Answer 100 questions correctly' },
  { id: 'q500', icon: '🏅', name: 'Scholar', desc: 'Answer 500 questions correctly' },
  { id: 'streak3', icon: '🔥', name: 'On Fire', desc: 'Play 3 days in a row' },
  { id: 'streak7', icon: '📅', name: 'Week Warrior', desc: 'Play 7 days in a row' },
  { id: 'exam', icon: '📝', name: 'Exam Ready', desc: 'Score 75% or more in an exam practice' },
  { id: 'allrounder', icon: '🌍', name: 'All-Rounder', desc: 'Play 5 different subjects' },
  { id: 'daily', icon: '☀️', name: 'Daily Hero', desc: 'Complete a daily challenge' },
  { id: 'quest10', icon: '🗺️', name: 'Adventurer', desc: 'Clear 10 story quests' },
  { id: 'crown', icon: '👑', name: 'Chapter Master', desc: 'Clear all 3 quests of a chapter' },
  { id: 'crown10', icon: '🏰', name: 'Royal Scholar', desc: 'Earn 10 chapter crowns' },
];

let state = load();
const listeners = [];
// A fingerprint of each player's data, so save() can tell which players changed and stamp them.
const fingerprints = new Map();
const fp = (p) => { const { updated, ...rest } = p; return hash(JSON.stringify(rest)); };
for (const p of state.profiles) fingerprints.set(p.id, fp(p));

function blank() {
  return { version: 1, parentPin: null, settings: { sound: true }, profiles: [], activeId: null, deleted: {}, prefsUpdated: 0 };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const s = JSON.parse(raw);
    return { ...blank(), ...s, settings: { ...blank().settings, ...(s.settings || {}) } };
  } catch {
    return blank();
  }
}

export function save() {
  const now = Date.now();
  for (const p of state.profiles) {
    const f = fp(p);
    if (fingerprints.get(p.id) !== f) { fingerprints.set(p.id, f); p.updated = now; }
  }
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  for (const fn of listeners) { try { fn(); } catch { /* ignore */ } }
}

/** Call fn after every save (used by the cloud backup to know there is something new). */
export function onSave(fn) { listeners.push(fn); }

export const getState = () => state;
export const profiles = () => state.profiles;
export const active = () => state.profiles.find((p) => p.id === state.activeId) || null;
export function setActive(id) { state.activeId = id; save(); }

export function createProfile({ name, avatar, grade }) {
  const p = {
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name, avatar, grade, xp: 0, coins: 50, created: Date.now(),
    owned: [avatar], stars: {}, subj: {}, topics: {}, sessions: [], exams: [],
    badges: [], streak: { last: null, count: 0 }, daily: { date: null }, wrong: {}, seen: {}, timeMs: 0,
    quests: {}, story: {}, level: 'medium', anonId: randomId(),
  };
  state.profiles.push(p);
  state.activeId = p.id;
  save();
  track('player_created', { player: p.anonId, grade });
  return p;
}

export function updateProfile(id, changes) {
  const p = state.profiles.find((x) => x.id === id);
  if (!p) return p;
  const gradeChanged = changes.grade != null && changes.grade !== p.grade;
  Object.assign(p, changes); save();
  if (gradeChanged) track('class_change', { player: anonOf(p), grade: p.grade });
  return p;
}

export function deleteProfile(id) {
  state.profiles = state.profiles.filter((p) => p.id !== id);
  (state.deleted ||= {})[id] = Date.now(); // so the deletion also reaches other phones through the cloud
  if (state.activeId === id) state.activeId = null;
  save();
}

export function resetProfile(id) {
  const p = state.profiles.find((x) => x.id === id);
  if (!p) return;
  Object.assign(p, { xp: 0, coins: 50, stars: {}, subj: {}, topics: {}, sessions: [], exams: [], badges: [], streak: { last: null, count: 0 }, daily: { date: null }, wrong: {}, seen: {}, timeMs: 0, week: null, quests: {}, story: {}, owned: [p.avatar] });
  save();
}

/** The random ID that links a player's anonymous events. Older profiles get one the first time it is needed. */
export function anonOf(p) {
  if (!p.anonId) { p.anonId = randomId(); save(); }
  return p.anonId;
}

export function setPin(pin) { state.parentPin = pin; state.prefsUpdated = Date.now(); save(); }
export function setSetting(k, v) { state.settings[k] = v; state.prefsUpdated = Date.now(); save(); }

// ---------- cloud backup: export and merge ----------
/** Everything worth backing up, as one plain object. */
export function exportDoc() {
  return {
    v: 1, profiles: state.profiles, deleted: state.deleted || {},
    parentPin: state.parentPin, settings: state.settings, prefsUpdated: state.prefsUpdated || 0,
  };
}

/**
 * Merge a backup into this device. For each player the newer copy wins; players deleted on either side
 * after their last change are removed; the newer PIN and settings win. Existing player objects are
 * updated in place, so screens holding them keep working. Returns true if anything changed here.
 */
/**
 * Copy into `target` what `other` has and target lacks: game history, exam results, best stars,
 * badges and characters. XP and coins stay as in target (the newer copy). Returns true if target changed.
 */
function foldIn(target, other) {
  let changed = false;
  const union = (key, idOf, max) => {
    const have = new Set((target[key] || []).map(idOf));
    const extra = (other[key] || []).filter((x) => !have.has(idOf(x)));
    if (extra.length) {
      target[key] = [...(target[key] || []), ...structuredClone(extra)].sort((a, b) => b.t - a.t).slice(0, max);
      changed = true;
    }
  };
  union('sessions', (x) => `${x.t}|${x.topic}|${x.game}`, 200);
  union('exams', (x) => `${x.t}|${x.subject}`, 50);
  for (const [k, v] of Object.entries(other.stars || {})) {
    if (v > ((target.stars ||= {})[k] || 0)) { target.stars[k] = v; changed = true; }
  }
  // Questions answered right on either phone: keep the latest time for each.
  for (const [k, v] of Object.entries(other.seen || {})) {
    if (v > ((target.seen ||= {})[k] || 0)) { target.seen[k] = v; changed = true; }
  }
  // Story quests cleared on either phone.
  for (const [k, v] of Object.entries(other.quests || {})) {
    const m = ((target.quests ||= {})[k] || 0) | v;
    if (m !== target.quests[k]) { target.quests[k] = m; changed = true; }
  }
  // This week's XP: the later week wins, and within the same week the bigger total.
  const ow = other.week; const tw = target.week;
  if (ow && (!tw || ow.id > tw.id || (ow.id === tw.id && ow.xp > tw.xp))) { target.week = { ...ow }; changed = true; }
  for (const key of ['badges', 'owned']) {
    const add = (other[key] || []).filter((x) => !(target[key] || []).includes(x));
    if (add.length) { target[key] = [...(target[key] || []), ...add]; changed = true; }
  }
  return changed;
}

export function applyDoc(doc) {
  if (!doc || doc.v !== 1 || !Array.isArray(doc.profiles)) return false;
  let changed = false;
  const deleted = { ...(state.deleted || {}) };
  for (const [id, t] of Object.entries(doc.deleted || {})) if (!(deleted[id] >= t)) deleted[id] = t;
  if (JSON.stringify(deleted) !== JSON.stringify(state.deleted || {})) changed = true;
  state.deleted = deleted;

  for (const rp of doc.profiles) {
    if (!rp || typeof rp.id !== 'string') continue;
    const lp = state.profiles.find((x) => x.id === rp.id);
    if (!lp) { state.profiles.push(structuredClone(rp)); changed = true; continue; }
    if ((rp.updated || 0) > (lp.updated || 0)) {
      const mine = structuredClone(lp);
      for (const k of Object.keys(lp)) if (!(k in rp)) delete lp[k];
      Object.assign(lp, structuredClone(rp));
      foldIn(lp, mine); // keep games this phone played that the other copy has not seen
      changed = true;
    } else if (foldIn(lp, rp)) {
      changed = true; // this copy is newer, but the other phone played games this one has not seen
    }
  }
  const before = state.profiles.length;
  state.profiles = state.profiles.filter((p) => !(deleted[p.id] >= (p.updated || 0)));
  if (state.profiles.length !== before) changed = true;
  if (!state.profiles.some((p) => p.id === state.activeId)) state.activeId = null;

  if ((doc.prefsUpdated || 0) > (state.prefsUpdated || 0)) {
    state.parentPin = doc.parentPin ?? null;
    state.settings = { ...blank().settings, ...(doc.settings || {}) };
    state.prefsUpdated = doc.prefsUpdated;
    changed = true;
  }
  if (changed) {
    for (const p of state.profiles) fingerprints.set(p.id, fp(p)); // merged data keeps its own timestamps
    save();
  }
  return changed;
}

// ---------- levels ----------
export const levelFromXp = (xp) => Math.floor(Math.sqrt(xp / 60)) + 1;
export const xpForLevel = (lvl) => (lvl - 1) * (lvl - 1) * 60;

// ---------- stars ----------
export const starKey = (subject, topic, grade) => `${subject}/${topic}@${grade}`;

// ---------- story quests ----------
// p.quests[starKey] is a bit mask: 1 = Learn, 2 = Practise, 4 = Master. All three (7) = a crown.
export const questMask = (p, k) => (p.quests && p.quests[k]) || 0;
export const questDone = (p, k, n) => !!(questMask(p, k) & (1 << (n - 1)));
export const questCount = (p, k) => [1, 2, 3].filter((n) => questDone(p, k, n)).length;
export const crowned = (p, k) => questMask(p, k) === 7;
export const totalQuests = (p) => Object.values(p.quests || {}).reduce((a, m) => a + ((m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1)), 0);
export const totalCrowns = (p) => Object.values(p.quests || {}).filter((m) => m === 7).length;
export const getStars = (p, k) => p.stars[k] || 0;
export const totalStars = (p) => Object.values(p.stars).reduce((a, b) => a + b, 0);

export function starsFor(pct) {
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  if (pct >= 50) return 1;
  return 0;
}

// Wrong answers are remembered so they come back for more practice.
export const qKey = (subject, topic, prompt) => `${subject}/${topic}#${hash(prompt)}`;
// Questions answered right are remembered too (time in seconds), so they are asked again only after
// the questions the child has not mastered yet.
const SEEN_MAX = 3000;
export function markAnswer(p, key, correct) {
  if (!p) return;
  if (correct) {
    if (p.wrong[key]) { p.wrong[key]--; if (p.wrong[key] <= 0) delete p.wrong[key]; }
    const seen = (p.seen ||= {});
    seen[key] = Math.floor(Date.now() / 1000);
    const keys = Object.keys(seen);
    if (keys.length > SEEN_MAX) keys.sort((a, b) => seen[a] - seen[b]).slice(0, keys.length - SEEN_MAX + 300).forEach((k) => delete seen[k]);
  } else {
    p.wrong[key] = Math.min(3, (p.wrong[key] || 0) + 1);
  }
}

function touchStreak(p) {
  const d = today();
  if (p.streak.last === d) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const yd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
  p.streak.count = p.streak.last === yd ? p.streak.count + 1 : 1;
  p.streak.last = d;
}

/**
 * Record a finished game and work out rewards.
 * r = { subject, topic, topicTitle, game, gameName, grade, correct, total, ms, perTopic, won, boss, exam, daily }
 * returns { xp, coins, stars, prevStars, newBadges, levelUp, pct }
 */
export function recordGame(p, r) {
  const pct = r.total ? Math.round((r.correct / r.total) * 100) : 0;
  const out = { pct, xp: 0, coins: 0, stars: 0, prevStars: 0, newBadges: [], levelUp: false };
  const lvlBefore = levelFromXp(p.xp);

  touchStreak(p);
  p.timeMs += r.ms || 0;

  const s = (p.subj[r.subject] ||= { correct: 0, total: 0, ms: 0, games: 0 });
  s.correct += r.correct; s.total += r.total; s.ms += r.ms || 0; s.games++;
  for (const [t, v] of Object.entries(r.perTopic || {})) {
    const k = `${r.subject}/${t}`;
    const tt = (p.topics[k] ||= { correct: 0, total: 0, title: v.title });
    tt.correct += v.correct; tt.total += v.total; tt.title = v.title;
  }

  if (r.starKey) {
    out.prevStars = getStars(p, r.starKey);
    out.stars = r.won === false ? 0 : starsFor(pct);
    if (out.stars > out.prevStars) p.stars[r.starKey] = out.stars;
  }

  // Story quest: cleared if the game was won with a star (Master needs 80% on Hard).
  if (r.quest && r.starKey) {
    const ok = r.won !== false && (r.quest === 3 ? pct >= 80 && r.level === 'hard' : starsFor(pct) >= 1);
    out.quest = { n: r.quest, ok, first: false, crown: false };
    if (ok && !questDone(p, r.starKey, r.quest)) {
      (p.quests ||= {})[r.starKey] = questMask(p, r.starKey) | (1 << (r.quest - 1));
      out.quest.first = true;
      out.quest.crown = crowned(p, r.starKey);
    }
  }

  const bonus = r.level === 'hard' ? 1.5 : 1; // hard level earns more
  out.xp = Math.round((r.correct * 10 + (out.stars * 15) + (r.won ? 20 : 0) + (r.boss && r.won ? 50 : 0)) * bonus);
  out.coins = Math.round((r.correct * 2 + Math.max(0, out.stars - out.prevStars) * 10 + (r.boss && r.won ? 40 : 0) + (r.daily ? 30 : 0)) * bonus);
  p.xp += out.xp;
  addWeekXp(p, out.xp);
  p.coins += out.coins;
  out.levelUp = levelFromXp(p.xp) > lvlBefore;

  p.sessions.unshift({ t: Date.now(), subject: r.subject, topic: r.topicTitle, game: r.gameName, correct: r.correct, total: r.total, ms: r.ms, grade: r.grade, level: r.level });
  p.sessions = p.sessions.slice(0, 200);
  if (r.exam) {
    p.exams.unshift({ t: Date.now(), subject: r.subject, pct, grade: r.grade, label: r.exam, total: r.total });
    p.exams = p.exams.slice(0, 50);
  }
  if (r.daily) p.daily = { date: today() };

  const give = (id) => { if (!p.badges.includes(id)) { p.badges.push(id); out.newBadges.push(BADGES.find((b) => b.id === id)); } };
  const totalCorrect = Object.values(p.subj).reduce((a, b) => a + b.correct, 0);
  if (r.total > 0) give('first');
  if (r.total >= 5 && r.correct === r.total) give('perfect');
  if (out.stars === 3) give('three');
  if (totalStars(p) >= 25) give('stars25');
  if (r.boss && r.won) give('boss');
  if (totalCorrect >= 100) give('q100');
  if (totalCorrect >= 500) give('q500');
  if (p.streak.count >= 3) give('streak3');
  if (p.streak.count >= 7) give('streak7');
  if (r.exam && pct >= 75) give('exam');
  if (Object.keys(p.subj).length >= 5) give('allrounder');
  if (r.daily) give('daily');
  if (totalQuests(p) >= 10) give('quest10');
  if (totalCrowns(p) >= 1) give('crown');
  if (totalCrowns(p) >= 10) give('crown10');
  if (out.quest && out.quest.first) { out.coins += out.quest.crown ? 25 : 10; p.coins += out.quest.crown ? 25 : 10; }

  save();
  track('game_end', {
    player: anonOf(p), grade: r.grade, subject: r.subject, topic: r.topic || null, game: r.game,
    mode: r.exam ? 'exam' : r.daily ? 'daily' : r.boss ? 'boss' : r.topic === 'all' ? 'all' : 'topic',
    correct: r.correct, total: r.total, ms: Math.round(r.ms || 0), won: r.won !== false, stars: out.stars, level: r.level || null,
  });
  return out;
}
