// Turns curriculum content into ready-to-play questions, pairs, groups and words.
import { shuffle, sample } from './util.js';
import { qKey } from './store.js';

/**
 * A topic may hold:
 *  gen(grade)  -> { q, a, w: [wrong answers], e: explanation }   (generated questions, e.g. maths)
 *  q:   [[prompt, [correct, wrong, wrong, wrong], explanation], ...] (the first option is always the correct one;
 *       options are shuffled when shown)
 *  pairs:  [[term, meaning], ...]                  -> Memory Match
 *  groups: { 'Group name': [items...], ... }       -> Sort It
 *  words:  [[WORD, hint], ...]                     -> Word Builder
 *  more:   questions made from pairs, groups and words (content/derive.js), used like `q`
 */

export const topicsFor = (subject, grade) => subject.topics.filter((t) => grade >= t.grades[0] && grade <= t.grades[1]);
export const subjectCovers = (subject, grade) => subject.topics.some((t) => grade >= t.grades[0] && grade <= t.grades[1]);
export const hasQuestions = (t) => !!(t.gen || ((t.q || []).length + (t.more || []).length >= 4));

// A static question is identified by its prompt plus its correct answer, so prompts such as
// “Which word is spelt correctly?” can be reused with different options.
const idOf = (item) => `${item[0]}|${item[1][0]}`;

/** Difficulty levels a player can choose. */
export const LEVELS = {
  easy: { id: 'easy', n: 1, name: 'Easy', icon: '🟢', note: '3 answer choices, more time, an extra heart', time: 1.4, hearts: 4, reward: 1 },
  medium: { id: 'medium', n: 2, name: 'Medium', icon: '🟡', note: '4 answer choices, normal time, harder questions mixed in', time: 1, hearts: 3, reward: 1 },
  hard: { id: 'hard', n: 3, name: 'Hard', icon: '🔴', note: 'The toughest questions first, less time. Bonus coins and XP!', time: 0.75, hearts: 3, reward: 1.5 },
};
export const levelOf = (p) => LEVELS[(p && p.level) || 'medium'] || LEVELS.medium;

// Daily Challenge topics are copies, so they carry the real subject/topic ids for remembering answers.
const keyOf = (subjectId, t, item) => qKey(t.ks || subjectId, t.kt || t.id, idOf(item));

function fromStatic(subjectId, t, item, hard = false) {
  const [prompt, opts, explain] = item;
  const correct = opts[0];
  const options = shuffle(opts);
  return { prompt, options, answer: options.indexOf(correct), explain: explain || '', topic: t.id, topicTitle: t.title, key: keyOf(subjectId, t, item), hard };
}

function fromGen(subjectId, t, grade, lv) {
  // Generators are deterministic in shape; retry if a generated set has duplicate options.
  for (let i = 0; i < 20; i++) {
    const g = t.gen(Math.min(Math.max(grade, t.grades[0]), t.grades[1]), lv);
    const opts = [String(g.a), ...g.w.map(String)];
    if (new Set(opts).size !== opts.length) continue;
    const options = shuffle(opts);
    return { prompt: g.q, options, answer: options.indexOf(String(g.a)), explain: g.e || '', topic: t.id, topicTitle: t.title, key: null, big: g.big };
  }
  throw new Error('generator failed: ' + t.id);
}

/** Easy level: drop one wrong answer so there are 3 choices instead of 4. */
function easier(q) {
  if (q.options.length < 4) return q;
  const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer);
  const drop = wrong[Math.floor(Math.random() * wrong.length)];
  const options = q.options.filter((_, i) => i !== drop);
  return { ...q, options, answer: options.indexOf(q.options[q.answer]) };
}

/**
 * Build up to n questions for a game from one or more topics. A question never appears twice in
 * one game: if a topic has fewer questions than the game wants, the game is shorter.
 * Order of choice:
 *   1. questions the child got wrong before (spaced practice, up to 30% of the game);
 *   2. questions the child has never got right;
 *   3. questions answered right before, the longest-ago first.
 * Level: easy uses the core questions first, with 3 choices; medium mixes in the harder ones;
 * hard puts the harder questions first. Generated questions (maths) get bigger numbers and
 * extra steps on harder levels.
 */
export function buildQuestions(subject, topics, grade, n, profile, { maxLen = 0, level, keepOptions = false } = {}) {
  const L = level ? LEVELS[level] || LEVELS.medium : levelOf(profile);
  const usable = topics.filter(hasQuestions);
  if (!usable.length) return [];
  const pool = [];
  for (const t of usable) {
    const add = (item, hard) => {
      if (maxLen && item[1].some((o) => String(o).length > maxLen)) return;
      pool.push({ t, item, hard, key: keyOf(subject.id, t, item) });
    };
    for (const item of t.q || []) add(item, false);
    for (const item of t.more || []) add(item, false);
    for (const item of t.hard || []) add(item, true);
  }
  const wrongSet = (profile && profile.wrong) || {};
  const seen = (profile && profile.seen) || {};
  const review = shuffle(pool.filter((x) => wrongSet[x.key])).slice(0, Math.ceil(n * 0.3));
  const rest = pool.filter((x) => !review.includes(x));
  const fresh = shuffle(rest.filter((x) => !seen[x.key]));
  const known = shuffle(rest.filter((x) => seen[x.key])).sort((a, b) => seen[a.key] - seen[b.key]);
  // Rank decides the order of play: lower ranks come first (shuffled within a rank), so questions
  // already answered right are only reached after the fresh ones.
  //   easy:   core questions (fresh, then known), then the harder ones
  //   medium: fresh questions of both kinds, then known
  //   hard:   fresh harder questions, then fresh core ones, then known
  const rankOf = (x, isKnown) => {
    if (L.n === 1) return x.hard ? 2 : isKnown ? 1 : 0;
    if (L.n === 3) return isKnown ? 2 : x.hard || review.includes(x) ? 0 : 1;
    return isKnown ? 1 : 0;
  };
  const order = [...review, ...fresh, ...known].map((x) => ({ ...x, rank: rankOf(x, !!seen[x.key] && !review.includes(x)) }));
  order.sort((a, b) => a.rank - b.rank);
  const genTopics = usable.filter((t) => t.gen);

  const out = [];
  const ids = new Set();
  const push = (q, rank) => { const id = `${q.prompt}|${q.options[q.answer]}`; if (ids.has(id)) return false; ids.add(id); out.push({ q, rank }); return true; };

  // Mix static and generated questions in proportion to the topics they come from.
  let si = 0; let guard = 0;
  while (out.length < n && guard++ < n * 40) {
    const staticLeft = si < order.length;
    const useGen = genTopics.length && (!staticLeft || Math.random() < genTopics.length / usable.length);
    if (useGen) {
      const t = genTopics[Math.floor(Math.random() * genTopics.length)];
      const q = fromGen(subject.id, t, grade, L.n);
      if (maxLen && q.options.some((o) => o.length > maxLen)) continue;
      push(q, 0);
    } else if (staticLeft) {
      const x = order[si++];
      push(fromStatic(subject.id, x.t, x.item, x.hard), x.rank);
    } else {
      break;
    }
  }
  const ranks = [...new Set(out.map((o) => o.rank))].sort((a, b) => a - b);
  const qs = ranks.flatMap((r) => shuffle(out.filter((o) => o.rank === r)).map((o) => o.q));
  return L.n === 1 && !keepOptions ? qs.map(easier) : qs;
}

export const hasPairs = (t) => !!(t.pairs && t.pairs.length >= 4);
export const hasGroups = (t) => !!(t.groups && Object.keys(t.groups).length >= 2 && Object.values(t.groups).flat().length >= 6);
export const hasWords = (t) => !!(t.words && t.words.length >= 4);

export function pairsFor(topics, n = 6) {
  const all = topics.filter(hasPairs).flatMap((t) => t.pairs.map((p) => ({ p, t })));
  return sample(all, Math.min(n, all.length));
}

export function groupsFor(topic, maxItems = 12) {
  const names = Object.keys(topic.groups);
  const chosen = names.length > 3 ? sample(names, 3) : names;
  const per = Math.max(2, Math.floor(maxItems / chosen.length));
  const items = shuffle(chosen.flatMap((g) => sample(topic.groups[g], Math.min(per, topic.groups[g].length)).map((it) => ({ it, g }))));
  return { names: chosen, items };
}

export function wordsFor(topics, n = 6) {
  const all = topics.filter(hasWords).flatMap((t) => t.words.map((w) => ({ w: w[0], hint: w[1], t })));
  return sample(all, Math.min(n, all.length));
}
