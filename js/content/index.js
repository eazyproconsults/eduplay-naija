// The list of subjects. Each subject file holds its topics for the classes it covers.
import math from './math.js';
import english from './english.js';
import basicsci from './basicscience.js';
import social from './social.js';
import history from './history.js';
import digital from './digital.js';
import intsci from './intscience.js';
import basictech from './basictech.js';
import business from './business.js';
import agric from './agric.js';
import biology from './biology.js';
import chemistry from './chemistry.js';
import physics from './physics.js';
import economics from './economics.js';
import civic from './civic.js';
import HARD from './hard/index.js';
import { derive } from './derive.js';

export const SUBJECTS = [math, english, basicsci, social, history, digital, intsci, basictech, business, agric, biology, chemistry, physics, economics, civic];

// Harder questions live in ./hard/, one file per subject, keyed by topic id.
for (const s of SUBJECTS) {
  const bank = HARD[s.id] || {};
  for (const t of s.topics) if (bank[t.id]) t.hard = bank[t.id];
  for (const id of Object.keys(bank)) if (!s.topics.some((t) => t.id === id)) throw new Error(`hard questions for unknown topic ${s.id}/${id}`);
  // Extra questions made from each topic's matching pairs, sorting groups and words (see derive.js).
  for (const t of s.topics) { const more = derive(s.id, t); if (more.length) t.more = more; }
}

export const subjectById = (id) => SUBJECTS.find((s) => s.id === id);
