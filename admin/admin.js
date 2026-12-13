// Usage dashboard. Reads /api/stats with the admin password and draws tiles, a daily chart and tables.
import { SUBJECTS } from '../js/content/index.js';

const TOKEN_KEY = 'eduplay-naija.admin';
const CLASS = ['', 'Basic 1', 'Basic 2', 'Basic 3', 'Basic 4', 'Basic 5', 'Basic 6', 'JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2', 'SSS 3'];
const GAME = { battle: 'Quiz Battle', balloon: 'Balloon Pop', lightning: 'Lightning Round', memory: 'Memory Match', sort: 'Sort It!', words: 'Word Builder', exam: 'Exam Practice', boss: 'Boss Battle', daily: 'Daily Challenge' };
const subj = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
const subjName = (id) => subj[id]?.name || id;
const topicName = (sid, tid) => subj[sid]?.topics.find((t) => t.id === tid)?.title || tid;

const $ = (s) => document.querySelector(s);
const main = $('#main');
const tip = $('#tip');
const nf = new Intl.NumberFormat('en-NG');
const num = (v) => nf.format(Number(v) || 0);
const pct = (c, t) => (Number(t) > 0 ? Math.round((100 * Number(c)) / Number(t)) : null);
let days = Number(sessionStorage.getItem('eduplay-naija.days')) || 30;

// Build elements with text only (never HTML from data).
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k instanceof Node ? k : String(k));
  return n;
}
const svgEl = (tag, attrs = {}) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

function showTip(e, title, value) {
  tip.replaceChildren(el('b', {}, value), title);
  tip.hidden = false;
  const r = e.target.getBoundingClientRect ? e.target.getBoundingClientRect() : { left: e.clientX, top: e.clientY, width: 0 };
  const x = e.clientX ?? r.left + r.width / 2; const y = e.clientY ?? r.top;
  tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 8, Math.max(8, x - tip.offsetWidth / 2)) + 'px';
  tip.style.top = Math.max(8, y - tip.offsetHeight - 14) + 'px';
}
const hideTip = () => { tip.hidden = true; };

// ---------- sign-in ----------
const token = () => localStorage.getItem(TOKEN_KEY);
$('#login').addEventListener('submit', (e) => {
  e.preventDefault();
  localStorage.setItem(TOKEN_KEY, $('#token').value.trim());
  load();
});
$('#logout').addEventListener('click', () => { localStorage.removeItem(TOKEN_KEY); location.reload(); });
document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
  days = Number(b.dataset.days); sessionStorage.setItem('eduplay-naija.days', days); load();
}));

async function load() {
  if (!token()) return;
  document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.days) === days)));
  let res; let body;
  try {
    res = await fetch(`/api/stats?days=${days}`, { headers: { Authorization: `Bearer ${token()}` }, cache: 'no-store' });
    body = await res.json().catch(() => ({}));
  } catch { body = { error: 'Could not reach the server. Check your connection.' }; }
  if (!res || !res.ok) {
    if (res?.status === 401) localStorage.removeItem(TOKEN_KEY);
    const msg = body.error || `Error ${res?.status}`;
    if ($('#loginErr')) { $('#loginErr').textContent = msg; $('#controls').hidden = true; } else {
      main.replaceChildren(el('div', { class: 'card' }, el('p', { class: 'err' }, msg),
        el('button', { type: 'submit', onclick: () => location.reload() }, 'Try again')));
    }
    return;
  }
  $('#controls').hidden = false;
  render(body);
}

// ---------- drawing ----------
function tile(k, v, s) { return el('div', { class: 'tile' }, el('div', { class: 'k' }, k), el('div', { class: 'v' }, v), s ? el('div', { class: 's' }, s) : null); }
function meter(value, max, label) {
  const w = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return el('div', { class: 'meter' }, el('span', {}, label), el('i', { style: `width:${w}%` }));
}
function section(title, sub, ...body) { return el('section', { class: 'card' }, el('h2', { class: 'sec' }, title), sub ? el('p', { class: 'sub' }, sub) : null, ...body); }
function table(head, rows, numeric = []) {
  if (!rows.length) return el('p', { class: 'empty' }, 'No data yet for this period.');
  return el('div', { style: 'overflow-x:auto' }, el('table', {},
    el('thead', {}, el('tr', {}, head.map((h, i) => el('th', numeric.includes(i) ? { class: 'n' } : {}, h)))),
    el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c, i) => el('td', numeric.includes(i) ? { class: 'n' } : {}, c)))))));
}

function dailyChart(daily) {
  // Fill missing days with zero so the time axis is honest.
  const byDay = Object.fromEntries(daily.map((d) => [d.day, d]));
  const list = [];
  const end = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end); d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    list.push({ day: key, devices: Number(byDay[key]?.devices || 0), games: Number(byDay[key]?.games || 0) });
  }
  // Drawn at the real width of the card so text is never stretched.
  const W = Math.max(300, Math.round(main.clientWidth - 76)); const H = 220; const L = 40; const B = 24; const T = 10; const R = 8;
  const max = Math.max(1, ...list.map((d) => d.devices));
  const step = Math.pow(10, Math.floor(Math.log10(max))); const top = Math.ceil(max / step) * step;
  const svg = svgEl('svg', { class: 'chart', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': 'Active devices per day' });
  for (const f of [0, 0.5, 1]) {
    const y = T + (H - T - B) * (1 - f);
    svg.append(svgEl('line', { class: 'grid', x1: L, x2: W - R, y1: y, y2: y }));
    const t = svgEl('text', { class: 'axis', x: L - 6, y: y + 4, 'text-anchor': 'end' }); t.textContent = num(Math.round(top * f)); svg.append(t);
  }
  const bw = (W - L - R) / list.length; const gap = Math.min(2, bw * 0.2);
  list.forEach((d, i) => {
    const h = ((H - T - B) * d.devices) / top; const x = L + i * bw;
    const g = svgEl('g');
    const hit = svgEl('rect', { class: 'hit', x, y: T, width: bw, height: H - T - B, tabindex: 0 });
    const label = new Date(d.day + 'T12:00:00').toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });
    const text = `${label} · ${num(d.games)} games`;
    const value = `${num(d.devices)} active device${d.devices === 1 ? '' : 's'}`;
    hit.addEventListener('pointermove', (e) => showTip(e, text, value));
    hit.addEventListener('focus', (e) => { g.classList.add('on'); const r = hit.getBoundingClientRect(); showTip({ clientX: r.left + r.width / 2, clientY: r.top + r.height - h, target: hit }, text, value); });
    hit.addEventListener('pointerleave', hideTip); hit.addEventListener('blur', () => { g.classList.remove('on'); hideTip(); });
    g.append(hit);
    if (d.devices > 0) {
      const r = Math.min(4, (bw - gap) / 2, h);
      const y0 = H - B; const x0 = x + gap / 2; const w = bw - gap;
      g.append(svgEl('path', { class: 'barm', d: `M${x0},${y0} V${y0 - h + r} Q${x0},${y0 - h} ${x0 + r},${y0 - h} H${x0 + w - r} Q${x0 + w},${y0 - h} ${x0 + w},${y0 - h + r} V${y0} Z` }));
    }
    svg.append(g);
  });
  // A few date labels along the bottom.
  const every = Math.ceil(list.length / Math.max(2, Math.floor(W / 90)));
  list.forEach((d, i) => {
    const lastI = list.length - 1;
    if (i !== lastI && (i % every || lastI - i < every * 0.75)) return; // keep labels apart
    const end = i === lastI; const start = i === 0;
    const t = svgEl('text', { class: 'axis', x: end ? W - R : start ? L : L + i * bw + bw / 2, y: H - 6, 'text-anchor': end ? 'end' : start ? 'start' : 'middle' });
    t.textContent = new Date(d.day + 'T12:00:00').toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
    svg.append(t);
  });
  svg.append(svgEl('line', { class: 'grid', x1: L, x2: W - R, y1: H - B, y2: H - B, style: 'stroke:#9aa3b2' }));
  const tbl = table(['Day', 'Active devices', 'Games'], list.slice().reverse().map((d) => [d.day, num(d.devices), num(d.games)]), [1, 2]);
  return [svg, el('details', {}, el('summary', {}, 'Show as a table'), tbl)];
}

let last = null;
let resizeTimer;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => last && render(last), 200); });

function render(d) {
  last = d;
  const t = d.totals; const a = d.active;
  const acc = pct(t.correct, t.questions);
  const range = days === 365 ? 'the last year' : `the last ${days} days`;
  const maxBy = (rows, f) => Math.max(0, ...rows.map(f));

  const subjMax = maxBy(d.bySubject, (r) => Number(r.games));
  const gradeMax = maxBy(d.byGrade, (r) => Number(r.games));
  const gameMax = maxBy(d.byGame, (r) => Number(r.games));

  main.replaceChildren(
    el('div', { class: 'tiles' },
      tile('Active today', num(a.today), `${num(a.week)} this week · ${num(a.month)} this month`),
      tile('Devices', num(t.devices), `${num(t.devices_all_time)} all time`),
      tile('Players', num(t.players), `${num(t.new_players)} new · ${num(t.players_all_time)} all time`),
      tile('Games played', num(t.games), `${num(t.questions)} questions answered`),
      tile('Accuracy', acc == null ? '–' : acc + '%', 'right answers, all games'),
      tile('Learning time', `${num(Math.round(t.minutes / 60))} h`, `${num(t.minutes)} minutes in games`),
    ),
    section('Active devices per day', `Phones or computers that opened the app, by day (Lagos time), over ${range}. Events made offline arrive when the phone reconnects, so recent days can still grow.`, ...dailyChart(d.daily)),
    el('div', { class: 'grid2' },
      section('Subjects', 'Games played per subject, with accuracy.', table(['Subject', 'Games', 'Players', 'Accuracy'],
        d.bySubject.map((r) => [subjName(r.subject), meter(Number(r.games), subjMax, num(r.games)), num(r.players), pct(r.correct, r.total) + '%']), [2, 3])),
      section('Classes', 'Which classes play the most.', table(['Class', 'Games', 'Players', 'Accuracy'],
        d.byGrade.map((r) => [CLASS[r.grade] || r.grade, meter(Number(r.games), gradeMax, num(r.games)), num(r.players), pct(r.correct, r.total) + '%']), [2, 3])),
      section('Games', 'Favourite game types.', table(['Game', 'Played', 'Accuracy', 'Avg. length'],
        d.byGame.map((r) => [GAME[r.game] || r.game, meter(Number(r.games), gameMax, num(r.games)), pct(r.correct, r.total) + '%', `${num(r.avg_seconds)} s`]), [2, 3])),
      section('Exam practice', 'Practice papers finished. Pass = 50% or more.', table(['Paper', 'Papers', 'Players', 'Avg. score', 'Passed'],
        d.exams.map((r) => [r.paper, num(r.papers), num(r.players), r.avg_pct + '%', r.pass_pct + '%']), [1, 2, 3, 4])),
    ),
    section('Topics children find hardest', 'Lowest accuracy, among topics with at least 20 answers. Good places to improve lessons.', table(['Topic', 'Subject', 'Class', 'Answers', 'Accuracy'],
      d.weak.map((r) => [topicName(r.subject, r.topic), subjName(r.subject), CLASS[r.grade] || '', num(r.total), pct(r.correct, r.total) + '%']), [3, 4])),
    el('p', { class: 'note' }, `Installed as an app: ${num(d.installs.installed)} of ${num(d.installs.opened)} devices that opened it in ${range}. `,
      'All numbers are anonymous: each device and player is a random ID; no names or answers are collected. Updated ', new Date(d.generated_at).toLocaleString('en-NG'), '.'),
  );
}

load();
