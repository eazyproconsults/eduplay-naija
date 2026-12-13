// Boss Battle: answer correctly to attack the monster; wrong answers or running out of time cost a heart.
import { h, sleep, pick } from '../util.js';
import { sfx } from '../audio.js';
import { burstAt } from '../fx.js';
import { questionBox, optionButtons, explainBox, Tally, secondsFor, timerBar, hearts } from './common.js';

const MONSTERS = [
  ['👾', 'Glitch Goblin'], ['🐉', 'Dragon of Doubt'], ['🦂', 'Scorpion of Silly Mistakes'], ['👹', 'Oga Confusion'],
  ['🧌', 'Troll of Tricks'], ['🦖', 'Rex the Forgetful'], ['🐙', 'Octo-Puzzler'], ['👻', 'Ghost of Guesswork'],
];

export default {
  id: 'battle', name: 'Quiz Battle', icon: '⚔️', color: '#e5484d',
  desc: 'Answer fast to attack the monster. Build combos for extra damage!',
  kind: 'questions',

  start(root, ctx) {
    const { grade, profile } = ctx;
    const boss = !!ctx.boss;
    const L = ctx.level;
    const qs = ctx.questions(boss ? 24 : 18);
    const [mIcon, mName] = boss ? ['🐲', 'BOSS: ' + pick(['King Kpokpogri', 'The Exam Dragon', 'Lord Lazybones'])] : pick(MONSTERS);
    // A topic with few questions gets a weaker monster, so it can always be beaten without repeats.
    const maxHp = Math.min(boss ? 120 : 80, Math.max(30, Math.floor(qs.length * 0.6) * 10));
    const maxLives = L.hearts;
    let hp = maxHp; let lives = maxLives; let combo = 0; let i = 0;
    const tally = new Tally(ctx.subject.id, profile);
    const t0 = performance.now();

    const heroSprite = h('span.sprite', profile.avatar);
    const enemySprite = h('span.sprite', mIcon);
    const heroHp = h('i', { style: { width: '100%' } });
    const enemyHp = h('i', { style: { width: '100%' } });
    const comboEl = h('div.combo');
    const arena = h('div.arena',
      h('div.fighter.hero', h('div.hp', heroHp), heroSprite, h('div.nm', profile.name)),
      h('div.fighter.enemy', h('div.hp', enemyHp), enemySprite, h('div.nm', mName)),
      comboEl);
    const heartsEl = h('span.hearts', hearts(lives, maxLives));
    const counter = h('span.chip.dark');
    const timer = timerBar();
    const body = h('div');
    root.append(h('div.game-wrap', h('div.hud', heartsEl, h('div.spacer'), counter), arena, timer, body));

    let keyHandler = null;
    const onKey = (e) => keyHandler && keyHandler(e);
    document.addEventListener('keydown', onKey);
    ctx.onCleanup(() => { document.removeEventListener('keydown', onKey); timer.stop(); });

    const floatText = (text, side) => {
      const d = h('div.dmg', { style: { [side]: '18%', top: '30px' } }, text);
      arena.append(d); setTimeout(() => d.remove(), 900);
    };

    const finish = async (won) => {
      timer.stop();
      await sleep(600);
      ctx.finish({ correct: tally.correct, total: tally.total, perTopic: tally.perTopic, ms: performance.now() - t0, won });
    };

    const next = () => {
      if (hp <= 0) return finish(true);
      if (lives <= 0) return finish(false);
      if (i >= qs.length) return finish(hp <= maxHp * 0.25);
      const q = qs[i++];
      counter.textContent = `Question ${i}`;
      body.innerHTML = '';
      const opts = optionButtons(q, (pick) => answer(q, pick, opts));
      keyHandler = opts.keyHandler;
      body.append(questionBox(q), opts);
      timer.run(secondsFor(grade, boss ? 5 : 0) * L.time * 1000, () => answer(q, null, opts));
    };

    const answer = async (q, picked, opts) => {
      keyHandler = null;
      const speed = timer.fraction();
      timer.stop();
      const right = picked === q.answer;
      tally.add(q, right);
      opts.reveal(picked);
      if (right) {
        combo++;
        const dmg = 10 + (combo >= 3 ? 5 : 0) + (speed > 0.6 ? 3 : 0);
        hp = Math.max(0, hp - dmg);
        heroSprite.classList.add('attack-r');
        const proj = h('div.projectile', { style: { left: '22%' } }, pick(['⚡', '🔥', '💥', '⭐']));
        arena.append(proj);
        proj.animate([{ left: '22%' }, { left: '72%' }], { duration: 300, easing: 'ease-in' });
        await sleep(300);
        proj.remove();
        sfx.hit();
        enemySprite.classList.add('hit');
        burstAt(enemySprite, 14);
        floatText('-' + dmg, 'right');
        enemyHp.style.width = (hp / maxHp) * 100 + '%';
        comboEl.textContent = combo >= 2 ? `🔥 Combo x${combo}` : '';
        await sleep(450);
        heroSprite.classList.remove('attack-r'); enemySprite.classList.remove('hit');
        if (q.explain && hp > 0) { body.append(explainBox(q, true)); await sleep(1100); }
        next();
      } else {
        combo = 0; comboEl.textContent = '';
        lives--;
        enemySprite.classList.add('attack-l');
        await sleep(250);
        sfx.hurt();
        heroSprite.classList.add('hit');
        floatText(picked == null ? '⏰ Too slow!' : '-1 ❤️', 'left');
        heartsEl.textContent = hearts(lives, maxLives);
        heroHp.style.width = (lives / maxLives) * 100 + '%';
        await sleep(400);
        enemySprite.classList.remove('attack-l'); heroSprite.classList.remove('hit');
        body.append(explainBox(q, false), h('div.center', { style: { marginTop: '12px' } },
          h('button.btn', { onclick: (e) => { e.currentTarget.disabled = true; next(); } }, lives > 0 ? 'Continue ➜' : 'See results')));
      }
    };
    next();
  },
};
