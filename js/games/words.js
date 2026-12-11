// Word Builder: read the clue and build the word from the jumbled letters.
import { h, sleep, shuffle } from '../util.js';
import { sfx } from '../audio.js';
import { burstAt } from '../fx.js';

export default {
  id: 'words', name: 'Word Builder', icon: '🔤', color: '#ff8a00',
  desc: 'Read the clue and spell the word with the letter tiles.',
  kind: 'words',

  start(root, ctx) {
    const list = ctx.words(6);
    const t0 = performance.now();
    let i = 0; let correct = 0;
    const perTopic = {};

    const prog = h('span.chip.dark');
    const scoreEl = h('span.chip.dark', '✅ 0');
    const area = h('div');
    root.append(h('div.game-wrap', h('div.hud', prog, h('div.spacer'), scoreEl), area));

    const next = () => {
      if (i >= list.length) {
        ctx.finish({ correct, total: list.length, perTopic, ms: performance.now() - t0, won: correct >= list.length / 2 });
        return;
      }
      const { w, hint, t } = list[i++];
      const word = w.toUpperCase();
      const tp = (perTopic[t.id] ||= { correct: 0, total: 0, title: t.title });
      prog.textContent = `Word ${i}/${list.length}`;
      let hintsUsed = 0;
      let over = false; // true once this word is solved or skipped, so nothing can count it twice
      let letters = word.split('');
      if (ctx.grade >= 7) letters.push(...shuffle('ABCDEFGHIKLMNOPRSTU'.split('').filter((c) => !word.includes(c))).slice(0, 2));
      // Make sure the jumble is not already the answer.
      let jumble;
      do { jumble = shuffle(letters); } while (jumble.join('') === word && word.length > 1);

      const slots = word.split('').map(() => ({ ch: null, tile: null, hint: false }));
      const slotEls = slots.map((s, k) => h('div.slot', { onclick: () => unplace(k) }));
      const slotRow = h('div.slots', slotEls);
      const tiles = jumble.map((ch) => {
        const el = h('button.ltile', ch);
        const tile = { ch, el, used: false };
        el.addEventListener('click', () => place(tile));
        return tile;
      });
      const msg = h('p.center.muted', '');
      area.innerHTML = '';
      area.append(
        h('div.question', h('div', h('div', { style: { fontSize: '14px', color: '#5d6679', marginBottom: '6px' } }, `💡 Clue (${word.length} letters)`), hint)),
        slotRow, h('div.tiles', tiles.map((x) => x.el)), msg,
        h('div.row', { style: { justifyContent: 'center', marginTop: '6px' } },
          h('button.btn.gold.small', { onclick: giveHint }, '💡 Hint'),
          h('button.btn.secondary.small', { onclick: skip }, 'Skip ➜')),
      );

      function render() {
        slots.forEach((s, k) => {
          slotEls[k].textContent = s.ch || '';
          slotEls[k].className = 'slot' + (s.hint ? ' hint' : s.ch ? ' filled' : '');
        });
        tiles.forEach((x) => x.el.classList.toggle('used', x.used));
      }
      function place(tile) {
        if (over || tile.used) return;
        const k = slots.findIndex((s) => !s.ch);
        if (k < 0) return;
        sfx.click();
        slots[k].ch = tile.ch; slots[k].tile = tile; tile.used = true;
        render();
        if (slots.every((s) => s.ch)) check();
      }
      function unplace(k) {
        const s = slots[k];
        if (over || !s.ch || s.hint) return;
        s.tile.used = false; s.ch = null; s.tile = null;
        render();
      }
      function giveHint() {
        // Clear wrong letters, then lock in the next correct letter.
        if (over) return;
        const k = slots.findIndex((s, j) => s.ch !== word[j]);
        if (k < 0) return;
        if (slots[k].ch) unplace(k);
        const tile = tiles.find((x) => !x.used && x.ch === word[k])
          || slots.map((s, j) => (s.ch === word[k] && !s.hint && word[j] !== s.ch ? j : -1)).filter((j) => j >= 0).map((j) => { const tl = slots[j].tile; unplace(j); return tl; })[0];
        if (!tile) return;
        slots[k].ch = word[k]; slots[k].tile = tile; slots[k].hint = true; tile.used = true;
        hintsUsed++;
        sfx.coin();
        render();
        if (slots.every((s) => s.ch)) check();
      }
      async function check() {
        const guess = slots.map((s) => s.ch).join('');
        if (guess === word) {
          over = true;
          const counts = hintsUsed <= 1;
          if (counts) { correct++; tp.correct++; }
          tp.total++;
          scoreEl.textContent = '✅ ' + correct;
          slotEls.forEach((e) => e.classList.add('win'));
          sfx.correct(); burstAt(slotRow, 24, true);
          msg.textContent = counts ? '🎉 Well done!' : '👍 Solved with hints. Try the next one alone!';
          await sleep(1300);
          next();
        } else {
          sfx.wrong();
          slotRow.classList.add('bad');
          msg.textContent = 'Not quite. Tap a letter in the boxes to remove it.';
          await sleep(450);
          slotRow.classList.remove('bad');
        }
      }
      async function skip() {
        if (over) return;
        over = true;
        tp.total++;
        sfx.wrong();
        slots.forEach((s, k) => { s.ch = word[k]; s.hint = true; });
        render();
        msg.textContent = `The word was ${word}.`;
        await sleep(1500);
        next();
      }
      render();
    };
    next();
  },
};
