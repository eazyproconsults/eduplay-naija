// Sort It: drag (or tap) each item into the group it belongs to.
import { h, sleep } from '../util.js';
import { sfx } from '../audio.js';
import { burstAt } from '../fx.js';

const BIN_COLORS = ['#0b8a4a', '#2f6fed', '#e5484d', '#7c4dff'];

export default {
  id: 'sort', name: 'Sort It!', icon: '🗂️', color: '#0f9fb5',
  desc: 'Drag each card into the right basket. Think fast!',
  kind: 'groups',

  start(root, ctx) {
    const topic = ctx.topic;
    const { names, items } = ctx.groups(12);
    const t0 = performance.now();
    let idx = 0; let correct = 0; let busy = false;
    const total = items.length;

    const progress = h('span.chip.dark');
    const scoreEl = h('span.chip.dark', '✅ 0');
    const card = h('div.sort-item');
    const msg = h('p.center.muted', 'Drag the card into a basket, or tap a basket.');
    const bins = names.map((n, k) => {
      const el = h('div.bin', { style: { background: BIN_COLORS[k % 4] }, role: 'button', tabindex: 0 },
        h('div', n), h('div.cnt', ''), h('div.stack'));
      el.addEventListener('click', () => choose(k));
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') choose(k); });
      return el;
    });
    root.append(h('div.game-wrap', h('div.hud', progress, h('div.spacer'), scoreEl), card, msg, h('div.bins', bins)));

    // --- dragging with pointer events (works for mouse and touch) ---
    let drag = null;
    card.addEventListener('pointerdown', (e) => {
      if (busy) return;
      card.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY };
      card.classList.add('dragging'); card.classList.remove('back');
    });
    card.addEventListener('pointermove', (e) => {
      if (!drag) return;
      card.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px) rotate(${(e.clientX - drag.x) / 30}deg)`;
      bins.forEach((b) => b.classList.toggle('hover', inside(b, e.clientX, e.clientY)));
    });
    const endDrag = (e) => {
      if (!drag) return;
      const moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
      drag = null;
      card.classList.remove('dragging');
      const k = bins.findIndex((b) => inside(b, e.clientX, e.clientY));
      bins.forEach((b) => b.classList.remove('hover'));
      card.classList.add('back');
      card.style.transform = '';
      if (k >= 0 && moved > 10) choose(k);
    };
    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);
    const inside = (el, x, y) => { const r = el.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; };

    const show = () => {
      if (idx >= total) {
        ctx.finish({ correct, total, perTopic: { [topic.id]: { correct, total, title: topic.title } }, ms: performance.now() - t0, won: correct >= total / 2 });
        return;
      }
      progress.textContent = `Card ${idx + 1}/${total}`;
      card.textContent = items[idx].it;
      card.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 250, easing: 'ease-out' });
      busy = false;
    };

    const choose = async (k) => {
      if (busy || idx >= total) return;
      busy = true;
      const item = items[idx];
      const rightK = names.indexOf(item.g);
      const stack = bins[rightK].querySelector('.stack');
      if (k === rightK) {
        correct++;
        sfx.correct(); burstAt(bins[k], 12);
        scoreEl.textContent = '✅ ' + correct;
        msg.textContent = `Yes! "${item.it}" → ${item.g}`;
      } else {
        sfx.wrong();
        bins[k].animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 300 });
        bins[rightK].animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 600 });
        msg.innerHTML = '';
        msg.append('❌ "', h('b', item.it), '" belongs in ', h('b', item.g), '.');
      }
      stack.append(h('span', item.it));
      bins[rightK].querySelector('.cnt').textContent = stack.childElementCount + ' ✓';
      idx++;
      await sleep(k === rightK ? 500 : 1500);
      show();
    };
    show();
  },
};
