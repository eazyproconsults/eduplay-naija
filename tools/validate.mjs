// Checks all curriculum content for mistakes a computer can catch:
//  - every generated question (run thousands of times) has a correct answer among distinct options
//  - every hand-written question has 2-4 distinct, non-empty options
//  - memory pairs, sort groups and word lists are well formed and unambiguous
//  - every file the app needs is listed in the service worker for offline use
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { SUBJECTS } from '../js/content/index.js';

const errors = [];
const warn = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
let genCount = 0; let derivedCount = 0;
let staticCount = 0;
const counts = {};

const ids = new Set();
for (const s of SUBJECTS) {
  if (ids.has(s.id)) err(s.id, 'duplicate subject id');
  ids.add(s.id);
  for (const k of ['id', 'name', 'icon', 'color']) if (!s[k]) err(s.id, `missing ${k}`);
  const tids = new Set();
  for (const t of s.topics) {
    const at = `${s.id}/${t.id}`;
    if (tids.has(t.id)) err(at, 'duplicate topic id');
    tids.add(t.id);
    if (!t.title) err(at, 'missing title');
    if (!Array.isArray(t.grades) || t.grades.length !== 2 || t.grades[0] > t.grades[1] || t.grades[0] < 1 || t.grades[1] > 12) err(at, 'bad grades');
    let usable = 0;
    if (t.gen) {
      usable++;
      for (let g = t.grades[0]; g <= t.grades[1]; g++) for (const lv of [1, 2, 3]) {
        for (let i = 0; i < 600; i++) {
          let q;
          try { q = t.gen(g, lv); } catch (e) { err(at, `gen(${g}, ${lv}) threw ${e.message}`); break; }
          genCount++;
          const opts = [String(q.a), ...q.w.map(String)];
          if (!q.q || typeof q.q !== 'string') { err(at, `gen(${g}) no prompt`); break; }
          if (q.w.length < 1) { err(at, `gen(${g}) no wrong answers: ${q.q}`); break; }
          if (q.w.length < 3 && !(q.w.length === 1 && /even or an odd/.test(q.q))) { err(at, `gen(${g}) only ${q.w.length + 1} options: ${q.q} -> ${opts.join(' | ')}`); break; }
          if (new Set(opts).size !== opts.length) { err(at, `gen(${g}) duplicate options: ${q.q} -> ${opts.join(' | ')}`); break; }
          if (opts.some((o) => o === '' || /NaN|undefined|Infinity|null/.test(o))) { err(at, `gen(${g}) bad option: ${q.q} -> ${opts.join(' | ')}`); break; }
          if (/NaN|undefined|Infinity/.test(q.q + (q.e || ''))) { err(at, `gen(${g}) bad text: ${q.q} / ${q.e}`); break; }
        }
      }
    }
    if (t.hard && !Array.isArray(t.hard)) err(at, 'hard must be a list of questions');
    if ((t.q || []).length && !(t.hard || []).length) warn.push(`${at}: no hard questions`);
    for (const item of [...(t.q || []), ...(t.hard || [])]) {
      staticCount++;
      const [p, opts, ex] = item;
      if (typeof p !== 'string' || !p.trim()) err(at, 'empty prompt');
      if (!Array.isArray(opts) || opts.length < 2 || opts.length > 4) err(at, `need 2-4 options: ${p}`);
      else {
        if (new Set(opts.map((o) => String(o).trim())).size !== opts.length) err(at, `duplicate options: ${p}`);
        if (opts.some((o) => !String(o).trim())) err(at, `empty option: ${p}`);
        if (opts.some((o) => /all of the above|none of the above|both a and b/i.test(o))) err(at, `"all/none of the above" breaks when options are shuffled: ${p}`);
        if (opts.length < 4 && !(opts.length === 2 && /^(true|false)$/i.test(opts[0]))) warn.push(`${at}: only ${opts.length} options: ${p}`);
      }
      if (ex != null && typeof ex !== 'string') err(at, `explanation must be text: ${p}`);
      if (item.length > 3) err(at, `too many fields: ${p}`);
    }
    // Questions made from pairs, groups and words (content/derive.js).
    for (const [p, opts, ex] of t.more || []) {
      derivedCount++;
      if (typeof p !== 'string' || !p.trim() || /\{\w+\}|undefined/.test(p)) err(at, `bad derived prompt: ${p}`);
      if (!Array.isArray(opts) || opts.length < 2 || opts.length > 4) err(at, `derived: need 2-4 options: ${p}`);
      else if (new Set(opts.map((o) => String(o).trim().toLowerCase())).size !== opts.length) err(at, `derived: duplicate options: ${p} -> ${opts.join(' | ')}`);
      if (typeof ex !== 'string' || !ex) err(at, `derived: no explanation: ${p}`);
    }
    const prompts = [...(t.q || []), ...(t.hard || [])].map((x) => `${x[0]} → ${x[1] && x[1][0]}`);
    const dupP = prompts.filter((x, i) => prompts.indexOf(x) !== i);
    if (dupP.length) err(at, `duplicate prompts: ${dupP.join(' / ')}`);
    if ((t.q || []).length >= 4) usable++;
    if (t.pairs) {
      usable++;
      const L = t.pairs.map((x) => x[0].toLowerCase()); const R = t.pairs.map((x) => x[1].toLowerCase());
      if (t.pairs.length < 4) err(at, 'need at least 4 pairs');
      if (new Set(L).size !== L.length) err(at, 'duplicate pair terms');
      if (new Set(R).size !== R.length) err(at, 'duplicate pair meanings');
      if (t.pairs.some((x) => x.length !== 2 || !x[0] || !x[1])) err(at, 'bad pair');
      const both = L.filter((x) => R.includes(x));
      if (both.length) err(at, `pair text used on both sides: ${both}`);
    }
    if (t.groups) {
      usable++;
      const all = Object.values(t.groups).flat().map((x) => x.toLowerCase());
      if (Object.keys(t.groups).length < 2) err(at, 'need 2+ groups');
      const d = all.filter((x, i) => all.indexOf(x) !== i);
      if (d.length) err(at, `item in more than one group: ${d}`);
      for (const [g, items] of Object.entries(t.groups)) if (items.length < 3) err(at, `group ${g} needs 3+ items`);
    }
    if (t.words) {
      usable++;
      if (t.words.length < 4) err(at, 'need 4+ words');
      for (const [w, hint] of t.words) {
        if (!/^[A-Z]+$/.test(w)) err(at, `word must be capital letters only: ${w}`);
        if (w.length < 3 || w.length > 12) err(at, `word length 3-12: ${w}`);
        if (!hint) err(at, `no hint: ${w}`);
        if (hint && hint.toUpperCase().includes(w)) err(at, `hint gives away the word: ${w}`);
      }
    }
    if (!usable) err(at, 'topic has no playable content');
    if (!t.gen && (t.q || []).length > 0 && t.q.length < 6) warn.push(`${at}: only ${t.q.length} questions`);
    for (let g = t.grades[0]; g <= t.grades[1]; g++) counts[`${s.id}@${g}`] = (counts[`${s.id}@${g}`] || 0) + 1;
  }
}

// Every class must have a decent spread of subjects.
for (let g = 1; g <= 12; g++) {
  const subs = SUBJECTS.filter((s) => s.topics.some((t) => g >= t.grades[0] && g <= t.grades[1]));
  if (subs.length < 4) warn.push(`class ${g}: only ${subs.length} subjects`);
  for (const s of subs) if (counts[`${s.id}@${g}`] < 3) warn.push(`${s.id} @ class ${g}: only ${counts[`${s.id}@${g}`]} topics`);
}

// Service worker must list every app file.
const root = new URL('..', import.meta.url).pathname;
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of [...walk(join(root, 'js')), ...walk(join(root, 'css')), ...walk(join(root, 'icons')), ...walk(join(root, 'fonts')).filter((f) => f.endsWith('.woff2'))]) {
  const rel = './' + relative(root, f);
  if (!sw.includes(`'${rel}'`)) err('sw.js', `not cached for offline: ${rel}`);
}

const nTopics = SUBJECTS.reduce((a, s) => a + s.topics.length, 0);
console.log(`Subjects: ${SUBJECTS.length}, topics: ${nTopics}, hand-written questions: ${staticCount}, questions made from pairs/groups/words: ${derivedCount}, generated questions checked: ${genCount}`);
if (warn.length) console.log(`\nWarnings (${warn.length}):\n  ` + warn.join('\n  '));
if (errors.length) { console.log(`\nERRORS (${errors.length}):\n  ` + errors.join('\n  ')); process.exit(1); }
console.log('\nAll content checks passed ✔');
