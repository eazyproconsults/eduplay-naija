// Memory Match: flip cards to find each word and its matching meaning.
import { h, sleep, shuffle, fmtTime } from '../util.js';
import { sfx } from '../audio.js';
import { burstAt } from '../fx.js';

export default {
  id: 'memory', name: 'Memory Match', icon: '🃏', color: '#7c4dff',
  desc: 'Flip the cards and match each term with its meaning.',
  kind: 'pairs',

  start(root, ctx) {
    const pairs = ctx.pairs(6);
    const t0 = performance.now();
    let moves = 0; let matched = 0; let open = []; let lock = false;
    const perTopic = {};

    const movesEl = h('span.chip.dark', 'Moves: 0');
    const foundEl = h('span.chip.dark', `Found: 0/${pairs.length}`);
    const timeEl = h('span.chip.dark', '⏱ 0s');
    const grid = h('div.mem-grid');
    root.append(h('div.game-wrap', h('div.hud', foundEl, movesEl, h('div.spacer'), timeEl),
      h('p.muted.center', 'Each blue card is a term. Find the white card that matches it.'), grid));
    const clock = setInterval(() => { timeEl.textContent = '⏱ ' + fmtTime(performance.now() - t0); }, 1000);
    ctx.onCleanup(() => clearInterval(clock));

    const cards = shuffle(pairs.flatMap(({ p, t }, id) => [
      { id, text: p[0], term: true, t }, { id, text: p[1], term: false, t },
    ]));

    for (const c of cards) {
      const el = h('button.mcard', { 'aria-label': 'Hidden card' },
        h('div.in', h('div.bk', '❓'), h(`div.f${c.term ? '.term' : ''}`, c.text)));
      c.el = el;
      el.addEventListener('click', () => flip(c));
      grid.append(el);
    }

    const flip = async (c) => {
      if (lock || c.done || open.includes(c)) return;
      sfx.flip();
      c.el.classList.add('flip');
      c.el.setAttribute('aria-label', c.text);
      open.push(c);
      if (open.length < 2) return;
      moves++;
      movesEl.textContent = 'Moves: ' + moves;
      const [a, b] = open;
      lock = true;
      const tp = (perTopic[a.t.id] ||= { correct: 0, total: 0, title: a.t.title });
      if (a.id === b.id && a.term !== b.term) {
        await sleep(250);
        a.done = b.done = true;
        a.el.classList.add('done'); b.el.classList.add('done');
        sfx.correct(); burstAt(b.el, 14, true);
        matched++;
        tp.correct++; tp.total++;
        foundEl.textContent = `Found: ${matched}/${pairs.length}`;
        open = []; lock = false;
        if (matched === pairs.length) {
          clearInterval(clock);
          await sleep(700);
          // A perfect game needs one move per pair; allow a fair amount of exploring before stars drop.
          const total = Math.max(pairs.length, Math.ceil(moves / 2));
          ctx.finish({ correct: pairs.length, total, perTopic, ms: performance.now() - t0, won: true, note: `${moves} moves` });
        }
      } else {
        a.el.classList.add('miss'); b.el.classList.add('miss');
        await sleep(900);
        a.el.classList.remove('flip', 'miss'); b.el.classList.remove('flip', 'miss');
        a.el.setAttribute('aria-label', 'Hidden card'); b.el.setAttribute('aria-label', 'Hidden card');
        open = []; lock = false;
      }
    };
  },
};
