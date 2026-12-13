// Balloon Pop: the answers float up as balloons. Pop the right one before it flies away.
import { h, sleep, shuffle } from '../util.js';
import { sfx } from '../audio.js';
import { burstAt } from '../fx.js';
import { explainBox, Tally, hearts } from './common.js';

const COLORS = ['#e5484d', '#2f6fed', '#f59e0b', '#7c4dff', '#10b981', '#ec4899'];

export default {
  id: 'balloon', name: 'Balloon Pop', icon: '🎈', color: '#2f6fed',
  desc: 'Pop the balloon with the right answer before it floats away!',
  kind: 'questions', maxLen: 26,

  start(root, ctx) {
    const { grade, profile } = ctx;
    const ROUNDS = 10;
    const qs = ctx.questions(ROUNDS, { maxLen: 26 });
    const tally = new Tally(ctx.subject.id, profile);
    const maxLives = ctx.level.hearts;
    let lives = maxLives; let i = 0; let score = 0; let raf = 0; let alive = true;
    const t0 = performance.now();
    const riseSecs = (grade <= 3 ? 11 : grade <= 6 ? 9.5 : grade <= 9 ? 9 : 10) * ctx.level.time;

    const heartsEl = h('span.hearts', hearts(lives, maxLives));
    const scoreEl = h('span.chip.dark', '⭐ 0');
    const roundEl = h('span.chip.dark');
    const qEl = h('div.question.sky-q');
    const sky = h('div.sky', qEl,
      h('div.cloud', { style: { top: '30%', animationDuration: '38s' } }, '☁️'),
      h('div.cloud', { style: { top: '60%', animationDuration: '52s', animationDelay: '-20s' } }, '☁️'));
    const below = h('div');
    root.append(h('div.game-wrap', h('div.hud', heartsEl, h('div.spacer'), roundEl, scoreEl), sky, below));
    ctx.onCleanup(() => { alive = false; cancelAnimationFrame(raf); });

    const finish = async () => {
      alive = false; cancelAnimationFrame(raf);
      await sleep(500);
      ctx.finish({ correct: tally.correct, total: tally.total, perTopic: tally.perTopic, ms: performance.now() - t0, won: lives > 0 });
    };

    const round = () => {
      below.innerHTML = '';
      sky.querySelectorAll('.balloon').forEach((b) => b.remove());
      if (lives <= 0 || i >= qs.length) return finish();
      const q = qs[i++];
      roundEl.textContent = `Round ${i}/${qs.length}`;
      qEl.textContent = q.prompt;
      const W = sky.clientWidth; const H = sky.clientHeight;
      const n = q.options.length;
      const lanes = shuffle([...Array(n).keys()]);
      let settled = false;
      const balloons = q.options.map((opt, k) => {
        const el = h('button.balloon', { 'aria-label': opt },
          h('div.b', { style: { background: COLORS[(k + i) % COLORS.length] } }, opt), h('div.s'));
        const laneW = W / n;
        const x = Math.max(0, Math.min(W - 112, lanes[k] * laneW + laneW / 2 - 56));
        const b = { el, x, y: H + 20 + k * 45, speed: (H + 200) / riseSecs * (0.85 + Math.random() * 0.3), wob: Math.random() * 6, k };
        el.style.transform = `translate(${x}px, ${b.y}px)`;
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(b); });
        sky.append(el);
        return b;
      });

      const hit = async (b) => {
        if (settled || !alive) return;
        if (b.k === q.answer) {
          settled = true;
          sfx.pop();
          burstAt(b.el, 20, true);
          b.el.classList.add('popped');
          tally.add(q, true);
          score += 10 + Math.round((b.y / H) * 10);
          scoreEl.textContent = '⭐ ' + score;
          if (q.explain) below.append(explainBox(q, true));
          await sleep(q.explain ? 1300 : 700);
          round();
        } else {
          settled = true;
          sfx.pop();
          b.el.classList.add('popped');
          miss(q, b.k);
        }
      };

      const miss = (q2, pickedIdx) => {
        tally.add(q2, false);
        lives--;
        heartsEl.textContent = hearts(lives, maxLives);
        balloons.forEach((bb) => { if (bb.k !== q2.answer) bb.el.style.opacity = '.25'; });
        below.append(explainBox(q2, false), h('div.center', { style: { marginTop: '10px' } },
          h('button.btn', { onclick: (e) => { e.currentTarget.disabled = true; round(); } }, lives > 0 ? 'Next balloon ➜' : 'See results')));
        void pickedIdx;
      };

      let last = performance.now();
      const step = (t) => {
        if (!alive) return;
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        if (!settled) {
          for (const b of balloons) {
            b.y -= b.speed * dt;
            b.wob += dt * 2;
            b.el.style.transform = `translate(${b.x + Math.sin(b.wob) * 8}px, ${b.y}px)`;
          }
          const right = balloons[q.answer];
          if (right.y < -140) { settled = true; miss(q, null); }
        }
        if (!settled || below.childElementCount === 0) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    round();
  },
};
