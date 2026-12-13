// Pieces shared by the question-based games.
import { h } from '../util.js';
import { sfx } from '../audio.js';
import { markAnswer } from '../store.js';

export const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function secondsFor(grade, extra = 0) {
  const base = grade <= 3 ? 30 : grade <= 6 ? 25 : grade <= 9 ? 28 : 38;
  return base + extra;
}

export function questionBox(q) {
  return h('div.question', q.big ? h('span.big', q.prompt) : q.prompt);
}

/**
 * Render clickable answer buttons. onPick(index, button) is called once.
 */
export function optionButtons(q, onPick) {
  // One answer per row when an answer is long, or has a long word that would not fit half a phone screen.
  const long = q.options.some((o) => o.length > 28 || String(o).split(/\s+/).some((w) => w.length > 11));
  const wrap = h(`div.options${long ? '.single' : ''}`);
  let done = false;
  const btns = q.options.map((o, i) => h('button.opt', {
    onclick: () => { if (done) return; done = true; btns.forEach((b) => (b.disabled = true)); onPick(i, btns[i]); },
  }, h('span.key', LETTERS[i]), h('span', o)));
  wrap.append(...btns);
  wrap.reveal = (picked) => {
    done = true;
    btns.forEach((b) => (b.disabled = true));
    btns[q.answer].classList.add('right');
    if (picked != null && picked !== q.answer) btns[picked].classList.add('wrong');
  };
  // keyboard: 1-4 or A-D
  wrap.keyHandler = (e) => {
    const k = e.key.toUpperCase();
    let i = '1234'.indexOf(k);
    if (i < 0) i = LETTERS.indexOf(k);
    if (i >= 0 && i < btns.length) btns[i].click();
  };
  return wrap;
}

export function explainBox(q, wasRight) {
  const correct = q.options[q.answer];
  return h('div.explain',
    wasRight ? h('b', '✅ Correct! ') : [h('b', '❌ The answer is: '), h('b', correct), '. '],
    q.explain || '');
}

/** Tracks scores per topic for the parent report. */
export class Tally {
  constructor(subjectId, profile) { this.subjectId = subjectId; this.p = profile; this.correct = 0; this.total = 0; this.perTopic = {}; }
  add(q, right) {
    this.total++; if (right) this.correct++;
    const t = (this.perTopic[q.topic] ||= { correct: 0, total: 0, title: q.topicTitle });
    t.total++; if (right) t.correct++;
    if (q.key) markAnswer(this.p, q.key, right);
    right ? sfx.correct() : sfx.wrong();
  }
}

export function timerBar() {
  const bar = h('div.timer', h('i', { style: { width: '100%' } }));
  let raf = 0; let start = 0; let dur = 0; let cb = null; let paused = false; let lastTick = 0;
  const step = (t) => {
    if (paused) return;
    const left = Math.max(0, 1 - (t - start) / dur);
    bar.firstChild.style.width = left * 100 + '%';
    bar.classList.toggle('low', left < 0.25);
    const secLeft = Math.ceil(left * dur / 1000);
    if (left < 0.25 && secLeft !== lastTick) { lastTick = secLeft; sfx.tick(); }
    if (left <= 0) { const f = cb; cb = null; f && f(); return; }
    raf = requestAnimationFrame(step);
  };
  bar.run = (ms, onEnd) => { cancelAnimationFrame(raf); paused = false; start = performance.now(); dur = ms; cb = onEnd; lastTick = 0; raf = requestAnimationFrame(step); };
  bar.stop = () => { paused = true; cancelAnimationFrame(raf); cb = null; return performance.now() - start; };
  bar.fraction = () => Math.max(0, 1 - (performance.now() - start) / dur);
  return bar;
}

export function hearts(n, max) {
  return '❤️'.repeat(Math.max(0, n)) + '🤍'.repeat(Math.max(0, max - n));
}
