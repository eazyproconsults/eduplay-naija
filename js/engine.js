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
 */

export const topicsFor = (subject, grade) => subject.topics.filter((t) => grade >= t.grades[0] && grade <= t.grades[1]);
export const subjectCovers = (subject, grade) => subject.topics.some((t) => grade >= t.grades[0] && grade <= t.grades[1]);
export const hasQuestions = (t) => !!(t.gen || (t.q && t.q.length >= 4));

// A static question is identified by its prompt plus its correct answer, so prompts such as
// “Which word is spelt correctly?” can be reused with different options.
const idOf = (item) => `${item[0]}|${item[1][0]}`;

function fromStatic(subjectId, t, item) {
  const [prompt, opts, explain] = item;
  const correct = opts[0];
  const options = shuffle(opts);
  return { prompt, options, answer: options.indexOf(correct), explain: explain || '', topic: t.id, topicTitle: t.title, key: qKey(subjectId, t.id, idOf(item)) };
}

function fromGen(subjectId, t, grade) {
  // Generators are deterministic in shape; retry if a generated set has duplicate options.
  for (let i = 0; i < 20; i++) {
    const g = t.gen(Math.min(Math.max(grade, t.grades[0]), t.grades[1]));
    const opts = [String(g.a), ...g.w.map(String)];
    if (new Set(opts).size !== opts.length) continue;
    const options = shuffle(opts);
    return { prompt: g.q, options, answer: options.indexOf(String(g.a)), explain: g.e || '', topic: t.id, topicTitle: t.title, key: null, big: g.big };
  }
  throw new Error('generator failed: ' + t.id);
}

/**
 * Build n questions for a game from one or more topics.
 * Questions the child got wrong before are mixed back in (spaced practice).
 */
export function buildQuestions(subject, topics, grade, n, profile, { maxLen = 0 } = {}) {
  const usable = topics.filter(hasQuestions);
  if (!usable.length) return [];
  const pool = [];
  for (const t of usable) {
    for (const item of t.q || []) {
      if (maxLen && item[1].some((o) => String(o).length > maxLen)) continue;
      pool.push({ t, item });
    }
  }
  const wrongSet = profile ? profile.wrong : {};
  const review = shuffle(pool.filter(({ t, item }) => wrongSet[qKey(subject.id, t.id, idOf(item))])).slice(0, Math.ceil(n * 0.3));
  const rest = shuffle(pool.filter((x) => !review.includes(x)));
  const genTopics = usable.filter((t) => t.gen);

  const out = [];
  const seen = new Set();
  const push = (q) => { const id = `${q.prompt}|${q.options[q.answer]}`; if (!seen.has(id)) { seen.add(id); out.push(q); return true; } return false; };
  for (const x of review) { if (out.length >= n) break; push(fromStatic(subject.id, x.t, x.item)); }

  // Alternate between static questions and generated ones so games feel varied.
  let si = 0; let guard = 0;
  while (out.length < n && guard++ < n * 30) {
    const useGen = genTopics.length && (si >= rest.length || Math.random() < genTopics.length / usable.length);
    if (useGen) {
      const t = genTopics[Math.floor(Math.random() * genTopics.length)];
      const q = fromGen(subject.id, t, grade);
      if (maxLen && q.options.some((o) => o.length > maxLen)) continue;
      push(q);
    } else if (si < rest.length) {
      push(fromStatic(subject.id, rest[si].t, rest[si].item)); si++;
    } else {
      break;
    }
  }
  // If a small bank ran out, allow repeats so the game can still finish.
  if (out.length < n && rest.length) {
    for (const x of shuffle(pool)) { if (out.length >= n) break; out.push(fromStatic(subject.id, x.t, x.item)); }
  }
  return shuffle(out).slice(0, n);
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
