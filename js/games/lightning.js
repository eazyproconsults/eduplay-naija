// Lightning Round: answer as many as you can in 60 seconds. Right answers add time!
import { h, sleep } from '../util.js';
import { sfx } from '../audio.js';
import { burstAt } from '../fx.js';
import { questionBox, optionButtons, Tally } from './common.js';

export default {
  id: 'lightning', name: 'Lightning Round', icon: '⚡', color: '#f6b400',
  desc: 'Race the clock: 60 seconds (more on Easy). Every right answer adds 2 seconds!',
  kind: 'questions',

  start(root, ctx) {
    const qs = ctx.questions(40);
    const tally = new Tally(ctx.subject.id, ctx.profile);
    const t0 = performance.now();
    const START = Math.round(60 * ctx.level.time); // 84 s easy, 60 s medium, 45 s hard
    let timeLeft = START; let i = 0; let streak = 0; let over = false;

    const clock = h('span.chip.dark', '⏱ ' + START);
    const scoreEl = h('span.chip.dark', '✅ 0');
    const streakEl = h('span.chip.dark', '');
    const bar = h('div.timer', h('i', { style: { width: '100%' } }));
    const body = h('div');
    root.append(h('div.game-wrap', h('div.hud', clock, streakEl, h('div.spacer'), scoreEl), bar, body));

    let keyHandler = null;
    const onKey = (e) => keyHandler && keyHandler(e);
    document.addEventListener('keydown', onKey);
    const tick = setInterval(() => {
      timeLeft = Math.max(0, timeLeft - 0.1);
      clock.textContent = '⏱ ' + Math.ceil(timeLeft);
      bar.firstChild.style.width = Math.min(100, (timeLeft / START) * 100) + '%';
      bar.classList.toggle('low', timeLeft < 10);
      if (timeLeft <= 0) end();
    }, 100);
    ctx.onCleanup(() => { clearInterval(tick); document.removeEventListener('keydown', onKey); });

    const end = async () => {
      if (over) return; over = true;
      clearInterval(tick); keyHandler = null;
      body.innerHTML = '';
      body.append(h('div.question', i >= qs.length && timeLeft > 0 ? '🏁 You answered every question!' : "⏰ Time's up!"));
      await sleep(900);
      ctx.finish({ correct: tally.correct, total: tally.total, perTopic: tally.perTopic, ms: performance.now() - t0, won: tally.correct >= Math.min(8, Math.ceil(qs.length * 0.6)), note: `${tally.correct} right in ${Math.round((performance.now() - t0) / 1000)} seconds` });
    };

    const next = () => {
      if (over) return;
      if (i >= qs.length) return end();
      const q = qs[i++];
      body.innerHTML = '';
      const opts = optionButtons(q, async (picked, btn) => {
        keyHandler = null;
        const right = picked === q.answer;
        tally.add(q, right);
        opts.reveal(picked);
        if (right) {
          streak++; timeLeft += 2; burstAt(btn, 10);
          if (streak >= 3) sfx.coin();
        } else { streak = 0; timeLeft = Math.max(0, timeLeft - 2); }
        scoreEl.textContent = '✅ ' + tally.correct;
        streakEl.textContent = streak >= 2 ? `🔥 x${streak}` : '';
        await sleep(right ? 350 : 1200);
        next();
      });
      keyHandler = opts.keyHandler;
      body.append(questionBox(q), opts);
    };
    next();
  },
};
