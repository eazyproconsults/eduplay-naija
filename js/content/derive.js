// More quiz questions, made from content the topics already have:
//   pairs  [term, meaning]   -> "What is the capital of Lagos State?" and the reverse question
//   groups {name: [items]}   -> "Which of these is a mammal?" and "Bat belongs to which group?"
//   words  [WORD, hint]      -> "Which word means: a naming word?"
// The wrong answers always come from the same topic, so they are the same kind of thing as the right one.
// Each pair topic has its own wording below; topics not listed use a plain "Which matches …?" wording.
//
// Template placeholders: {a} {b} as written, {al} {bl} with a small first letter, {an_a} adds "a"/"an".
// pick: [from, to] uses only those pairs (for topics that mix different kinds of pairs).
// clash: answers that must never appear together, because both could be argued right.
// skip: true leaves the topic out (its pairs would give more than one right answer).

const P = {
  'math/count': { f: 'How do you write {a} in words?', r: 'Which number is “{b}”?' },
  'math/place': { f: 'A 1 in the {al} place is worth…', r: 'In which place is a 1 worth {b}?' },
  'math/time': { f: '{a} = ?', r: '{b} = ?', clash: [['12 months', '366 days'], ['1 year', 'Leap year']] },
  'math/shapes': { f: 'Which describes a {al}?', r: 'Which shape has this: “{b}”?', clash: [['Circle', 'Sphere'], ['No corners', 'Shaped like a ball']] },
  'math/fractions': { skip: true },
  'math/roman': { f: 'What is the Roman numeral {a} in numbers?', r: 'Which Roman numeral means {b}?' },
  'math/measure': { f: '{a} = ?', r: '{b} = ?' },
  'math/percent': { skip: true },
  'math/stats': { f: 'In statistics, what is the {al}?', r: 'Which term means: {bl}?' },
  'math/sets': { f: 'In sets, what does {a} mean?', r: 'Which symbol means “{bl}”?' },
  'english/plurals': { f: 'What is the plural of “{a}”?', r: '“{b}” is the plural of which word?' },
  'english/opposites': { f: 'What is the opposite of “{a}”?', r: 'What is the opposite of “{b}”?', clash: [['small', 'short'], ['big', 'tall'], ['light', 'small']] },
  'english/verbs': { f: 'What is the past tense of “{a}”?', r: '“{b}” is the past tense of which verb?' },
  'english/pronouns': { f: 'Complete: “Give it to ___.” Which word replaces “{a}” here?', r: '“{b}” is the object form of which pronoun?' },
  'english/punctuation': { f: 'What is the mark “{a}” called?', r: 'Which punctuation mark is the {bl}?' },
  'english/synonyms': { f: 'Which word means the same as “{a}”?', r: 'Which word means the same as “{b}”?', clash: [['big', 'little'], ['large', 'small']] },
  'english/partsofspeech': { f: 'What does {an_a} do?', r: 'Which part of speech {bl}?' },
  'english/figures': { f: 'Which best describes {al}?', r: 'Which figure of speech is this: {bl}?' },
  'english/idioms': { f: 'What does the idiom “{a}” mean?', r: 'Which idiom means “{bl}”?' },
  'english/lexis': { f: 'Which word is nearest in meaning to “{a}”?', r: 'Which word is nearest in meaning to “{b}”?' },
  'english/literature': { f: 'Who wrote “{a}”?', r: 'Which of these was written by {b}?', pick: [0, 6] },
  'basicsci/senses': { f: 'Which sense do we use our {al} for?', r: 'Which part of the body do we use for {bl}?', pick: [0, 5] },
  'basicsci/animals': { f: 'What is a baby {al} called?', r: 'A {bl} is the baby of which animal?' },
  'basicsci/plants': { f: 'What is the job of the {al} in a plant?', r: 'Which part of a plant does this: “{b}”?', pick: [0, 5] },
  'basicsci/weather': { f: 'What does {an_a} measure?', r: 'Which instrument measures {bl}?' },
  'basicsci/matter': { f: 'What happens during {al}?', r: 'What is the change from {bl} called?', pick: [0, 4] },
  'basicsci/space': { f: 'Which describes {a}?', r: 'Which one is this: “{b}”?' },
  'basicsci/machines': { f: 'Which simple machine is {an_a}?', r: 'Which of these is an example of a {bl}?' },
  'social/family': { f: 'Who is your {al}?', r: 'What do you call the {bl}?' },
  'social/symbols': { f: 'On Nigeria’s coat of arms or flag, what does “{a}” stand for?', r: 'Which national symbol stands for “{b}”?' },
  'social/states': { f: 'What is the capital of {a} State?', r: '{b} is the capital of which state?' },
  'social/culture': { f: 'In which state is the {a} held?', r: 'Which festival is held in {b} State?' },
  'social/government': { f: 'What does the {al} do?', r: 'Which arm of government {bl}?', pick: [0, 3] },
  'social/values': { f: 'What does {a} do?', r: 'Which agency {bl}?', clash: [['EFCC', 'ICPC'], ['Fights financial crimes', 'Fights corruption in public offices'], ['NDLEA', 'NAFDAC'], ['Fights illegal drugs', 'Regulates food and drugs']] },
  'social/road': { f: 'What does the {al} on a traffic light mean?', r: 'Which traffic light means “{b}”?', pick: [0, 3] },
  'history/independence': { f: 'Which event goes with “{a}” in Nigeria’s history?', r: 'Which date goes with “{b}”?' },
  'history/kingdoms': { f: 'The title or name “{a}” is linked with…', r: 'Who is linked with {b}?' },
  'history/ancient': { f: '{a} is famous for…', r: 'Which is famous for this: “{b}”?' },
  'history/colonial': { f: '{a} is best known as or for…', r: 'Who is linked with “{b}”?' },
  'history/postindep': { f: 'What happened in Nigeria in {a}?', r: 'In which year: “{b}”?' },
  'digital/software': { f: 'What is {an_a} used for?', r: 'Which software is best for this job: “{b}”?' },
  'digital/shortcuts': { f: 'What does {a} do?', r: 'Which keyboard shortcut does “{b}”?' },
  'digital/data': { f: '{a} is equal to…', r: '{b} is equal to…', pick: [0, 5] },
  'digital/coding': { f: 'In a flowchart, what does the {al} shape mean?', r: 'Which flowchart shape is used for “{b}”?', pick: [0, 4] },
  'digital/history': { f: 'What technology did {al} computers use?', r: 'Which computer generation used {bl}?', pick: [0, 5] },
  'intsci/living': { f: 'As a sign of life, what is {al}?', r: 'Which sign of life is this: {bl}?' },
  'intsci/matter': { f: 'Which element has the symbol {a}?', r: 'What is the chemical symbol for {bl}?' },
  'intsci/body': { f: 'What does the {al} do?', r: 'Which part of the body does this: “{b}”?' },
  'intsci/diseases': { f: 'Which disease is spread by the {a}?', r: 'Which insect spreads {bl}?', clash: [['Anopheles mosquito', 'Culex mosquito'], ['Aedes mosquito', 'Culex mosquito'], ['Anopheles mosquito', 'Aedes mosquito']] },
  'intsci/forces': { f: 'What is the SI unit of {al}?', r: '{b} is the SI unit of…' },
  'basictech/tools': { f: 'What is {an_a} used for?', r: 'Which tool {bl}?', clash: [['Jack plane', 'File'], ['Smooths wood', 'Smooths metal'], ['Hacksaw', 'Tenon saw']] },
  'basictech/materials': { f: 'Which metals make up {al}?', r: 'Which alloy is made of {bl}?', pick: [0, 3] },
  'basictech/drawing': { f: 'What is {an_a} used for in technical drawing?', r: 'Which drawing instrument is used for {bl}?', pick: [0, 4] },
  'business/office': { f: 'What does {an_a} do?', r: 'Which office equipment {bl}?' },
  'business/commerce': { f: 'The aid to trade called {al} deals with…', r: 'Which aid to trade deals with {bl}?' },
  'business/money': { f: 'As a function of money, what does “{al}” mean?', r: 'Which function of money is this: {bl}?', pick: [0, 4] },
  'agric/intro': { f: 'Why do farmers practise {al}?', r: 'Which farm practice {bl}?' },
  'agric/tools': { f: 'What is {an_a} mainly used for?', r: 'Which farm tool is used for {bl}?' },
  'agric/crops': { f: 'What does {an_a} do?', r: 'Which chemical {bl}?' },
  'agric/animals': { f: 'What is a young {al} called?', r: 'A {bl} is the young of which animal?' },
  'biology/classification': { f: 'Which organism belongs to the kingdom {a}?', r: 'To which kingdom does the {bl} belong?', pick: [0, 5] },
  'biology/cell': { f: 'What is the main job of the {al}?', r: 'Which part of the cell is responsible for {bl}?' },
  'biology/nutrition': { f: 'Lack of {a} causes…', r: 'Lack of which nutrient causes {bl}?' },
  'biology/ecology': { f: 'Which describes {al}?', r: 'Which type of relationship is this: {bl}?', pick: [0, 3] },
  'biology/reproduction': { f: 'In a flower, what does the {al} do?', r: 'Which part of a flower {bl}?' },
  'chemistry/periodic': { f: 'Which element has the symbol {a}?', r: 'What is the chemical symbol for {bl}?' },
  'chemistry/organic': { f: 'What is the formula of {al}?', r: 'Which compound has the formula {b}?' },
  'physics/units': { f: 'What is the SI unit of {al}?', r: 'The {b} is the unit of…' },
  'economics/basics': { f: 'What is the reward for {al}?', r: '{b} is the reward for which factor of production?' },
  'civic/citizenship': { f: 'What does {a} do?', r: 'Which agency is in charge of this: {bl}?', clash: [['NAFDAC', 'NDLEA'], ['Food and drug control', 'Drug law enforcement']] },
  'civic/rights': { f: 'What does the {al} do?', r: 'Which arm of government {bl}?', pick: [0, 3] },
  'civic/vices': { f: 'Which problem does {a} fight?', r: 'Which agency fights {bl}?', clash: [['EFCC', 'ICPC'], ['Financial crimes', 'Public sector corruption'], ['NDLEA', 'NAFDAC'], ['Illegal drugs', 'Fake food and drugs']] },
};

// Wording for sorting groups. g = group name, x = item.
const G = {
  'math/evenodd': { f: 'Which of these numbers is {gl}?', r: 'The number {x} is…' },
  'math/numtypes': { f: 'Which of these is a {gs}?', r: 'The number {x} belongs to…' },
  'social/states': { f: 'Which of these states is in the {g} zone?', r: 'In which geo-political zone is {x} State?' },
  'english/alphabet': { f: 'Which of these letters is a {gs}?', r: 'The letter “{x}” is one of the…' },
};
const GDEF = { f: 'Which of these belongs to the group “{g}”?', r: 'Which group does “{x}” belong to?' };

const lc = (s) => (/^[A-Z][a-z]/.test(s) && !/^[A-Z][a-z]+ [A-Z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const an = (s) => `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${lc(s)}`;
const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const shuffleCopy = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** Three wrong answers from `others` that do not clash with `right`. null if there are not enough. */
function wrongs(right, others, clash = []) {
  const bad = new Set([right]);
  for (const c of clash) if (c.includes(right)) c.forEach((x) => bad.add(x));
  const ok = [...new Set(others)].filter((x) => !bad.has(x));
  return ok.length >= 3 ? shuffleCopy(ok).slice(0, 3) : null;
}

function fromPairs(key, pairs) {
  const spec = P[key] || { f: 'Which matches “{a}”?', r: 'Which matches “{b}”?' };
  if (spec.skip) return [];
  const list = spec.pick ? pairs.slice(spec.pick[0], spec.pick[1]) : pairs;
  const out = [];
  const count = (side, v) => list.filter((p) => p[side] === v).length;
  for (const [a, b] of list) {
    const v = { a, b, al: lc(a), bl: lc(b), an_a: an(a) };
    const why = `${a} — ${b}.`;
    // A meaning shared by two terms would give two right answers, so it is only asked one way.
    if (count(1, b) === 1) {
      const w = wrongs(b, list.map((p) => p[1]), spec.clash);
      if (w) out.push([fill(spec.f, v), [b, ...w], why]);
    }
    if (count(0, a) === 1 && count(1, b) === 1) {
      const w = wrongs(a, list.map((p) => p[0]), spec.clash);
      if (w) out.push([fill(spec.r, v), [a, ...w], why]);
    }
  }
  return out;
}

function fromGroups(key, groups) {
  const spec = G[key] || GDEF;
  const names = Object.keys(groups);
  const out = [];
  for (const g of names) {
    const v0 = { g, gl: lc(g), gs: lc(g).replace(/s( numbers)?$/, (m, n) => (n ? ' number' : '')) };
    const others = names.filter((n) => n !== g).flatMap((n) => groups[n]).filter((x) => !groups[g].includes(x));
    for (const x of groups[g]) {
      const why = `${x} belongs to “${g}”.`;
      // "Which of these belongs to g?" — one item from g, three from the other groups.
      if (others.length >= 3) out.push([fill(spec.f, { ...v0, x }), [x, ...shuffleCopy(others).slice(0, 3)], why]);
      // "x belongs to which group?" — the group names are the answers (2 to 4 of them).
      const otherNames = shuffleCopy(names.filter((n) => n !== g && !groups[n].includes(x))).slice(0, 3);
      if (otherNames.length >= 1) out.push([fill(spec.r, { ...v0, x }), [g, ...otherNames], why]);
    }
  }
  return out;
}

// Words that stay in capitals; every other word is shown as “Word”.
const ACRONYMS = new Set(['OPEC', 'ECOWAS']);
const word = (w) => (ACRONYMS.has(w) ? w : w[0] + w.slice(1).toLowerCase());
// Word lists left out (maths words are too close to each other: total / altogether, minus / less)
// and words that must not be offered together because both could fit the clue.
const NO_WORDS = new Set(['math']);
const WCLASH = { 'civic/vices': [['INTEGRITY', 'HONESTY']], 'digital/coding': [['CODE', 'ALGORITHM'], ['CODE', 'LOOP'], ['LOOP', 'ALGORITHM']] };

function fromWords(key, words) {
  if (words.length < 4 || NO_WORDS.has(key.split('/')[0])) return [];
  const out = [];
  for (const [w, hint] of words) {
    const prompt = hint.includes('___') ? `Fill the gap: ${hint}` : `Which word fits this clue: ${hint}?`;
    const w3 = wrongs(w, words.map((x) => x[0]), WCLASH[key]);
    if (!w3) continue;
    out.push([prompt, [word(w), ...w3.map(word)], `${word(w)}: ${hint.replace('___', word(w).toLowerCase())}.`]);
  }
  return out;
}

/** All the extra questions for one topic, in the same [prompt, [right, wrong…], why] form as `q`. */
export function derive(subjectId, t) {
  const key = `${subjectId}/${t.id}`;
  const out = [];
  if (t.pairs && t.pairs.length >= 4) out.push(...fromPairs(key, t.pairs));
  if (t.groups && Object.keys(t.groups).length >= 2) out.push(...fromGroups(key, t.groups));
  if (t.words) out.push(...fromWords(key, t.words));
  // Never repeat a question the topic already has, and keep each wording once: the same prompt
  // twice (e.g. one "Which of these belongs to Mammals?" per mammal) would look like a repeat.
  const seen = new Set([...(t.q || []), ...(t.hard || [])].map((x) => x[0]));
  return out.filter((x) => {
    if (seen.has(x[0])) return false;
    seen.add(x[0]); return new Set(x[1].map(String)).size === x[1].length;
  });
}

export const DERIVE_KEYS = { P, G };
