// Helpers for writing question generators.
import { rnd, pick, shuffle, gcd } from '../util.js';

export { rnd, pick, shuffle, gcd };

// Use a real minus sign so negative numbers read clearly.
export const fmt = (n) => (n < 0 ? '−' + Math.abs(n).toLocaleString('en-NG') : n.toLocaleString('en-NG'));
export const plain = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
export const sup = (n) => String(n).split('').map((c) => ({ '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }[c] || c)).join('');
export const sub = (n) => String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'['0123456789'.indexOf(c)] || c).join('');

/** Three different wrong numbers close to the answer (never equal to it, never below min). */
export function near(a, { spread = 0, min = -Infinity, extra = [], count = 3, step = 1 } = {}) {
  const s = spread || Math.max(2, Math.round(Math.abs(a) * 0.15));
  const out = [];
  const add = (v) => { if (v !== a && v >= min && Number.isFinite(v) && !out.includes(v)) out.push(v); };
  shuffle(extra).forEach(add);
  let guard = 0;
  while (out.length < count && guard++ < 300) add(a + rnd(1, s) * step * (Math.random() < 0.5 ? -1 : 1));
  for (let k = 1; out.length < count; k++) add(a + k * step);
  return out.slice(0, count);
}

/** Fractions in lowest terms, e.g. frac(6, 8) -> '3/4'; whole numbers print without a denominator. */
export function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  n /= g; d /= g;
  if (d === 1) return plain(n);
  return `${plain(n)}/${d}`;
}

/** Wrong fractions whose values all differ from n/d and from each other. */
export function nearFracs(n, d, count = 3, max = 1) {
  const val = n / d;
  const seen = new Set([val.toFixed(9)]);
  const out = [];
  const tries = shuffle([[n + 1, d], [n, d + 1], [d, n], [n - 1, d], [n * 2, d], [n, d * 2], [n + 2, d], [d - n, d], [n + 1, d + 1], [n, d + 2], [n + 1, d + 2], [Math.max(0, n - 1), d + 1]]);
  for (const [a, b] of tries) {
    if (out.length >= count) break;
    if (b <= 0 || a < 0 || a / b > max) continue;
    const k = (a / b).toFixed(9);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(frac(a, b));
  }
  return out;
}

export function toRoman(num) {
  const map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of map) while (num >= v) { out += s; num -= v; }
  return out;
}

/** Format a linear expression like 3x - 4 or -x + 2. */
export function term(coef, v, first = false) {
  if (coef === 0) return '';
  const abs = Math.abs(coef);
  const body = (abs === 1 && v ? '' : abs) + v;
  if (first) return (coef < 0 ? '−' : '') + body;
  return (coef < 0 ? ' − ' : ' + ') + body;
}
export function poly(terms) {
  // terms: [[coef, var], ...]
  let s = '';
  for (const [c, v] of terms) { if (c === 0) continue; s += term(c, v, s === ''); }
  return s || '0';
}

/** Exactly three distinct wrong numbers: the candidates first (likely mistakes), topped up with nearby numbers. */
export function pad(a, cands, { min = -Infinity, step = 1 } = {}) {
  const out = [];
  for (const c of cands) if (Number.isFinite(c) && c !== a && c >= min && !out.includes(c)) out.push(c);
  if (out.length >= 3) return out.slice(0, 3);
  return out.concat(near(a, { min, step, extra: [] }).filter((x) => !out.includes(x))).slice(0, 3);
}
