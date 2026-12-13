// Exam Practice: a timed objective paper with A-D options, a question map and a full review at the end.
import { h, fmtTime, confirmBox } from '../util.js';
import { sfx } from '../audio.js';
import { markAnswer } from '../store.js';
import { LETTERS } from './common.js';

export function examInfo(grade) {
  if (grade === 6) return { label: 'Common Entrance practice', n: 30, mins: 30 };
  if (grade === 9) return { label: 'BECE practice', n: 30, mins: 30 };
  if (grade >= 10) return { label: 'SSCE (WAEC/NECO) practice', n: 40, mins: 45 };
  if (grade <= 3) return { label: 'Class test', n: 15, mins: 20 };
  return { label: 'Term exam practice', n: 25, mins: 30 };
}

// WAEC SSCE grading scale.
export function waecGrade(pct) {
  if (pct >= 75) return ['A1', 'Excellent'];
  if (pct >= 70) return ['B2', 'Very good'];
  if (pct >= 65) return ['B3', 'Good'];
  if (pct >= 60) return ['C4', 'Credit'];
  if (pct >= 55) return ['C5', 'Credit'];
  if (pct >= 50) return ['C6', 'Credit'];
  if (pct >= 45) return ['D7', 'Pass'];
  if (pct >= 40) return ['E8', 'Pass'];
  return ['F9', 'Fail'];
}

export default {
  id: 'exam', name: 'Exam Practice', icon: '📝', color: '#334155',
  desc: 'A timed paper with A–D options. See every answer explained at the end.',
  kind: 'exam',

  start(root, ctx) {
    const info = examInfo(ctx.grade);
    const qs = ctx.questions(info.n, { keepOptions: true }); // real papers always have 4 options
    const picks = new Array(qs.length).fill(null);
    const flags = new Array(qs.length).fill(false);
    const t0 = performance.now();
    const endAt = Date.now() + info.mins * 60000;
    let cur = 0; let done = false;

    const clock = h('span.chip.dark');
    const head = h('div.exam-head', h('div', h('b', `${ctx.subject.name} · ${info.label}`), h('div.muted', `${qs.length} questions · ${info.mins} minutes`)), clock);
    const body = h('div', { style: { marginTop: '12px' } });
    const nav = h('div.exam-nav');
    root.append(h('div.game-wrap', h('div.card', head), body, h('div.card', { style: { marginTop: '14px' } }, h('b', 'Question map'), nav,
      h('div.row', { style: { marginTop: '14px', justifyContent: 'flex-end' } }, h('button.btn.gold', { onclick: () => submit(false) }, 'Submit paper')))));

    const tick = setInterval(() => {
      const left = endAt - Date.now();
      clock.textContent = '⏱ ' + fmtTime(Math.max(0, left));
      if (left <= 0) submit(true);
    }, 500);
    const onKey = (e) => {
      if (done) return;
      const i = 'ABCD'.indexOf(e.key.toUpperCase());
      if (i >= 0 && i < qs[cur].options.length) choose(i);
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    };
    document.addEventListener('keydown', onKey);
    ctx.onCleanup(() => { clearInterval(tick); document.removeEventListener('keydown', onKey); });

    const go = (k) => { if (k >= 0 && k < qs.length) { cur = k; render(); } };
    const choose = (i) => { picks[cur] = i; sfx.click(); render(); };

    function render() {
      const q = qs[cur];
      body.innerHTML = '';
      body.append(
        h('div.question', { style: { textAlign: 'left', placeItems: 'start' } }, h('div', h('div.muted', { style: { fontSize: '14px' } }, `Question ${cur + 1} of ${qs.length}`), q.prompt)),
        h('div.options.single', q.options.map((o, i) => h(`button.opt${picks[cur] === i ? '.picked' : ''}`, { onclick: () => choose(i) }, h('span.key', LETTERS[i]), h('span', o)))),
        h('div.row', { style: { marginTop: '12px' } },
          h('button.btn.secondary.small', { onclick: () => go(cur - 1), disabled: cur === 0 }, '◀ Previous'),
          h('button.btn.secondary.small', { onclick: () => { flags[cur] = !flags[cur]; render(); } }, flags[cur] ? '🚩 Unflag' : '🚩 Flag'),
          h('div.spacer'),
          h('button.btn.small', { onclick: () => go(cur + 1), disabled: cur === qs.length - 1 }, 'Next ▶')));
      nav.innerHTML = '';
      qs.forEach((_, k) => nav.append(h(`button${picks[k] != null ? '.ans' : ''}${flags[k] ? '.flag' : ''}${k === cur ? '.cur' : ''}`, { onclick: () => go(k) }, k + 1)));
    }

    async function submit(timeUp) {
      if (done) return;
      if (!timeUp) {
        const blank = picks.filter((x) => x == null).length;
        const ok = await confirmBox('Submit your paper?', blank ? `You have ${blank} unanswered question(s).` : 'You have answered every question.', 'Submit');
        if (!ok || done) return;
      }
      done = true;
      clearInterval(tick);
      let correct = 0; const perTopic = {};
      qs.forEach((q, k) => {
        const right = picks[k] === q.answer;
        if (right) correct++;
        const t = (perTopic[q.topic] ||= { correct: 0, total: 0, title: q.topicTitle });
        t.total++; if (right) t.correct++;
        if (q.key) markAnswer(ctx.profile, q.key, right);
      });
      const pct = Math.round((correct / qs.length) * 100);
      const review = h('div');
      review.append(h('h3', 'Review your answers'));
      qs.forEach((q, k) => {
        const right = picks[k] === q.answer;
        review.append(h(`div.card.review-item${right ? '' : '.bad'}`, { style: { marginBottom: '10px' } },
          h('b', `${k + 1}. ${q.prompt}`),
          h('div', { style: { marginTop: '6px' } }, right ? '✅ ' : '❌ ', 'Your answer: ', picks[k] == null ? h('i', 'not answered') : `${LETTERS[picks[k]]}. ${q.options[picks[k]]}`),
          right ? null : h('div', '✔️ Correct answer: ', h('b', `${LETTERS[q.answer]}. ${q.options[q.answer]}`)),
          q.explain ? h('div.muted', { style: { marginTop: '4px' } }, q.explain) : null));
      });
      const extra = { review, pct, waec: ctx.grade >= 10 ? waecGrade(pct) : null, timeUp };
      ctx.finish({ correct, total: qs.length, perTopic, ms: performance.now() - t0, won: pct >= 50, exam: info.label, extra });
    }
    render();
  },
};
