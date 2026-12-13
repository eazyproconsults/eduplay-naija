// Mathematics: Basic 1 - SSS 3. Most questions are generated, so the answers are always calculated, never typed by hand.
import { rnd, pick, shuffle, gcd, fmt, plain, sup, sub, near, frac, nearFracs, toRoman, poly, pad } from './helpers.js';

const lcm = (a, b) => (a * b) / gcd(a, b);
const N = (n) => fmt(n);
const EMOJI = ['🍎', '🥭', '🍊', '⚽', '🐔', '🌟', '🚗', '🐟', '🍌', '✏️'];
const NAMES = ['Ada', 'Emeka', 'Bola', 'Musa', 'Ngozi', 'Tunde', 'Aisha', 'Chidi', 'Fatima', 'Kemi', 'Ifeanyi', 'Zainab'];
const n2 = (a) => a.map(String);

const topics = [
  {
    id: 'count', title: 'Counting & Numbers', icon: '🔢', grades: [1, 2],
    learn: 'Numbers go in order: 1, 2, 3, 4… The number after a number is 1 more. The number before it is 1 less.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const n = rnd(20, g === 1 ? 90 : 900); const k = pick([2, 5, 10, 100].filter((x) => x < n));
        if (Math.random() < 0.5) return { q: `Count on in ${k}s: ${n}, ${n + k}, ${n + 2 * k}, … What comes next?`, a: n + 3 * k, w: pad(n + 3 * k, [n + 3 * k + 1, n + 2 * k + 1, n + 4 * k, n + 3 * k - 1], { min: 0 }), e: `Each number is ${k} more: ${n + 2 * k} + ${k} = ${n + 3 * k}` };
        return { q: `What number is ${k} less than ${n}?`, a: n - k, w: pad(n - k, [n + k, n - k + 1, n - k - 1, n - 1], { min: 0 }), e: `${n} − ${k} = ${n - k}` };
      }
      const t = rnd(0, 2);
      if (t === 0) {
        const n = rnd(2, g === 1 ? 10 : 15); const e = pick(EMOJI);
        return { q: `How many ${e} are there?\n${e.repeat(n)}`, a: n, w: near(n, { spread: 2, min: 1 }) };
      }
      const max = g === 1 ? 50 : 100;
      const n = rnd(2, max);
      if (t === 1) return { q: `What number comes just after ${n}?`, a: n + 1, w: near(n + 1, { spread: 3, min: 0, extra: [n - 1, n + 10] }), e: `${n} + 1 = ${n + 1}` };
      return { q: `What number comes just before ${n}?`, a: n - 1, w: near(n - 1, { spread: 3, min: 0, extra: [n + 1, n - 10] }), e: `${n} − 1 = ${n - 1}` };
    },
    words: [['ONE', 'The number 1 in words'], ['TWO', 'The number 2 in words'], ['FIVE', 'The number 5 in words'], ['SEVEN', 'The number 7 in words'], ['TEN', 'The number 10 in words'], ['TWELVE', 'The number 12 in words'], ['TWENTY', 'The number 20 in words']],
    pairs: [['3', 'three'], ['8', 'eight'], ['11', 'eleven'], ['15', 'fifteen'], ['20', 'twenty'], ['50', 'fifty'], ['100', 'one hundred'], ['9', 'nine']],
  },
  {
    id: 'evenodd', title: 'Even & Odd Numbers', icon: '⚖️', grades: [1, 3],
    learn: 'Even numbers end in 0, 2, 4, 6 or 8 and can be shared into 2 equal groups. Odd numbers end in 1, 3, 5, 7 or 9.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const a = rnd(11, 99); const b = rnd(11, 99); const op = pick(['+', '×']); const v = op === '+' ? a + b : a * b; const even = v % 2 === 0;
        return { q: `Without working it all out: is ${a} ${op} ${b} an even or an odd number?`, a: even ? 'Even' : 'Odd', w: [even ? 'Odd' : 'Even'], e: op === '+' ? `${a} is ${a % 2 ? 'odd' : 'even'} and ${b} is ${b % 2 ? 'odd' : 'even'}. Odd + odd = even, even + even = even, odd + even = odd. (${a} + ${b} = ${v})` : `A product is even if either number is even; odd × odd = odd. (${a} × ${b} = ${N(v)})` };
      }
      const n = rnd(1, g === 1 ? 20 : g === 2 ? 100 : 999);
      const even = n % 2 === 0;
      return { q: `Is ${n} an even or an odd number?`, a: even ? 'Even' : 'Odd', w: [even ? 'Odd' : 'Even'], e: `${n} ends in ${n % 10}, so it is ${even ? 'even' : 'odd'}.` };
    },
    groups: { Even: n2([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 32, 46, 58]), Odd: n2([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 35, 47]) },
  },
  {
    id: 'add', title: 'Addition', icon: '➕', grades: [1, 4],
    learn: 'Addition puts numbers together. The answer is called the sum. Add the ones first, then the tens, carrying when a column is 10 or more.',
    gen(g, lv = 2) {
      if (lv === 3 && g >= 2) {
        const r = [[10, 60], [100, 600], [1000, 6000], [10000, 60000]][g - 1];
        const a = rnd(...r); const b = rnd(...r); const c = rnd(...r); const s = a + b + c;
        if (Math.random() < 0.4) { const nm = pick(NAMES); return { q: `${nm} sold ${N(a)} oranges on Monday, ${N(b)} on Tuesday and ${N(c)} on Wednesday. How many oranges were sold altogether?`, a: N(s), w: pad(s, [s + 10, s - 10, a + b, s + 100], { min: 0 }).map(N), e: `${N(a)} + ${N(b)} + ${N(c)} = ${N(s)}` }; }
        return { q: `${N(a)} + ${N(b)} + ${N(c)} = ?`, a: s, w: pad(s, [s + 10, s - 10, s + 1, s - 100], { min: 0 }), e: `${N(a)} + ${N(b)} = ${N(a + b)}, then + ${N(c)} = ${N(s)}`, big: true };
      }
      if (lv === 1 && g >= 2) g -= 1;
      const r = [[1, 9], [10, 60], [100, 600], [1000, 6000]][g - 1];
      const a = rnd(...r); const b = rnd(g === 1 ? 1 : r[0], r[1]);
      const s = a + b;
      return { q: `${N(a)} + ${N(b)} = ?`, a: s, w: near(s, { min: 0, spread: g === 1 ? 3 : 0, extra: g > 1 ? [s + 10, s - 10] : [] }), e: `${N(a)} + ${N(b)} = ${N(s)}`, big: true };
    },
    words: [['SUM', 'The answer when you add numbers'], ['PLUS', 'Another word for add (+)'], ['TOTAL', 'All of it added together'], ['ADD', 'To put numbers together'], ['ALTOGETHER', 'Word problems use this word for “in total”']],
  },
  {
    id: 'sub', title: 'Subtraction', icon: '➖', grades: [1, 4],
    learn: 'Subtraction takes away. The answer is called the difference. When the top digit is smaller, borrow 1 ten from the next column.',
    gen(g, lv = 2) {
      if (lv === 3 && g >= 2) {
        const r = [[20, 99], [200, 999], [2000, 9999], [20000, 99999]][g - 1];
        const a = rnd(Math.floor(r[1] / 2), r[1]); const b = rnd(r[0] / 2, a - 1); const d = a - b;
        if (Math.random() < 0.5) { const nm = pick(NAMES); return { q: `${nm} had ₦${N(a)} and spent ₦${N(b)}. How much is left?`, a: '₦' + N(d), w: pad(d, [d + 10, d - 10, a + b, d + 100], { min: 0 }).map((x) => '₦' + N(x)), e: `₦${N(a)} − ₦${N(b)} = ₦${N(d)}` }; }
        return { q: `What must be added to ${N(b)} to make ${N(a)}?`, a: N(d), w: pad(d, [d + 10, d - 10, a + b, d + 1], { min: 0 }).map(N), e: `${N(a)} − ${N(b)} = ${N(d)}` };
      }
      if (lv === 1 && g >= 2) g -= 1;
      const r = [[2, 20], [20, 99], [200, 999], [2000, 9999]][g - 1];
      const a = rnd(...r); const b = rnd(1, a - 1);
      const d = a - b;
      return { q: `${N(a)} − ${N(b)} = ?`, a: d, w: near(d, { min: 0, spread: g === 1 ? 3 : 0, extra: g > 1 ? [d + 10, d - 10] : [] }), e: `${N(a)} − ${N(b)} = ${N(d)}. Check: ${N(d)} + ${N(b)} = ${N(a)}`, big: true };
    },
    words: [['MINUS', 'Another word for take away (−)'], ['DIFFERENCE', 'The answer when you subtract'], ['LESS', 'Opposite of more'], ['REMAINDER', 'What is left after taking away']],
  },
  {
    id: 'mult', title: 'Multiplication', icon: '✖️', grades: [2, 6],
    learn: 'Multiplication is repeated addition: 4 × 3 means 4 groups of 3 = 3 + 3 + 3 + 3 = 12. The answer is called the product.',
    gen(g, lv = 2) {
      g = Math.max(2, Math.min(7, g + lv - 2));
      if (g === 7) { const a = rnd(101, 999); const b = rnd(12, 99); const p = a * b; return { q: `${a} × ${b} = ?`, a: N(p), w: pad(p, [p + 10 * a, p - a, p + 100, a * (b + 1)], { min: 0 }).map(N), e: `${a} × ${b} = ${N(p)}`, big: true }; }
      let a; let b;
      if (g === 2) { a = pick([2, 3, 4, 5, 10]); b = rnd(1, 10); }
      else if (g === 3) { a = rnd(2, 10); b = rnd(2, 10); }
      else if (g === 4) { a = rnd(2, 12); b = rnd(2, 12); }
      else if (g === 5) { a = rnd(12, 99); b = rnd(2, 9); }
      else { a = rnd(12, 99); b = rnd(11, 49); }
      const p = a * b;
      return { q: `${a} × ${b} = ?`, a: p, w: near(p, { min: 0, extra: [a + b, p + a, p - b, p + 10] }), e: `${a} × ${b} = ${N(p)}`, big: true };
    },
    words: [['PRODUCT', 'The answer when you multiply'], ['TIMES', 'Another word for multiply (×)'], ['DOUBLE', 'Multiply by 2'], ['TABLE', 'Learn your times ___ by heart'], ['GROUPS', '3 × 4 means 3 ___ of 4']],
  },
  {
    id: 'div', title: 'Division', icon: '➗', grades: [3, 6],
    learn: 'Division shares equally. 12 ÷ 3 = 4 because 3 × 4 = 12. The answer is called the quotient.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const b = rnd(11, 25); const q = rnd(12, g <= 4 ? 40 : 150); const a = b * q;
        if (g >= 5 && Math.random() < 0.5) { const r = rnd(1, b - 1); return { q: `What is the remainder when ${N(a + r)} is divided by ${b}?`, a: r, w: pad(r, [r + 1, r - 1, b - r, q], { min: 0 }), e: `${b} × ${q} = ${N(a)}, and ${N(a + r)} − ${N(a)} = ${r}` }; }
        return { q: `${N(a)} ÷ ${b} = ?`, a: q, w: pad(q, [q + 1, q - 1, q + 10, q - 10], { min: 1 }), e: `${N(a)} ÷ ${b} = ${q}, because ${b} × ${q} = ${N(a)}.`, big: true };
      }
      if (lv === 1 && g > 3) g -= 1;
      const b = g === 3 ? rnd(2, 10) : rnd(2, 12);
      const q = g === 3 ? rnd(2, 10) : g === 4 ? rnd(3, 25) : rnd(12, 99);
      const a = b * q;
      if (Math.random() < 0.3) {
        const nm = pick(NAMES);
        return { q: `${nm} shares ${a} sweets equally among ${b} friends. How many sweets does each friend get?`, a: q, w: near(q, { min: 1, extra: [q + 1, q - 1, b] }), e: `${a} ÷ ${b} = ${q}` };
      }
      return { q: `${N(a)} ÷ ${b} = ?`, a: q, w: near(q, { min: 1, extra: [q + 1, q - 1, q + 10] }), e: `${N(a)} ÷ ${b} = ${q}, because ${b} × ${q} = ${N(a)}.`, big: true };
    },
    words: [['QUOTIENT', 'The answer when you divide'], ['SHARE', 'To divide equally'], ['DIVIDE', 'To split into equal groups'], ['EQUAL', 'The same amount']],
  },
  {
    id: 'place', title: 'Place Value', icon: '🏠', grades: [2, 5],
    learn: 'Each digit has a value from its place: ones, tens, hundreds, thousands… In 4,732 the 7 is in the hundreds place, so its value is 700.',
    gen(g, lv = 2) {
      if (lv === 3) g = Math.min(6, g + 1); else if (lv === 1 && g > 2) g -= 1;
      if (g === 6) {
        const n = rnd(1000000, 9999999); const ds = String(n).split('').map(Number); const pos = rnd(4, 6); const d = ds[6 - pos];
        if (d === 0) return this.gen(g, lv);
        const names = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
        const val = d * 10 ** pos;
        return { q: `What is the value of the digit in the ${names[pos]} place in ${N(n)}?`, a: N(val), w: [pos - 1, pos + 1, pos - 2, pos - 3].filter((k) => k >= 0 && k <= 6).slice(0, 3).map((k) => N(d * 10 ** k)), e: `The ${names[pos]} digit is ${d}, so its value is ${d} × ${N(10 ** pos)} = ${N(val)}.` };
      }
      const len = g === 2 ? rnd(2, 3) : g === 3 ? 3 : g === 4 ? 4 : rnd(5, 6);
      const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
      const n = Number(digits.join(''));
      const pos = rnd(0, len - 1); // from the right
      const d = digits[len - 1 - pos];
      const names = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
      if (Math.random() < 0.5) {
        const val = d * 10 ** pos;
        const wrongs = shuffle([0, 1, 2, 3, 4, 5].slice(0, Math.max(len, 4)).map((k) => d * 10 ** k).filter((x) => x !== val)).slice(0, 3);
        return { q: `What is the value of the digit ${d} in ${N(n)}?`, a: N(val), w: wrongs.map(N), e: `${d} is in the ${names[pos]} place, so its value is ${N(val)}.` };
      }
      const others = [...new Set([...shuffle(digits.filter((x) => x !== d)), ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d))])].slice(0, 3);
      return { q: `Which digit is in the ${names[pos]} place in ${N(n)}?`, a: d, w: others, e: `Counting from the right: ones, tens, hundreds… The ${names[pos]} digit is ${d}.` };
    },
    pairs: [['Ones', '1'], ['Tens', '10'], ['Hundreds', '100'], ['Thousands', '1,000'], ['Ten thousands', '10,000'], ['Hundred thousands', '100,000'], ['Millions', '1,000,000']],
  },
  {
    id: 'money', title: 'Money (Naira)', icon: '💵', grades: [2, 6],
    learn: 'Our money is the Naira (₦). To find change, subtract the cost from the money paid. To find the cost of many items, multiply.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const nm = pick(NAMES); const price = rnd(3, 25) * 50; const k = rnd(3, 9); const cost = price * k; const paid = [1000, 2000, 5000, 10000, 20000].find((x) => x > cost);
        const ch = paid - cost;
        return { q: `${nm} buys ${k} exercise books at ₦${N(price)} each and pays with ₦${N(paid)}. How much change does ${nm} get?`, a: '₦' + N(ch), w: pad(ch, [paid - price, cost, ch + price, ch - 50].filter((x) => x >= 0), { min: 0, step: 50 }).map((x) => '₦' + N(x)), e: `Cost = ${k} × ₦${N(price)} = ₦${N(cost)}; change = ₦${N(paid)} − ₦${N(cost)} = ₦${N(ch)}` };
      }
      if (lv === 1) g = 2;
      const nm = pick(NAMES); const t = rnd(0, 2);
      const item = pick(['pencil', 'eraser', 'exercise book', 'ruler', 'biro', 'sharpener']);
      const item2 = pick(['loaf of bread', 'bottle of water', 'packet of biscuits', 'orange', 'meat pie']);
      if (t === 0) {
        const a = rnd(2, g <= 3 ? 9 : 40) * 50; const b = rnd(2, g <= 3 ? 9 : 40) * 50;
        return { q: `${nm} buys a ${item} for ₦${N(a)} and a ${item2} for ₦${N(b)}. How much is spent altogether?`, a: '₦' + N(a + b), w: near(a + b, { min: 50, step: 50, spread: 4 }).map((x) => '₦' + N(x)), e: `₦${N(a)} + ₦${N(b)} = ₦${N(a + b)}` };
      }
      if (t === 1) {
        const paid = pick(g <= 3 ? [200, 500, 1000] : [1000, 2000, 5000]);
        const cost = rnd(1, paid / 50 - 1) * 50;
        const ch = paid - cost;
        return { q: `${nm} pays for a ${item} costing ₦${N(cost)} with a ₦${N(paid)} note. How much change should ${nm} get?`, a: '₦' + N(ch), w: near(ch, { min: 0, step: 50, spread: 4, extra: [cost].filter((x) => x !== ch) }).map((x) => '₦' + N(x)), e: `₦${N(paid)} − ₦${N(cost)} = ₦${N(ch)}` };
      }
      const price = rnd(2, g <= 3 ? 10 : 30) * 50; const k = rnd(2, g <= 3 ? 5 : 12);
      return { q: `One ${item} costs ₦${N(price)}. How much do ${k} of them cost?`, a: '₦' + N(price * k), w: near(price * k, { min: 50, step: 50, spread: 5, extra: [price + k] }).map((x) => '₦' + N(x)), e: `₦${N(price)} × ${k} = ₦${N(price * k)}` };
    },
    words: [['NAIRA', 'The money used in Nigeria'], ['KOBO', '100 of these make one Naira'], ['CHANGE', 'Money given back when you pay too much'], ['PRICE', 'How much something costs'], ['PROFIT', 'Money gained when you sell for more than you paid']],
  },
  {
    id: 'time', title: 'Time & Calendar', icon: '⏰', grades: [2, 5],
    learn: '60 seconds = 1 minute, 60 minutes = 1 hour, 24 hours = 1 day, 7 days = 1 week, 12 months = 1 year.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const hr = rnd(1, 4); const m = pick([10, 15, 20, 25, 35, 40, 45, 50]); const tot = hr * 60 + m; return { q: `How many minutes are in ${hr} hour${hr > 1 ? 's' : ''} ${m} minutes?`, a: tot, w: pad(tot, [hr * 100 + m, hr * 60, tot + 10, tot - 10], { min: 1 }), e: `${hr} × 60 = ${hr * 60}, + ${m} = ${tot} minutes` }; }
        if (t === 1) { const sh = rnd(7, 10); const sm = pick([0, 15, 30, 45]); const dur = pick([45, 75, 90, 105, 135, 150]); const end = sh * 60 + sm + dur; const fmt2 = (mins) => `${Math.floor(mins / 60) > 12 ? Math.floor(mins / 60) - 12 : Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')} ${mins >= 720 ? 'p.m.' : 'a.m.'}`; return { q: `A lesson starts at ${fmt2(sh * 60 + sm)} and lasts ${dur} minutes. When does it end?`, a: fmt2(end), w: [end + 15, end - 15, end + 60].map(fmt2), e: `${dur} minutes = ${Math.floor(dur / 60)} h ${dur % 60} min. ${fmt2(sh * 60 + sm)} + ${Math.floor(dur / 60)} h ${dur % 60} min = ${fmt2(end)}` }; }
        const s = rnd(2, 9) * 60 + pick([0, 30]); const k = s; return { q: `How many hours and minutes is ${k} minutes?`, a: `${Math.floor(k / 60)} h ${k % 60} min`, w: [`${Math.floor(k / 60) + 1} h ${k % 60} min`, `${Math.floor(k / 100)} h ${k % 100} min`, `${Math.floor(k / 60)} h ${(k % 60) + 30 === 60 ? 15 : (k % 60) + 30} min`], e: `${k} ÷ 60 = ${Math.floor(k / 60)} remainder ${k % 60}` };
      }
      const t = rnd(0, 4); const k = rnd(2, g <= 3 ? 5 : 9);
      if (t === 0) return { q: `How many minutes are in ${k} hours?`, a: k * 60, w: near(k * 60, { min: 1, step: 10, extra: [k * 100, k * 24] }), e: `1 hour = 60 minutes, so ${k} × 60 = ${k * 60}.` };
      if (t === 1) return { q: `How many days are in ${k} weeks?`, a: k * 7, w: near(k * 7, { min: 1, extra: [k * 5, k * 30] }), e: `1 week = 7 days, so ${k} × 7 = ${k * 7}.` };
      if (t === 2) return { q: `How many hours are in ${k} days?`, a: k * 24, w: near(k * 24, { min: 1, step: 2, extra: [k * 12, k * 60] }), e: `1 day = 24 hours, so ${k} × 24 = ${k * 24}.` };
      if (t === 3) return { q: `How many months are in ${k} years?`, a: k * 12, w: near(k * 12, { min: 1, extra: [k * 10, k * 52] }), e: `1 year = 12 months, so ${k} × 12 = ${k * 12}.` };
      const s = rnd(7, 9); const e = rnd(1, 3);
      return { q: `School starts at ${s}:00 a.m. and closes at ${e}:00 p.m. How many hours is that?`, a: e + 12 - s, w: near(e + 12 - s, { min: 1, spread: 3, extra: [Math.abs(s - e)] }), e: `From ${s}:00 a.m. to 12 noon is ${12 - s} hours, then ${e} more hours: ${12 - s} + ${e} = ${e + 12 - s}.` };
    },
    q: [
      ['How many days are in a leap year?', ['366', '365', '364', '360'], 'A leap year has 366 days. February has 29 days instead of 28.'],
      ['How many days are in a normal (non-leap) year?', ['365', '366', '360', '356'], ''],
      ['Which month has the fewest days?', ['February', 'April', 'June', 'September'], 'February has 28 days (29 in a leap year).'],
      ['How many days are in the month of April?', ['30', '31', '28', '29'], '"Thirty days has September, April, June and November."'],
      ['How many months of the year have 31 days?', ['7', '6', '5', '8'], 'January, March, May, July, August, October and December have 31 days.'],
      ['What is the first month of the year?', ['January', 'December', 'March', 'February'], ''],
      ['When the short hand points to 3 and the long hand points to 12, the time is…', ["3 o'clock", "12 o'clock", 'Half past 3', "12:15"], 'The long (minute) hand on 12 means o’clock; the short (hour) hand shows the hour.'],
      ['How many minutes are in half an hour?', ['30', '15', '45', '50'], ''],
      ['How many minutes are in a quarter of an hour?', ['15', '25', '30', '4'], '60 ÷ 4 = 15'],
    ],
    pairs: [['1 minute', '60 seconds'], ['1 hour', '60 minutes'], ['1 day', '24 hours'], ['1 week', '7 days'], ['1 year', '12 months'], ['Leap year', '366 days'], ['1 decade', '10 years'], ['1 century', '100 years']],
  },
  {
    id: 'shapes', title: 'Shapes', icon: '🔺', grades: [1, 3],
    learn: 'A triangle has 3 sides. A square has 4 equal sides. A rectangle has 4 sides with opposite sides equal. A circle is round with no corners.',
    q: [
      ['How many sides does a triangle have?', ['3', '4', '5', '6'], 'Tri means three.'],
      ['How many sides does a square have?', ['4', '3', '5', '6'], ''],
      ['Which shape has no corners?', ['Circle', 'Square', 'Triangle', 'Rectangle'], 'A circle is round all the way.'],
      ['A shape with 4 sides where only opposite sides are equal is a…', ['Rectangle', 'Circle', 'Triangle', 'Pentagon'], ''],
      ['How many corners does a rectangle have?', ['4', '3', '2', '6'], ''],
      ['How many sides does a pentagon have?', ['5', '6', '4', '8'], 'Penta means five.'],
      ['How many sides does a hexagon have?', ['6', '5', '8', '7'], 'Hexa means six.'],
      ['Which shape is like a ball?', ['Sphere', 'Cube', 'Cone', 'Cylinder'], ''],
      ['A tin of milk is shaped like a…', ['Cylinder', 'Cube', 'Sphere', 'Cone'], ''],
      ['A dice (die) is shaped like a…', ['Cube', 'Sphere', 'Cylinder', 'Cone'], ''],
      ['How many sides does an octagon have?', ['8', '6', '10', '7'], 'Octo means eight, like an octopus with 8 arms.'],
    ],
    pairs: [['Triangle', '3 sides'], ['Square', '4 equal sides'], ['Pentagon', '5 sides'], ['Hexagon', '6 sides'], ['Octagon', '8 sides'], ['Circle', 'No corners'], ['Sphere', 'Shaped like a ball'], ['Cylinder', 'Shaped like a tin']],
    groups: { '2-D (flat) shapes': ['Circle', 'Square', 'Triangle', 'Rectangle', 'Pentagon', 'Hexagon', 'Oval'], '3-D (solid) shapes': ['Cube', 'Sphere', 'Cylinder', 'Cone', 'Cuboid', 'Pyramid', 'Prism'] },
    words: [['CIRCLE', 'A round shape with no corners'], ['SQUARE', 'A shape with 4 equal sides'], ['TRIANGLE', 'A shape with 3 sides'], ['CUBE', 'A solid shape like a die'], ['SPHERE', 'A solid shape like a ball'], ['OVAL', 'Shaped like an egg']],
  },
  {
    id: 'fractions', title: 'Fractions', icon: '🍕', grades: [3, 6],
    learn: 'A fraction is part of a whole. In 3/4, the bottom number (denominator) tells how many equal parts, the top (numerator) how many we take. To find 3/4 of 20: 20 ÷ 4 × 3 = 15.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const [a, b] = shuffle([2, 3, 4, 5, 6]).slice(0, 2); let n1; let n2; do { n1 = rnd(1, a - 1); n2 = rnd(1, b - 1); } while (gcd(n1, a) !== 1 || gcd(n2, b) !== 1); const d = a * b / gcd(a, b); const num = n1 * (d / a) + n2 * (d / b); return { q: `${n1}/${a} + ${n2}/${b} = ?`, a: frac(num, d), w: [`${n1 + n2}/${a + b}`, frac(num + 1, d), frac(n1 * n2, a * b)].filter((x) => x !== frac(num, d)).concat([frac(num, d * 2)]).slice(0, 3), e: `Use the common denominator ${d}: ${n1 * (d / a)}/${d} + ${n2 * (d / b)}/${d} = ${num}/${d}${frac(num, d) !== `${num}/${d}` ? ' = ' + frac(num, d) : ''}` }; }
        if (t === 1) { const [n1, d1] = pick([[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5]]); const [n2, d2] = pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]]); return { q: `${n1}/${d1} × ${n2}/${d2} = ?`, a: frac(n1 * n2, d1 * d2), w: [`${n1 + n2}/${d1 + d2}`, frac(n1 * d2, d1 * n2), frac(n1 * n2 + 1, d1 * d2)].filter((x, i, arr) => x !== frac(n1 * n2, d1 * d2) && arr.indexOf(x) === i).concat([frac(n1 * n2, d1 * d2 * 2)]).slice(0, 3), e: `Multiply tops and bottoms: ${n1 * n2}/${d1 * d2}${frac(n1 * n2, d1 * d2) !== `${n1 * n2}/${d1 * d2}` ? ' = ' + frac(n1 * n2, d1 * d2) : ''}` }; }
        const d = pick([3, 4, 5, 8]); const n = rnd(1, d - 1); const part = rnd(3, 12) * n; const whole = (part / n) * d; return { q: `${n}/${d} of a number is ${part}. What is the number?`, a: whole, w: pad(whole, [part * d, (part * n) / d, whole + d, part + d].filter(Number.isInteger), { min: 1 }), e: `${part} ÷ ${n} = ${part / n} is 1/${d}, so the whole is ${part / n} × ${d} = ${whole}` };
      }
      const t = rnd(0, g === 3 ? 1 : 3);
      if (t === 0) {
        const d = pick([2, 3, 4, 5, 6, 8, 10]); const n = rnd(1, d - 1); const k = rnd(2, g === 3 ? 6 : 12);
        const total = d * k; const ans = n * k;
        return { q: `What is ${n}/${d} of ${total}?`, a: ans, w: near(ans, { min: 1, extra: [k, total - ans, ans + k].filter((x) => x !== ans) }), e: `${total} ÷ ${d} = ${k}, then ${k} × ${n} = ${ans}.` };
      }
      if (t === 1) {
        const d = rnd(5, 12); const a = rnd(1, d - 3); const b = rnd(1, d - 1 - a);
        return { q: `${a}/${d} + ${b}/${d} = ?`, a: `${a + b}/${d}`, w: [`${a + b}/${d * 2}`, `${a + b + 1}/${d}`, `${a + b - 1 || a + b + 2}/${d}`], e: `The denominators are the same, so add the numerators: ${a} + ${b} = ${a + b}. Answer: ${a + b}/${d}${frac(a + b, d) !== `${a + b}/${d}` ? ` (which simplifies to ${frac(a + b, d)})` : ''}.` };
      }
      if (t === 2) {
        let p; let q; do { q = rnd(3, 12); p = rnd(1, q - 1); } while (gcd(p, q) !== 1);
        const k = rnd(2, 6);
        return { q: `Simplify ${p * k}/${q * k} to its lowest terms.`, a: `${p}/${q}`, w: [`${p + 1}/${q}`, `${p}/${q + 1}`, `${q}/${p}`], e: `Divide the top and bottom by ${k}: ${p * k} ÷ ${k} = ${p}, ${q * k} ÷ ${k} = ${q}.` };
      }
      let p; let q; do { q = rnd(2, 9); p = rnd(1, q - 1); } while (gcd(p, q) !== 1);
      const k = rnd(2, 5);
      return { q: `Which fraction is equal to ${p}/${q}?`, a: `${p * k}/${q * k}`, w: [`${(p + 1) * k}/${q * k}`, `${p * k}/${q * k + 1}`, `${p * k + 1}/${q * k + 2}`], e: `Multiply top and bottom by ${k}: ${p}/${q} = ${p * k}/${q * k}.` };
    },
    words: [['NUMERATOR', 'The top number of a fraction'], ['DENOMINATOR', 'The bottom number of a fraction'], ['HALF', 'One of two equal parts'], ['QUARTER', 'One of four equal parts'], ['EQUIVALENT', 'Fractions that are equal in value are ___']],
    pairs: [['1/2', 'Half'], ['1/4', 'Quarter'], ['3/4', 'Three quarters'], ['1/3', 'One third'], ['1/10', 'One tenth'], ['2/4', 'Same as 1/2'], ['Numerator', 'Top number'], ['Denominator', 'Bottom number']],
  },
  {
    id: 'roman', title: 'Roman Numerals', icon: '🏛️', grades: [4, 6],
    learn: 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. A smaller numeral before a bigger one is subtracted: IV = 4, IX = 9, XL = 40, XC = 90.',
    gen(g, lv = 2) {
      if (lv === 3) g = Math.min(7, g + 1); else if (lv === 1) g = 4;
      if (g === 7) { const n = rnd(1000, 3999); const ws = pad(n, [n + 10, n - 10, n + 100, n - 1, n + 40]).slice(0, 3); return Math.random() < 0.5 ? { q: `Write ${n} in Roman numerals.`, a: toRoman(n), w: ws.map(toRoman), e: `${n} = ${toRoman(n)}` } : { q: `What number is ${toRoman(n)}?`, a: n, w: ws, e: `${toRoman(n)} = ${n}` }; }
      const max = g === 4 ? 50 : g === 5 ? 100 : 1000;
      const n = rnd(4, max);
      const ws = near(n, { min: 1, spread: 0, extra: [n + 10, n - 10, n + 1, n - 1, n + 5] }).slice(0, 3);
      if (Math.random() < 0.5) return { q: `Write ${n} in Roman numerals.`, a: toRoman(n), w: ws.map(toRoman), e: `${n} = ${toRoman(n)}` };
      return { q: `What number is ${toRoman(n)}?`, a: n, w: ws, e: `${toRoman(n)} = ${n}` };
    },
    pairs: [['I', '1'], ['V', '5'], ['X', '10'], ['L', '50'], ['C', '100'], ['D', '500'], ['M', '1000'], ['IX', '9']],
  },
  {
    id: 'numtypes', title: 'Factors, Multiples & Primes', icon: '🧮', grades: [4, 7],
    learn: 'A factor divides a number exactly. A multiple is in its times table. A prime number has exactly two factors: 1 and itself (2, 3, 5, 7, 11…). 1 is not a prime number.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const p = pick([53, 59, 61, 67, 71, 73, 79, 83, 89, 97]); const w = shuffle([51, 57, 87, 91, 69, 77, 93, 81, 63, 99]).slice(0, 3); return { q: 'Which of these is a prime number?', a: p, w, e: `${p} has no factors except 1 and itself. ${w.map((x) => { for (let i = 3; i < x; i++) if (x % i === 0) return `${x} = ${i} × ${x / i}`; return ''; }).join(', ')}.` }; }
        if (t === 1) { const n = pick([24, 30, 36, 40, 48, 60, 72, 84, 90, 96, 100]); let c = 0; for (let i = 1; i <= n; i++) if (n % i === 0) c++; return { q: `How many factors does ${n} have?`, a: c, w: pad(c, [c - 1, c + 1, c - 2, c + 2], { min: 2 }), e: `Factors of ${n}: ${[...Array(n).keys()].map((i) => i + 1).filter((i) => n % i === 0).join(', ')} → ${c} factors` }; }
        const [n, f] = pick([[60, '2² × 3 × 5'], [72, '2³ × 3²'], [84, '2² × 3 × 7'], [90, '2 × 3² × 5'], [100, '2² × 5²'], [126, '2 × 3² × 7'], [150, '2 × 3 × 5²'], [180, '2² × 3² × 5']]);
        const wrong = { 60: ['2 × 3 × 10', '2² × 15', '2³ × 3 × 5'], 72: ['2² × 3³', '2³ × 9', '2 × 6²'], 84: ['2 × 3 × 14', '2² × 21', '2³ × 3 × 7'], 90: ['2 × 5 × 9', '2² × 3 × 5', '3 × 5 × 6'], 100: ['2 × 5 × 10', '4 × 25', '2³ × 5²'], 126: ['2 × 7 × 9', '2² × 3 × 7', '3 × 6 × 7'], 150: ['2 × 3 × 25', '2 × 5 × 15', '2² × 3 × 5²'], 180: ['2 × 9 × 10', '2² × 3 × 15', '2³ × 3² × 5'] }[n];
        return { q: `Write ${n} as a product of prime factors.`, a: f, w: wrong, e: `Divide by primes until you reach 1: ${n} = ${f}. Every factor in the answer must be prime.` };
      }
      const t = rnd(0, 2);
      if (t === 0) {
        const p = pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61]);
        const w = shuffle([1, 9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 4, 6, 8]).slice(0, 3);
        return { q: 'Which of these is a prime number?', a: p, w, e: `${p} has only two factors: 1 and ${p}.${w.includes(1) ? ' (1 is not prime: it has only one factor.)' : ''}` };
      }
      if (t === 1) {
        const n = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 60]);
        const fs = []; for (let i = 2; i < n; i++) if (n % i === 0) fs.push(i);
        const f = pick(fs);
        const nonf = shuffle([5, 7, 8, 9, 11, 13, 14, 16, 25].filter((x) => n % x !== 0)).slice(0, 3);
        return { q: `Which of these is a factor of ${n}?`, a: f, w: nonf, e: `${n} ÷ ${f} = ${n / f} exactly.` };
      }
      const k = rnd(3, 12); const m = k * rnd(3, 9);
      return { q: `Which of these is a multiple of ${k}?`, a: m, w: near(m, { min: 1, spread: k - 1 }).filter((x) => x % k !== 0).concat([m + 1, m - 1, m + 2].filter((x) => x % k !== 0)).slice(0, 3), e: `${m} = ${k} × ${m / k}` };
    },
    groups: { 'Prime numbers': n2([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]), 'Composite numbers': n2([4, 6, 8, 9, 10, 12, 14, 15, 16, 21, 25, 27, 33, 49]) },
    words: [['PRIME', 'A number with exactly two factors'], ['FACTOR', 'A number that divides another exactly'], ['MULTIPLE', '12 is a ___ of 3'], ['COMPOSITE', 'A number with more than two factors']],
  },
  {
    id: 'lcmhcf', title: 'LCM & HCF', icon: '🔗', grades: [5, 8],
    learn: 'HCF (Highest Common Factor) is the biggest number that divides both numbers. LCM (Lowest Common Multiple) is the smallest number both divide into. Example: 12 and 18 → HCF 6, LCM 36.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const base = pick([2, 3, 4, 5, 6]); const [x, y, z] = shuffle([2, 3, 4, 5, 6, 7]).slice(0, 3); const a = base * x; const b = base * y; const c = base * z;
        const H3 = gcd(gcd(a, b), c); const L3 = lcm(lcm(a, b), c);
        if (Math.random() < 0.5) return { q: `Find the HCF of ${a}, ${b} and ${c}.`, a: H3, w: pad(H3, [H3 * 2, gcd(a, b) === H3 ? H3 + 1 : gcd(a, b), 1, base + 1].filter((v) => v !== H3), { min: 1 }), e: `The biggest number that divides ${a}, ${b} and ${c} exactly is ${H3}.` };
        return { q: `Find the LCM of ${a}, ${b} and ${c}.`, a: L3, w: pad(L3, [lcm(a, b), a * b * c, L3 * 2, L3 / 2].filter((v) => Number.isInteger(v) && v !== L3), { min: 1 }), e: `The smallest number that ${a}, ${b} and ${c} all divide into is ${L3}.` };
      }
      let a; let b;
      do { a = pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30]); b = pick([6, 8, 9, 10, 12, 15, 16, 18, 20, 21, 24, 27, 36]); } while (a === b || gcd(a, b) === 1);
      const H = gcd(a, b); const L = lcm(a, b);
      if (Math.random() < 0.5) return { q: `Find the HCF of ${a} and ${b}.`, a: H, w: near(H, { min: 1, spread: 3, extra: [L, a * b].filter((x) => x !== H) }).slice(0, 3), e: `The biggest number that divides both ${a} and ${b} is ${H}.` };
      return { q: `Find the LCM of ${a} and ${b}.`, a: L, w: near(L, { min: 2, extra: [a * b, H, L * 2].filter((x) => x !== L) }).slice(0, 3), e: `Multiples of ${a} and ${b} first meet at ${L}. (Also: ${a} × ${b} ÷ HCF ${H} = ${L}.)` };
    },
  },
  {
    id: 'measure', title: 'Perimeter & Area', icon: '📏', grades: [4, 7],
    learn: 'Perimeter is the distance round a shape: rectangle = 2 × (length + breadth). Area is the space inside: rectangle = length × breadth, square = side × side.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2); const l = rnd(6, 20); const b = rnd(3, l - 1);
        if (t === 0) return { q: `A rectangle has an area of ${l * b} m² and a length of ${l} m. What is its perimeter?`, a: `${2 * (l + b)} m`, w: pad(2 * (l + b), [l + b, l * b, 2 * l + b], { min: 1 }).map((x) => x + ' m'), e: `Breadth = ${l * b} ÷ ${l} = ${b} m; perimeter = 2 × (${l} + ${b}) = ${2 * (l + b)} m` };
        if (t === 1) { const s = rnd(4, 15); return { q: `A square has a perimeter of ${4 * s} cm. What is its area?`, a: `${s * s} cm²`, w: pad(s * s, [4 * s, s * 2, (4 * s) ** 2 / 4], { min: 1 }).map((x) => x + ' cm²'), e: `Side = ${4 * s} ÷ 4 = ${s} cm; area = ${s} × ${s} = ${s * s} cm²` }; }
        const L2 = l + rnd(3, 8); const B2 = b + rnd(2, 6); const A = L2 * B2 - l * b;
        return { q: `A ${L2} m by ${B2} m compound has a ${l} m by ${b} m house inside it. What area of the compound is NOT covered by the house?`, a: `${A} m²`, w: pad(A, [L2 * B2, l * b, L2 * B2 + l * b, 2 * (L2 + B2) - 2 * (l + b)].filter((x) => x > 0), { min: 1 }).map((x) => x + ' m²'), e: `${L2} × ${B2} = ${L2 * B2} m²; house = ${l} × ${b} = ${l * b} m²; ${L2 * B2} − ${l * b} = ${A} m²` };
      }
      const sq = Math.random() < 0.3;
      if (sq) {
        const s = rnd(3, 15);
        return Math.random() < 0.5
          ? { q: `A square has sides of ${s} cm. What is its perimeter in cm?`, a: 4 * s, w: near(4 * s, { min: 1, extra: [s * s, 2 * s, s + 4].filter((x) => x !== 4 * s) }), e: `4 × ${s} = ${4 * s} cm` }
          : { q: `A square has sides of ${s} cm. What is its area in cm²?`, a: s * s, w: near(s * s, { min: 1, extra: [4 * s, 2 * s].filter((x) => x !== s * s) }), e: `${s} × ${s} = ${s * s} cm²` };
      }
      const l = rnd(5, 20); const b = rnd(2, l - 1);
      return Math.random() < 0.5
        ? { q: `A rectangle is ${l} m long and ${b} m wide. What is its perimeter in m?`, a: 2 * (l + b), w: near(2 * (l + b), { min: 1, extra: [l + b, l * b].filter((x) => x !== 2 * (l + b)) }), e: `2 × (${l} + ${b}) = ${2 * (l + b)} m` }
        : { q: `A rectangle is ${l} m long and ${b} m wide. What is its area in m²?`, a: l * b, w: near(l * b, { min: 1, extra: [2 * (l + b), l + b].filter((x) => x !== l * b) }), e: `${l} × ${b} = ${l * b} m²` };
    },
    words: [['PERIMETER', 'The distance round a shape'], ['AREA', 'The space inside a flat shape'], ['LENGTH', 'How long something is'], ['METRE', 'Unit of length; 100 cm make one'], ['LITRE', 'Unit for measuring liquids']],
    pairs: [['1 m', '100 cm'], ['1 cm', '10 mm'], ['1 km', '1000 m'], ['1 kg', '1000 g'], ['1 litre', '1000 ml'], ['1 tonne', '1000 kg']],
  },
  {
    id: 'geometry', title: 'Angles & Solid Shapes', icon: '📐', grades: [4, 6],
    learn: 'A right angle is 90°. Acute angles are less than 90°; obtuse angles are between 90° and 180°. A straight line is 180° and a full turn is 360°.',
    q: [
      ['An angle of exactly 90° is called a…', ['Right angle', 'Acute angle', 'Obtuse angle', 'Reflex angle'], ''],
      ['An angle smaller than 90° is called…', ['An acute angle', 'An obtuse angle', 'A right angle', 'A straight angle'], ''],
      ['An angle between 90° and 180° is called…', ['An obtuse angle', 'An acute angle', 'A right angle', 'A reflex angle'], ''],
      ['How many degrees make a full turn?', ['360°', '180°', '90°', '270°'], ''],
      ['The angles on a straight line add up to…', ['180°', '90°', '360°', '100°'], ''],
      ['The three angles of a triangle add up to…', ['180°', '360°', '90°', '270°'], ''],
      ['A triangle with all three sides equal is called…', ['Equilateral', 'Isosceles', 'Scalene', 'Right-angled'], ''],
      ['A triangle with exactly two equal sides is called…', ['Isosceles', 'Equilateral', 'Scalene', 'Obtuse'], ''],
      ['A triangle with no equal sides is called…', ['Scalene', 'Isosceles', 'Equilateral', 'Regular'], ''],
      ['How many faces does a cube have?', ['6', '4', '8', '12'], ''],
      ['How many edges does a cube have?', ['12', '6', '8', '10'], ''],
      ['How many vertices (corners) does a cube have?', ['8', '6', '12', '4'], ''],
      ['How many lines of symmetry does a square have?', ['4', '2', '1', '8'], 'Two through the middles of the sides and two along the diagonals.'],
      ['How many lines of symmetry does a rectangle (that is not a square) have?', ['2', '4', '1', '0'], ''],
      ['An angle greater than 180° but less than 360° is called…', ['A reflex angle', 'An obtuse angle', 'A straight angle', 'An acute angle'], ''],
    ],
    gen(g, lv = 2) {
      if (lv === 3) {
        if (Math.random() < 0.5) { const top = rnd(20, 140); if ((180 - top) % 2) return this.gen(0, lv); const base = (180 - top) / 2; return { q: `An isosceles triangle has a top angle of ${top}°. What is each of its two equal base angles?`, a: base + '°', w: pad(base, [180 - top, top, 90 - top / 2 + 10].filter((x) => x > 0), { min: 1 }).map((x) => x + '°'), e: `(180° − ${top}°) ÷ 2 = ${base}°` }; }
        const a = rnd(20, 70); const b = rnd(20, 70); const c = rnd(20, 70); const d = 360 - a - b - c; return { q: `Three angles at a point are ${a}°, ${b}° and ${c}°. Find the fourth angle.`, a: d + '°', w: pad(d, [180 - a - b - c, d + 10, d - 10].filter((x) => x > 0), { min: 1 }).map((x) => x + '°'), e: `Angles at a point add up to 360°: 360° − ${a}° − ${b}° − ${c}° = ${d}°` };
      }
      if (Math.random() < 0.5) { const a = rnd(20, 80); const b = rnd(20, 150 - a); const c = 180 - a - b; return { q: `Two angles of a triangle are ${a}° and ${b}°. Find the third angle.`, a: c + '°', w: near(c, { min: 1, extra: [360 - a - b, 90 - a].filter((x) => x > 0 && x !== c) }).map((x) => x + '°'), e: `180° − ${a}° − ${b}° = ${c}°` }; }
      const a = rnd(15, 165); return { q: `Two angles on a straight line add up to 180°. One is ${a}°. What is the other?`, a: 180 - a + '°', w: near(180 - a, { min: 1, extra: [360 - a, Math.abs(90 - a)].filter((x) => x > 0 && x !== 180 - a) }).map((x) => x + '°'), e: `180° − ${a}° = ${180 - a}°` };
    },
    groups: { 'Acute (less than 90°)': ['30°', '45°', '60°', '15°', '89°', '72°'], 'Obtuse (90°–180°)': ['120°', '135°', '91°', '150°', '170°', '100°'], 'Reflex (over 180°)': ['200°', '270°', '300°', '190°', '350°', '225°'] },
  },
  {
    id: 'percent', title: 'Decimals & Percentages', icon: '💯', grades: [5, 8],
    learn: 'Per cent means “out of 100”. 25% = 25/100 = 1/4 = 0.25. To find 20% of 300: 300 × 20 ÷ 100 = 60.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const p = pick([10, 20, 25, 40, 50]); const old = pick([200, 400, 800, 1200, 1500, 2000, 4000]); const up = Math.random() < 0.5; const nw = up ? old + (old * p) / 100 : old - (old * p) / 100; return { q: `The price of a bag of garri changed from ₦${N(old)} to ₦${N(nw)}. What is the percentage ${up ? 'increase' : 'decrease'}?`, a: p + '%', w: pad(p, [Math.round(((nw - old) / nw) * 100) === p ? p + 5 : Math.abs(Math.round(((nw - old) / nw) * 100)), p * 2, p + 10], { min: 1 }).map((x) => x + '%'), e: `Change = ₦${N(Math.abs(nw - old))}; ${N(Math.abs(nw - old))} ÷ ${N(old)} × 100 = ${p}%` }; }
        if (t === 1) { const p = pick([10, 20, 25, 50]); const orig = pick([400, 800, 1000, 1200, 2000, 4000]); const sale = orig - (orig * p) / 100; return { q: `After a ${p}% discount, a shirt costs ₦${N(sale)}. What was the price before the discount?`, a: '₦' + N(orig), w: pad(orig, [sale + (sale * p) / 100, sale + p, orig + (orig * p) / 100].filter((x) => Number.isInteger(x)), { min: 1, step: 50 }).map((x) => '₦' + N(x)), e: `₦${N(sale)} is ${100 - p}% of the price, so 1% = ₦${N(sale / (100 - p))} and 100% = ₦${N(orig)}` }; }
        const a = rnd(11, 99); const b = rnd(2, 9); const v = (a * b) / 10; return { q: `${(a / 10).toFixed(1)} × ${(b / 10).toFixed(1)} = ?`, a: (v / 10).toFixed(2), w: [(v).toFixed(1), (v / 100).toFixed(3), ((a * b + 10) / 100).toFixed(2)], e: `${a} × ${b} = ${a * b}; there are 2 decimal places in the question, so the answer is ${(v / 10).toFixed(2)}` };
      }
      const t = rnd(0, 2);
      if (t === 0) {
        const p = pick([5, 10, 20, 25, 50, 75, 15, 40]); const base = pick([20, 40, 60, 80, 100, 120, 200, 400, 500, 800, 1000]);
        const ans = (base * p) / 100;
        if (!Number.isInteger(ans)) return this.gen();
        return { q: `What is ${p}% of ${N(base)}?`, a: N(ans), w: near(ans, { min: 1, extra: [ans * 2, base - ans, p].filter((x) => x !== ans) }).map(N), e: `${N(base)} × ${p} ÷ 100 = ${N(ans)}` };
      }
      if (t === 1) {
        const [f, pc] = pick([['1/2', 50], ['1/4', 25], ['3/4', 75], ['1/5', 20], ['2/5', 40], ['3/5', 60], ['1/10', 10], ['7/10', 70], ['1/20', 5], ['9/20', 45], ['3/25', 12], ['1/8', 12.5]]);
        return { q: `Write ${f} as a percentage.`, a: pc + '%', w: near(pc, { min: 1, spread: 15, step: 5, extra: [pc * 2].filter((x) => x <= 100) }).map((x) => x + '%'), e: `${f} × 100% = ${pc}%` };
      }
      const a = rnd(1, 89); const b = rnd(1, 99 - a);
      const show = (h) => (h / 100).toFixed(2);
      return { q: `${show(a)} + ${show(b)} = ?`, a: show(a + b), w: [show(a + b + 10), show(a + b + 1), show(a + b > 1 ? a + b - 1 : a + b + 2)], e: `Line up the decimal points: ${show(a)} + ${show(b)} = ${show(a + b)}` };
    },
    pairs: [['50%', '1/2'], ['25%', '1/4'], ['75%', '3/4'], ['10%', '1/10'], ['20%', '1/5'], ['0.5', '5/10'], ['0.25', '25/100'], ['100%', 'The whole']],
  },
  // ----------------------- JSS -----------------------
  {
    id: 'bases', title: 'Number Bases', icon: '💻', grades: [7, 8],
    learn: 'In base 2 (binary) the place values are 1, 2, 4, 8, 16… So 1011₂ = 8 + 0 + 2 + 1 = 11. To change base 10 to base 2, keep dividing by 2 and read the remainders from the bottom up.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const n = rnd(64, 255); const bin = n.toString(2); return { q: `Convert ${bin}${sub(2)} to base 10.`, a: n, w: pad(n, [n + 2, n - 2, n + 16, n - 32], { min: 1 }), e: `${bin.split('').map((d, i) => (d === '1' ? 2 ** (bin.length - 1 - i) : null)).filter((x) => x).join(' + ')} = ${n}` }; }
        if (t === 1) { const a = rnd(5, 30); const b = rnd(3, 30); const s = a + b; return { q: `Add in base 2: ${a.toString(2)}${sub(2)} + ${b.toString(2)}${sub(2)}`, a: s.toString(2) + sub(2), w: pad(s, [s + 1, s - 1, s + 2, s ^ 1], { min: 1 }).map((x) => x.toString(2) + sub(2)), e: `${a} + ${b} = ${s} = ${s.toString(2)}${sub(2)}` }; }
        const bs = pick([3, 4, 5, 8]); const n = rnd(bs * bs, bs ** 3 - 1); const rep = n.toString(bs); return { q: `Convert ${n} (base ten) to base ${bs}.`, a: rep + sub(bs), w: pad(n, [n + 1, n - 1, n + bs, n - bs], { min: 1 }).map((x) => x.toString(bs) + sub(bs)), e: `Divide by ${bs} repeatedly and read the remainders upwards: ${n} = ${rep}${sub(bs)}` };
      }
      const t = rnd(0, 2);
      if (t === 0) {
        const n = rnd(5, 63); const bin = n.toString(2);
        return { q: `Convert ${bin}${sub(2)} to base 10.`, a: n, w: near(n, { min: 1, extra: [Number(bin) % 1000, n + 2, n - 2].filter((x) => x !== n && x > 0) }), e: `${bin.split('').map((d, i) => `${d}×${2 ** (bin.length - 1 - i)}`).join(' + ')} = ${n}` };
      }
      if (t === 1) {
        const n = rnd(5, 40); const bin = n.toString(2);
        const ws = near(n, { min: 2, spread: 4 }).map((x) => x.toString(2) + sub(2));
        return { q: `Convert ${n} (base ten) to base 2.`, a: bin + sub(2), w: ws, e: `Divide by 2 repeatedly and read remainders upwards: ${n} = ${bin}${sub(2)}` };
      }
      const b = rnd(3, 8); const d1 = rnd(1, b - 1); const d0 = rnd(0, b - 1); const v = d1 * b + d0;
      return { q: `Convert ${d1}${d0}${sub(b)} to base 10.`, a: v, w: near(v, { min: 1, extra: [d1 * 10 + d0, d1 + d0].filter((x) => x !== v) }), e: `${d1} × ${b} + ${d0} × 1 = ${v}` };
    },
    words: [['BINARY', 'Base 2 number system'], ['BASE', 'The number of digits a number system uses'], ['DIGIT', 'A single symbol like 0 to 9'], ['DECIMAL', 'Base 10 number system']],
  },
  {
    id: 'directed', title: 'Directed Numbers', icon: '🌡️', grades: [7, 8],
    learn: 'On the number line, positive numbers are to the right of zero and negative numbers to the left. Subtracting a negative is like adding: 5 − (−3) = 8. Negative × negative = positive.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const P = (n) => (n < 0 ? `(${plain(n)})` : plain(n));
        if (Math.random() < 0.5) { const a = rnd(-20, 20) || 7; const b = rnd(-15, -1); const c = rnd(-15, 15) || -4; const v = a - b + c; return { q: `${P(a)} − ${P(b)} + ${P(c)} = ?`, a: plain(v), w: pad(v, [a + b + c, a - b - c, -v, v + 2]).map(plain), e: `${plain(a)} + ${plain(-b)} + ${P(c)} = ${plain(v)}`, big: true }; }
        const y = rnd(2, 9) * (Math.random() < 0.5 ? -1 : 1); const q2 = rnd(2, 9) * (Math.random() < 0.5 ? -1 : 1); const x = y * q2; return { q: `${P(x)} ÷ ${P(y)} = ?`, a: plain(q2), w: pad(q2, [-q2, q2 + 1, q2 - 1, x + y]).map(plain), e: `${Math.sign(x) === Math.sign(y) ? 'Same signs give a positive' : 'Different signs give a negative'}: ${plain(q2)}`, big: true };
      }
      const a = rnd(-15, 15) || 4; const b = rnd(-12, 12) || -3; const t = rnd(0, 2);
      const P = (n) => (n < 0 ? `(${plain(n)})` : plain(n));
      if (t === 0) return { q: `${P(a)} + ${P(b)} = ?`, a: plain(a + b), w: near(a + b, { extra: [a - b, -(a + b), Math.abs(a) + Math.abs(b)].filter((x) => x !== a + b) }).map(plain), e: `${P(a)} + ${P(b)} = ${plain(a + b)}`, big: true };
      if (t === 1) return { q: `${P(a)} − ${P(b)} = ?`, a: plain(a - b), w: near(a - b, { extra: [a + b, b - a].filter((x) => x !== a - b) }).map(plain), e: `Subtracting ${P(b)} is the same as adding ${plain(-b)}: ${plain(a)} + ${P(-b)} = ${plain(a - b)}`, big: true };
      const x = rnd(-9, 9) || -2; const y = rnd(-9, 9) || -5;
      return { q: `${P(x)} × ${P(y)} = ?`, a: plain(x * y), w: near(x * y, { extra: [-(x * y), x + y].filter((v) => v !== x * y) }).map(plain), e: `${x * y >= 0 ? 'Same signs give a positive' : 'Different signs give a negative'}: ${plain(x * y)}`, big: true };
    },
  },
  {
    id: 'algebra', title: 'Algebraic Expressions', icon: '🔤', grades: [7, 9],
    learn: 'Only like terms can be added: 3x + 5x = 8x, but 3x + 5y stays as it is. To expand 3(x + 4), multiply each term inside the bracket by 3: 3x + 12.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const v = pick(['x', 'y', 'a', 'm']); const a = rnd(2, 6); const b = rnd(1, 9); const c = rnd(2, 5); const d = rnd(1, 9);
        const co = a - c; const k = a * b + c * d; const ans = `${co === 1 ? '' : co === -1 ? '−' : plain(co)}${co === 0 ? '' : v}${co === 0 ? plain(k) : ' + ' + k}`;
        if (co === 0) return this.gen(0, lv);
        return { q: `Expand and simplify: ${a}(${v} + ${b}) − ${c}(${v} − ${d})`, a: ans, w: [...new Set([`${co === 1 ? '' : plain(co)}${v} + ${a * b - c * d}`, `${a + c}${v} + ${k}`, `${co === 1 ? '' : plain(co)}${v} + ${a * b + d}`, `${co === 1 ? '' : plain(co)}${v} − ${k}`])].filter((x) => x !== ans).slice(0, 3), e: `${a}${v} + ${a * b} − ${c}${v} + ${c * d} = ${ans}. (−${c} × −${d} = +${c * d})` };
      }
      const t = rnd(0, 3); const v = pick(['x', 'y', 'a', 'm', 'p']);
      if (t === 0) { const a = rnd(2, 12); const b = rnd(2, 12); return { q: `Simplify: ${a}${v} + ${b}${v}`, a: `${a + b}${v}`, w: [a * b !== a + b && a * b !== a + b + 1 ? `${a * b}${v}` : `${a + b - 1}${v}`, `${a + b}${v}²`, `${a + b + 1}${v}`], e: `Add the coefficients: ${a} + ${b} = ${a + b}` }; }
      if (t === 1) { const a = rnd(6, 15); const b = rnd(1, a - 1); const d = a - b; return { q: `Simplify: ${a}${v} − ${b}${v}`, a: d === 1 ? v : `${d}${v}`, w: [`${a + b}${v}`, `${d + 1}${v}`, d === 1 ? `1${v}²` : `${d}`].filter((x) => x !== (d === 1 ? v : `${d}${v}`)), e: `${a} − ${b} = ${d}` }; }
      if (t === 2) { const k = rnd(2, 9); const c = rnd(1, 12); return { q: `Expand: ${k}(${v} + ${c})`, a: `${k}${v} + ${k * c}`, w: [`${k}${v} + ${c}`, `${v} + ${k * c}`, `${k}${v} + ${k * c + k}`], e: `${k} × ${v} = ${k}${v} and ${k} × ${c} = ${k * c}` }; }
      const a = rnd(2, 9); const b = rnd(2, 9); const c = rnd(1, 8); const d = rnd(1, 8);
      return { q: `Simplify: ${a}x + ${c}y + ${b}x + ${d}y`, a: `${a + b}x + ${c + d}y`, w: [...new Set([`${a + b + c + d}xy`, `${a + c}x + ${b + d}y`, `${a + b}x + ${c * d}y`, `${a + b + 1}x + ${c + d}y`, `${a + b}x + ${c + d + 1}y`])].filter((x) => x !== `${a + b}x + ${c + d}y`).slice(0, 3), e: `Collect like terms: (${a} + ${b})x + (${c} + ${d})y` };
    },
    words: [['VARIABLE', 'A letter that stands for a number'], ['EXPAND', 'To remove brackets by multiplying'], ['COEFFICIENT', 'The number in front of a letter, e.g. 5 in 5x'], ['EQUATION', 'A statement that two things are equal']],
  },
  {
    id: 'equations', title: 'Linear Equations', icon: '⚖️', grades: [7, 10],
    learn: 'Do the same thing to both sides to keep the balance. 3x + 4 = 19 → subtract 4: 3x = 15 → divide by 3: x = 5.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const x = rnd(-6, 12) || 5; let a; let c; do { a = rnd(3, 9); c = rnd(1, 8); } while (a === c);
        const b = rnd(-12, 15); const d = a * x + b - c * x;
        const ws = pad(x, [x + 1, -x, x - 2, x + 3]).map((v) => `x = ${plain(v)}`);
        return { q: `Solve: ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}`, a: `x = ${plain(x)}`, w: ws, e: `Collect x terms: ${a}x − ${c}x = ${plain(d)} − ${b < 0 ? `(${plain(b)})` : b} → ${plain(a - c)}x = ${plain(d - b)} → x = ${plain(x)}` };
      }
      if (lv === 1) g = 7;
      const x = g === 7 ? rnd(1, 12) : rnd(-8, 12) || 3; const a = rnd(2, 9); const b = rnd(1, 20); const t = rnd(0, g >= 9 ? 2 : 1);
      const ws = near(x, { spread: 4, extra: [x + 1, -x].filter((v) => v !== x) }).map((v) => `x = ${plain(v)}`);
      if (t === 0) return { q: `Solve: ${a}x + ${b} = ${plain(a * x + b)}`, a: `x = ${plain(x)}`, w: ws, e: `${a}x = ${plain(a * x + b)} − ${b} = ${plain(a * x)}, so x = ${plain(a * x)} ÷ ${a} = ${plain(x)}` };
      if (t === 1) return { q: `Solve: ${a}x − ${b} = ${plain(a * x - b)}`, a: `x = ${plain(x)}`, w: ws, e: `${a}x = ${plain(a * x - b)} + ${b} = ${plain(a * x)}, so x = ${plain(x)}` };
      const c = rnd(1, 9);
      return { q: `Solve: ${a}(x + ${c}) = ${plain(a * (x + c))}`, a: `x = ${plain(x)}`, w: ws, e: `Divide by ${a}: x + ${c} = ${plain(x + c)}, so x = ${plain(x)}` };
    },
  },
  {
    id: 'ratio', title: 'Ratio & Proportion', icon: '🍰', grades: [7, 9],
    learn: 'To share ₦600 in the ratio 1 : 2, add the parts (1 + 2 = 3), divide (600 ÷ 3 = 200), then multiply: ₦200 and ₦400.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const [a, b, c] = shuffle([1, 2, 3, 4, 5]).slice(0, 3); const unit = rnd(2, 15) * 100; const tot = (a + b + c) * unit; const [n1, n2, n3] = shuffle(NAMES).slice(0, 3);
        const pickI = rnd(0, 2); const nm = [n1, n2, n3][pickI]; const share = [a, b, c][pickI] * unit;
        return { q: `₦${N(tot)} is shared among ${n1}, ${n2} and ${n3} in the ratio ${a} : ${b} : ${c}. How much does ${nm} get?`, a: '₦' + N(share), w: pad(share, [tot / 3, ...[a, b, c].filter((_, i) => i !== pickI).map((x) => x * unit), share + unit].filter((x) => Number.isInteger(x)), { min: 1, step: 50 }).map((x) => '₦' + N(x)), e: `${a} + ${b} + ${c} = ${a + b + c} parts; ₦${N(tot)} ÷ ${a + b + c} = ₦${N(unit)} per part; ${nm}: ${[a, b, c][pickI]} × ₦${N(unit)} = ₦${N(share)}` };
      }
      if (Math.random() < 0.4) {
        let a; let b; do { a = rnd(1, 7); b = rnd(1, 9); } while (gcd(a, b) !== 1 || a === b);
        const k = rnd(2, 9);
        return { q: `Simplify the ratio ${a * k} : ${b * k}`, a: `${a} : ${b}`, w: [`${b} : ${a}`, `${a + 1} : ${b}`, `${a} : ${b + 1}`], e: `Divide both by ${k}.` };
      }
      let a; let b; do { a = rnd(1, 5); b = rnd(2, 7); } while (gcd(a, b) !== 1 || a === b);
      const unit = rnd(2, 20) * 50; const total = (a + b) * unit;
      const [n1, n2] = shuffle(NAMES).slice(0, 2);
      const big = Math.max(a, b) * unit; const small = Math.min(a, b) * unit;
      return { q: `₦${N(total)} is shared between ${n1} and ${n2} in the ratio ${a} : ${b}. How much is the larger share?`, a: '₦' + N(big), w: [small, total / 2, big + unit].filter((x) => x !== big).map((x) => '₦' + N(x)).slice(0, 3), e: `${a} + ${b} = ${a + b} parts. ₦${N(total)} ÷ ${a + b} = ₦${N(unit)} per part. Larger share = ${Math.max(a, b)} × ₦${N(unit)} = ₦${N(big)}` };
    },
  },
  {
    id: 'angles2', title: 'Angles & Polygons', icon: '🔷', grades: [7, 9],
    learn: 'Sum of interior angles of an n-sided polygon = (n − 2) × 180°. Each exterior angle of a regular polygon = 360° ÷ n. Complementary angles add to 90°; supplementary angles add to 180°.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); const ext = 360 / n; const int = 180 - ext;
        if (Math.random() < 0.5) return { q: `Each interior angle of a regular polygon is ${int}°. How many sides does it have?`, a: n, w: pad(n, [n + 1, n - 1, n + 2, Math.round(int / 10)], { min: 3 }), e: `Exterior angle = 180° − ${int}° = ${ext}°; sides = 360° ÷ ${ext}° = ${n}` };
        return { q: `Each exterior angle of a regular polygon is ${ext}°. How many sides does it have?`, a: n, w: pad(n, [n + 1, n - 1, n * 2, Math.round(180 / ext)].filter((x) => x !== n), { min: 3 }), e: `360° ÷ ${ext}° = ${n} sides` };
      }
      const t = rnd(0, 3);
      const names = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
      if (t === 0) { const n = pick([5, 6, 7, 8, 9, 10]); const s = (n - 2) * 180; return { q: `What is the sum of the interior angles of a ${names[n]} (${n} sides)?`, a: N(s) + '°', w: [n * 180, (n - 1) * 180, 360].filter((x) => x !== s).map((x) => N(x) + '°'), e: `(${n} − 2) × 180° = ${N(s)}°` }; }
      if (t === 1) { const n = pick([5, 6, 8, 9, 10, 12]); const e = 360 / n; return { q: `Find each interior angle of a regular ${names[n]}.`, a: 180 - e + '°', w: near(180 - e, { min: 1, spread: 20, extra: [e, (n - 2) * 180].filter((x) => x !== 180 - e) }).map((x) => x + '°'), e: `Exterior angle = 360° ÷ ${n} = ${e}°, so interior = 180° − ${e}° = ${180 - e}°` }; }
      if (t === 2) { const a = rnd(10, 80); return { q: `Find the complement of ${a}°.`, a: 90 - a + '°', w: [180 - a, 360 - a, Math.abs(90 - a) + 10].filter((x) => x !== 90 - a).map((x) => x + '°'), e: `Complementary angles add up to 90°: 90° − ${a}° = ${90 - a}°` }; }
      const a = rnd(10, 170); return { q: `Find the supplement of ${a}°.`, a: 180 - a + '°', w: [90 - a, 360 - a, 180 - a + 10].filter((x) => x > 0 && x !== 180 - a).map((x) => x + '°').concat([`${180 - a + 20}°`]).slice(0, 3), e: `Supplementary angles add up to 180°: 180° − ${a}° = ${180 - a}°` };
    },
    words: [['POLYGON', 'A closed flat shape with straight sides'], ['VERTEX', 'A corner where two sides meet'], ['PARALLEL', 'Lines that never meet'], ['DIAGONAL', 'A line joining opposite corners']],
  },
  {
    id: 'mensuration', title: 'Area of Triangles & Circles', icon: '⭕', grades: [7, 9],
    learn: 'Area of a triangle = ½ × base × height. Using π = 22/7: circumference of a circle = 2πr, area = πr².',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const r = 7 * rnd(1, 4); const C = (2 * 22 * r) / 7; return { q: `The circumference of a circle is ${C} cm. Find its radius. (Take π = 22/7)`, a: r + ' cm', w: pad(r, [r * 2, C / 2, r + 7], { min: 1 }).map((x) => x + ' cm'), e: `r = C ÷ 2π = ${C} ÷ (2 × 22/7) = ${r} cm` }; }
        if (t === 1) { const a = rnd(3, 12); const b = a + rnd(2, 10); const hh = rnd(2, 10) * 2; const A = ((a + b) * hh) / 2; return { q: `A trapezium has parallel sides ${a} cm and ${b} cm, and a height of ${hh} cm. Find its area.`, a: A + ' cm²', w: pad(A, [(a + b) * hh, a * b, A + hh], { min: 1 }).map((x) => x + ' cm²'), e: `½ × (${a} + ${b}) × ${hh} = ${A} cm²` }; }
        const r = 7 * rnd(1, 2); const hh = rnd(2, 10); const V = (22 * r * r * hh) / 7; return { q: `Find the volume of a cylinder with radius ${r} cm and height ${hh} cm. (Take π = 22/7)`, a: N(V) + ' cm³', w: pad(V, [(2 * 22 * r * hh) / 7, V / 2, V + 22 * r], { min: 1 }).map((x) => N(x) + ' cm³'), e: `V = πr²h = 22/7 × ${r} × ${r} × ${hh} = ${N(V)} cm³` };
      }
      const t = rnd(0, 2);
      if (t === 0) { const b = rnd(2, 12) * 2; const hgt = rnd(3, 15); const A = (b * hgt) / 2; return { q: `Find the area of a triangle with base ${b} cm and height ${hgt} cm.`, a: A + ' cm²', w: pad(A, [b * hgt, A + b, b + hgt], { min: 1 }).map((x) => x + ' cm²'), e: `½ × ${b} × ${hgt} = ${A} cm²` }; }
      const r = 7 * rnd(1, 3);
      if (t === 1) { const C = 2 * 22 * r / 7; return { q: `Find the circumference of a circle of radius ${r} cm. (Take π = 22/7)`, a: C + ' cm', w: [C / 2, 22 * r * r / 7, C + 7].map((x) => x + ' cm'), e: `2 × 22/7 × ${r} = ${C} cm` }; }
      const A = (22 * r * r) / 7; return { q: `Find the area of a circle of radius ${r} cm. (Take π = 22/7)`, a: A + ' cm²', w: [2 * 22 * r / 7, A / 2, A + 22].map((x) => x + ' cm²'), e: `22/7 × ${r} × ${r} = ${A} cm²` };
    },
  },
  {
    id: 'indices', title: 'Indices & Standard Form', icon: '⚡', grades: [8, 10],
    learn: 'aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ, a⁰ = 1. Standard form is A × 10ⁿ where 1 ≤ A < 10, e.g. 45,000 = 4.5 × 10⁴.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const [b, e, v] = pick([[2, 3, '1/8'], [3, 2, '1/9'], [5, 2, '1/25'], [4, 3, '1/64'], [10, 2, '1/100'], [2, 5, '1/32']]); return { q: `Evaluate ${b}${sup(-e)}`, a: v, w: [plain(-(b ** e)), plain(-b * e), `1/${b * e}`].filter((x) => x !== v), e: `A negative power means 1 over: ${b}${sup(-e)} = 1/${b}${sup(e)} = ${v}` }; }
        if (t === 1) { const [expr, v, how] = pick([['8^(2/3)', 4, 'cube root of 8 is 2, and 2² = 4'], ['27^(2/3)', 9, 'cube root of 27 is 3, and 3² = 9'], ['16^(3/4)', 8, 'fourth root of 16 is 2, and 2³ = 8'], ['25^(3/2)', 125, 'square root of 25 is 5, and 5³ = 125'], ['4^(5/2)', 32, 'square root of 4 is 2, and 2⁵ = 32'], ['32^(2/5)', 4, 'fifth root of 32 is 2, and 2² = 4'], ['64^(2/3)', 16, 'cube root of 64 is 4, and 4² = 16']]); return { q: `Evaluate ${expr}`, a: v, w: pad(v, [v * 2, v / 2, v + 1, v * v].filter(Number.isInteger), { min: 1 }), e: `The bottom of the fraction is the root, the top is the power: ${how}.` }; }
        const A = rnd(11, 99); const e = rnd(2, 5); const num = (A / 10 ** (e + 1)).toFixed(e + 1); const s = (x, y) => `${(x / 10).toFixed(1)} × 10${sup(y)}`;
        return { q: `Write ${num} in standard form.`, a: s(A, -e), w: [s(A, e), s(A, -e - 1), s(A, -e + 1)], e: `Move the decimal point ${e} places to the right, so the power is −${e}: ${s(A, -e)}` };
      }
      const t = rnd(0, 4);
      if (t === 0) { const b = pick([2, 3, 5, 10]); const e = b === 2 ? rnd(3, 8) : b === 3 ? rnd(2, 5) : rnd(2, 4); const v = b ** e; return { q: `Evaluate ${b}${sup(e)}`, a: N(v), w: pad(v, [b * e, b ** (e - 1), b ** (e + 1)], { min: 1 }).map(N), e: `${Array(e).fill(b).join(' × ')} = ${N(v)}` }; }
      const m = rnd(2, 7); const n = rnd(2, 6); const v = pick(['x', 'a', 'y']);
      if (t === 1) return { q: `Simplify ${v}${sup(m)} × ${v}${sup(n)}`, a: v + sup(m + n), w: [...new Set([v + sup(m * n), v + sup(m + n + 1), `2${v}${sup(m + n)}`, v + sup(m + n - 1)])].filter((x) => x !== v + sup(m + n)).slice(0, 3), e: `Add the powers: ${m} + ${n} = ${m + n}` };
      if (t === 2) { const big = m + n; return { q: `Simplify ${v}${sup(big)} ÷ ${v}${sup(n)}`, a: v + sup(m), w: [...new Set([v + sup(big + n), v + sup(big * n), v + sup(m + 1)])].filter((x) => x !== v + sup(m)), e: `Subtract the powers: ${big} − ${n} = ${m}` }; }
      if (t === 3) return { q: `Simplify (${v}${sup(m)})${sup(n)}`, a: v + sup(m * n), w: [...new Set([v + sup(m + n), v + sup(m * n + 1), `${n}${v}${sup(m)}`, v + sup(m * n - 1)])].filter((x) => x !== v + sup(m * n)).slice(0, 3), e: `Multiply the powers: ${m} × ${n} = ${m * n}` };
      const A = rnd(11, 99); const e = rnd(2, 6); const num = A * 10 ** (e - 1);
      const s = (x, y) => `${(x / 10).toFixed(1)} × 10${sup(y)}`;
      return { q: `Write ${N(num)} in standard form.`, a: s(A, e), w: [s(A, e - 1), s(A, e + 1), s(A, e + 2)], e: `Move the decimal point ${e} places: ${N(num)} = ${s(A, e)}` };
    },
  },
  {
    id: 'interest', title: 'Simple Interest', icon: '🏦', grades: [8, 10],
    learn: 'Simple Interest I = (P × R × T) ÷ 100, where P = principal (money saved or borrowed), R = rate per cent per year, T = time in years. Amount = P + I.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const P = pick([5000, 10000, 20000, 25000, 40000, 50000]); const R = rnd(2, 12); const T = rnd(2, 6); const I = (P * R * T) / 100;
        if (Math.random() < 0.5) return { q: `₦${N(P)} earns ₦${N(I)} simple interest in ${T} years. What is the rate per annum?`, a: R + '%', w: pad(R, [R + 1, R - 1, R * T, R + 2].filter((x) => x !== R), { min: 1 }).map((x) => x + '%'), e: `R = (100 × I) ÷ (P × T) = (100 × ${N(I)}) ÷ (${N(P)} × ${T}) = ${R}%` };
        return { q: `How many years will it take ₦${N(P)} to earn ₦${N(I)} simple interest at ${R}% per annum?`, a: `${T} years`, w: pad(T, [T + 1, T - 1, T + 2], { min: 1 }).map((x) => `${x} year${x > 1 ? 's' : ''}`), e: `T = (100 × I) ÷ (P × R) = (100 × ${N(I)}) ÷ (${N(P)} × ${R}) = ${T}` };
      }
      const P = pick([5000, 10000, 20000, 25000, 40000, 50000, 100000]); const R = rnd(2, 15); const T = rnd(1, 5);
      const I = (P * R * T) / 100;
      if (Math.random() < 0.6) return { q: `Find the simple interest on ₦${N(P)} at ${R}% per annum for ${T} year${T > 1 ? 's' : ''}.`, a: '₦' + N(I), w: pad(I, [P * R / 100, I * 2, I + P, I + 500], { min: 1, step: 50 }).map((x) => '₦' + N(x)), e: `I = (${N(P)} × ${R} × ${T}) ÷ 100 = ₦${N(I)}` };
      return { q: `₦${N(P)} is saved at ${R}% simple interest per annum for ${T} year${T > 1 ? 's' : ''}. What is the total amount at the end?`, a: '₦' + N(P + I), w: pad(P + I, [I, P + I / 2, P + I + 1000, P], { min: 1, step: 50 }).map((x) => '₦' + N(x)), e: `I = ₦${N(I)}; Amount = ₦${N(P)} + ₦${N(I)} = ₦${N(P + I)}` };
    },
    words: [['PRINCIPAL', 'The money first saved or borrowed'], ['INTEREST', 'Extra money paid for using money'], ['RATE', 'The percentage charged per year'], ['PROFIT', 'Selling price minus cost price'], ['DISCOUNT', 'A reduction in price']],
  },
  {
    id: 'stats', title: 'Statistics: Mean, Median, Mode', icon: '📊', grades: [8, 12],
    learn: 'Mean = sum ÷ number of values. Median = middle value when arranged in order. Mode = the value that appears most often. Range = highest − lowest.',
    gen(g, lv = 2) {
      if (lv === 3) {
        if (Math.random() < 0.5) { const len = pick([4, 5, 6]); const mean = rnd(8, 20); const xs = Array.from({ length: len - 1 }, () => rnd(mean - 6, mean + 6)); const miss = mean * len - xs.reduce((a, b) => a + b, 0); if (miss < 1) return this.gen(0, lv); return { q: `The mean of ${len} numbers is ${mean}. ${len - 1} of them are ${xs.join(', ')}. What is the other number?`, a: miss, w: pad(miss, [mean, miss + len, miss - 1, Math.round(xs.reduce((a, b) => a + b, 0) / (len - 1))], { min: 0 }), e: `Total = ${mean} × ${len} = ${mean * len}; known sum = ${xs.reduce((a, b) => a + b, 0)}; missing = ${miss}` }; }
        const vals = shuffle([1, 2, 3, 4, 5]).slice(0, 4).sort((a, b) => a - b); const fs = vals.map(() => rnd(1, 6)); const n = fs.reduce((a, b) => a + b, 0); const sum = vals.reduce((a, v, i) => a + v * fs[i], 0);
        if (sum % n) return this.gen(0, lv);
        const mean = sum / n;
        return { q: `Find the mean score from this table:\nScore:      ${vals.join('   ')}\nFrequency: ${fs.join('   ')}`, a: mean, w: pad(mean, [sum / 4, n, mean + 1, mean - 1].filter((x) => Number.isInteger(x) && x !== mean), { min: 0 }), e: `Σfx = ${vals.map((v, i) => `${v}×${fs[i]}`).join(' + ')} = ${sum}; Σf = ${n}; mean = ${sum} ÷ ${n} = ${mean}` };
      }
      const t = rnd(0, 3);
      const len = pick([5, 7]);
      let xs = Array.from({ length: len }, () => rnd(1, 20));
      if (t === 0) {
        const s = xs.reduce((a, b) => a + b, 0); const fix = (len - (s % len)) % len; xs[0] += fix;
        const mean = xs.reduce((a, b) => a + b, 0) / len; const sorted = [...xs].sort((a, b) => a - b);
        return { q: `Find the mean of: ${xs.join(', ')}`, a: mean, w: near(mean, { min: 1, extra: [sorted[(len - 1) / 2], mean + 1].filter((x) => x !== mean) }), e: `Sum = ${xs.reduce((a, b) => a + b, 0)}; ${xs.reduce((a, b) => a + b, 0)} ÷ ${len} = ${mean}` };
      }
      if (t === 1) {
        const sorted = [...xs].sort((a, b) => a - b); const med = sorted[(len - 1) / 2];
        return { q: `Find the median of: ${xs.join(', ')}`, a: med, w: pad(med, [xs[(len - 1) / 2], sorted[(len - 1) / 2 + 1], sorted[(len - 1) / 2 - 1]], { min: 1 }), e: `In order: ${sorted.join(', ')}. The middle value is ${med}.` };
      }
      if (t === 2) {
        const m = rnd(2, 15); xs = shuffle([m, m, m, ...shuffle([...Array(20).keys()].map((k) => k + 1).filter((k) => k !== m)).slice(0, len - 3)]);
        return { q: `Find the mode of: ${xs.join(', ')}`, a: m, w: pad(m, shuffle(xs.filter((x) => x !== m)), { min: 1 }), e: `${m} appears 3 times, more than any other value.` };
      }
      const r = Math.max(...xs) - Math.min(...xs);
      if (r === 0) return this.gen();
      return { q: `Find the range of: ${xs.join(', ')}`, a: r, w: near(r, { min: 0, extra: [Math.max(...xs), Math.max(...xs) + Math.min(...xs)].filter((x) => x !== r) }), e: `Highest − lowest = ${Math.max(...xs)} − ${Math.min(...xs)} = ${r}` };
    },
    pairs: [['Mean', 'Sum ÷ number of values'], ['Median', 'Middle value in order'], ['Mode', 'Most frequent value'], ['Range', 'Highest − lowest'], ['Frequency', 'How often a value occurs'], ['Pie chart', 'Data shown as sectors of a circle']],
  },
  {
    id: 'pythagoras', title: 'Pythagoras’ Theorem', icon: '📐', grades: [9, 10],
    learn: 'In a right-angled triangle, hypotenuse² = (side 1)² + (side 2)². Example: sides 3 and 4 give a hypotenuse of √(9 + 16) = √25 = 5.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const [a, b, c] = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]]);
        if (Math.random() < 0.5) return { q: `A ladder ${c} m long leans against a wall. Its foot is ${a} m from the wall. How high up the wall does it reach?`, a: b + ' m', w: pad(b, [c - a, c + a, b + 1, b - 2].filter((x) => x > 0 && x !== b), { min: 1 }).map((x) => x + ' m'), e: `√(${c}² − ${a}²) = √(${c * c} − ${a * a}) = √${b * b} = ${b} m` };
        return { q: `A man walks ${a} km due east and then ${b} km due north. How far is he from his starting point?`, a: c + ' km', w: pad(c, [a + b, c + 1, Math.abs(b - a)].filter((x) => x > 0 && x !== c), { min: 1 }).map((x) => x + ' km'), e: `√(${a}² + ${b}²) = √${a * a + b * b} = ${c} km` };
      }
      const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]);
      const k = pick([1, 1, 2, 3]); const A = a * k; const B = b * k; const C = c * k;
      if (Math.random() < 0.5) return { q: `A right-angled triangle has shorter sides ${A} cm and ${B} cm. Find the hypotenuse.`, a: C + ' cm', w: [A + B, C + 1, C - 1].filter((x) => x !== C).map((x) => x + ' cm'), e: `√(${A}² + ${B}²) = √(${A * A} + ${B * B}) = √${C * C} = ${C} cm` };
      return { q: `The hypotenuse of a right-angled triangle is ${C} cm and one side is ${A} cm. Find the other side.`, a: B + ' cm', w: [C - A, B + 2, B - 1].filter((x) => x !== B && x > 0).map((x) => x + ' cm').concat([`${B + 3} cm`]).slice(0, 3), e: `√(${C}² − ${A}²) = √(${C * C} − ${A * A}) = √${B * B} = ${B} cm` };
    },
  },
  // ----------------------- SSS -----------------------
  {
    id: 'quadratic', title: 'Quadratic Equations', icon: '🧩', grades: [10, 12],
    learn: 'To solve x² − 5x + 6 = 0, factorise: (x − 2)(x − 3) = 0, so x = 2 or x = 3. Find two numbers that multiply to give c and add to give b.',
    gen(g, lv = 2) {
      if (lv === 3) {
        // (px + q)(x + r) = 0 with p = 2 or 3
        const p2 = pick([2, 3]); let q2; let r2; do { q2 = rnd(-7, 7); r2 = rnd(-6, 6); } while (!q2 || !r2 || q2 % p2 === 0);
        const A = p2; const B = p2 * r2 + q2; const C = q2 * r2;
        const eq = `${poly([[A, 'x²'], [B, 'x'], [C, '']])} = 0`; const root1 = frac(-q2, p2); const root2 = plain(-r2);
        const show = (u, v) => `x = ${u} or x = ${v}`;
        return { q: `Solve: ${eq}`, a: show(root1, root2), w: [show(frac(q2, p2), plain(r2)), show(plain(-q2), root2), show(root1, plain(r2))], e: `${eq.replace(' = 0', '')} = (${p2}x ${q2 < 0 ? '−' : '+'} ${Math.abs(q2)})(x ${r2 < 0 ? '−' : '+'} ${Math.abs(r2)}) = 0, so x = ${root1} or x = ${root2}.` };
      }
      let r1; let r2;
      do { r1 = rnd(-6, 7); r2 = rnd(-6, 7); } while (r1 === 0 || r2 === 0 || r1 === r2 || r1 === -r2);
      const b = -(r1 + r2); const c = r1 * r2;
      const eq = `${poly([[1, 'x²'], [b, 'x'], [c, '']])} = 0`;
      const show = (p, q) => { const [m, n] = [p, q].sort((x, y) => x - y); return `x = ${plain(m)} or x = ${plain(n)}`; };
      return { q: `Solve: ${eq}`, a: show(r1, r2), w: [show(-r1, -r2), show(r1, -r2), show(-r1, r2)], e: `${eq.replace(' = 0', '')} = (x ${r1 < 0 ? '+' : '−'} ${Math.abs(r1)})(x ${r2 < 0 ? '+' : '−'} ${Math.abs(r2)}) = 0, so x = ${plain(r1)} or x = ${plain(r2)}.` };
    },
  },
  {
    id: 'logs', title: 'Logarithms & Indicial Equations', icon: '🪵', grades: [10, 12],
    learn: 'log_b N = x means bˣ = N. So log₁₀ 1000 = 3 because 10³ = 1000. Laws: log(MN) = log M + log N, log(M/N) = log M − log N, log Mⁿ = n log M.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const b = pick([2, 3]); const k = rnd(2, b === 2 ? 6 : 4); const c = rnd(1, 3); const v = b ** (k + c); return { q: `Solve for x: ${b}^(x + ${c}) = ${N(v)}`, a: `x = ${k}`, w: pad(k, [k + c, k - 1, k + 1], { min: 0 }).map((x) => `x = ${x}`), e: `${N(v)} = ${b}${sup(k + c)}, so x + ${c} = ${k + c} and x = ${k}` }; }
        if (t === 1) { const [m, n, k] = pick([[200, 2, 2], [5000, 5, 3], [300, 3, 2], [8000, 8, 3], [700, 7, 2], [40000, 4, 4]]); return { q: `Evaluate log₁₀ ${N(m)} − log₁₀ ${n}`, a: String(k), w: pad(k, [k + 1, k - 1, k + 2], { min: 0 }).map(String), e: `log₁₀ ${N(m)} − log₁₀ ${n} = log₁₀ (${N(m)} ÷ ${n}) = log₁₀ ${N(m / n)} = ${k}` }; }
        const [b, v, k] = pick([[2, '1/8', -3], [3, '1/9', -2], [5, '1/25', -2], [2, '1/16', -4], [10, '0.001', -3], [4, '1/64', -3]]); return { q: `Evaluate log${sub(b)} (${v})`, a: plain(k), w: pad(k, [-k, k - 1, k + 1]).map(plain), e: `${v} = ${b}${sup(k)}, so the answer is ${plain(k)}` };
      }
      const t = rnd(0, 2);
      if (t === 0) { const b = pick([2, 3, 5, 10]); const k = b === 2 ? rnd(2, 7) : b === 10 ? rnd(-3, 5) : rnd(2, 4); const v = b ** k; const vs = k < 0 ? String(v.toFixed(-k)) : N(v); return { q: `Evaluate log${sub(b)} ${vs}`, a: plain(k), w: near(k, { spread: 2, extra: [-k, k * 2].filter((x) => x !== k) }).map(plain), e: `${b}${sup(k)} = ${vs}, so log${sub(b)} ${vs} = ${plain(k)}` }; }
      if (t === 1) { const b = pick([2, 3, 5]); const k = b === 2 ? rnd(2, 7) : rnd(2, 4); const v = b ** k; return { q: `Solve for x: ${b}ˣ = ${N(v)}`, a: `x = ${k}`, w: near(k, { min: 0, spread: 2, extra: [v / b] }).map((x) => `x = ${x}`), e: `${N(v)} = ${b}${sup(k)}, so x = ${k}` }; }
      const [m, n, k] = pick([[2, 5, 1], [4, 25, 2], [20, 5, 2], [25, 40, 3], [50, 2, 2], [125, 8, 3], [8, 125, 3], [200, 50, 4]]);
      return { q: `Evaluate log₁₀ ${m} + log₁₀ ${n}`, a: String(k), w: near(k, { min: 0, spread: 2, extra: [k + 1] }).map(String), e: `log₁₀ ${m} + log₁₀ ${n} = log₁₀ (${m} × ${n}) = log₁₀ ${N(m * n)} = ${k}` };
    },
  },
  {
    id: 'sequences', title: 'Sequences (AP & GP)', icon: '🔁', grades: [10, 12],
    learn: 'Arithmetic Progression (AP): nth term = a + (n − 1)d, sum Sₙ = n/2 [2a + (n − 1)d]. Geometric Progression (GP): nth term = arⁿ⁻¹.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2);
        if (t === 0) { const a = rnd(-5, 10); const d = rnd(2, 6); const n = rnd(10, 30); const L = a + (n - 1) * d; return { q: `How many terms are in the AP: ${plain(a)}, ${plain(a + d)}, ${plain(a + 2 * d)}, …, ${plain(L)}?`, a: n, w: pad(n, [n - 1, n + 1, Math.round((L - a) / d)].filter((x) => x !== n), { min: 2 }), e: `${plain(L)} = ${plain(a)} + (n − 1) × ${d} → n − 1 = ${n - 1} → n = ${n}` }; }
        if (t === 1) { const a = rnd(-3, 9); const d = rnd(2, 7); const p = rnd(3, 5); const q = p + rnd(3, 6); return { q: `The ${p}th term of an AP is ${plain(a + (p - 1) * d)} and the ${q}th term is ${plain(a + (q - 1) * d)}. Find the common difference.`, a: d, w: pad(d, [d + 1, d - 1, (q - p) * d, d * 2], { min: 1 }), e: `${q - p} steps of d cover ${plain(a + (q - 1) * d)} − ${plain(a + (p - 1) * d)} = ${(q - p) * d}, so d = ${d}` }; }
        const a = rnd(1, 5); const r = pick([2, 3]); const n = rnd(4, r === 2 ? 8 : 5); const S = (a * (r ** n - 1)) / (r - 1); return { q: `Find the sum of the first ${n} terms of the GP: ${a}, ${a * r}, ${a * r * r}, …`, a: N(S), w: pad(S, [a * r ** (n - 1), a * r ** n, S - a], { min: 1 }).map(N), e: `Sₙ = a(rⁿ − 1)/(r − 1) = ${a}(${r}${sup(n)} − 1)/${r - 1} = ${N(S)}` };
      }
      const t = rnd(0, 2);
      if (t === 0) { const a = rnd(-5, 12); const d = rnd(2, 7) * (Math.random() < 0.2 ? -1 : 1); const n = rnd(8, 20); const T = a + (n - 1) * d; return { q: `Find the ${n}th term of the AP: ${[0, 1, 2].map((i) => plain(a + i * d)).join(', ')}, …`, a: plain(T), w: pad(T, [a + n * d, a + (n - 2) * d, n * d]).map(plain), e: `T${sub(n)} = a + (n − 1)d = ${plain(a)} + ${n - 1} × ${plain(d)} = ${plain(T)}` }; }
      if (t === 1) { const a = rnd(1, 10); const d = rnd(1, 6); const n = rnd(5, 12); const S = (n * (2 * a + (n - 1) * d)) / 2; return { q: `Find the sum of the first ${n} terms of the AP: ${a}, ${a + d}, ${a + 2 * d}, …`, a: N(S), w: pad(S, [S + d * n, a + (n - 1) * d, S - a], { min: 1 }).map(N), e: `Sₙ = n/2 [2a + (n − 1)d] = ${n}/2 × [${2 * a} + ${(n - 1) * d}] = ${N(S)}` }; }
      const a = rnd(1, 5); const r = pick([2, 3]); const n = rnd(4, r === 2 ? 8 : 6); const T = a * r ** (n - 1);
      return { q: `Find the ${n}th term of the GP: ${a}, ${a * r}, ${a * r * r}, …`, a: N(T), w: pad(T, [a * r ** n, a * r ** (n - 2), a * r * n], { min: 1 }).map(N), e: `Tₙ = arⁿ⁻¹ = ${a} × ${r}${sup(n - 1)} = ${N(T)}` };
    },
  },
  {
    id: 'sets', title: 'Sets & Venn Diagrams', icon: '⭕', grades: [10, 12],
    learn: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B). A ∪ B (union) is everything in A or B. A ∩ B (intersection) is what is in both.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const both = rnd(3, 12); const onlyA = rnd(3, 15); const onlyB = rnd(3, 15); const neither = rnd(1, 9); const total = both + onlyA + onlyB + neither;
        const [s1, s2] = pick([['Mathematics', 'English'], ['football', 'basketball'], ['Biology', 'Chemistry'], ['rice', 'beans'], ['Physics', 'Economics']]);
        if (Math.random() < 0.5) return { q: `In a class of ${total}, ${onlyA + both} like ${s1}, ${onlyB + both} like ${s2} and ${neither} like neither. How many like both?`, a: both, w: pad(both, [onlyA, neither + both, total - onlyA - onlyB, both + neither].filter((x) => x !== both), { min: 0 }), e: `At least one = ${total} − ${neither} = ${total - neither}; both = ${onlyA + both} + ${onlyB + both} − ${total - neither} = ${both}` };
        return { q: `In a class of ${total}, ${onlyA + both} like ${s1}, ${onlyB + both} like ${s2} and ${both} like both. How many like ${s1} only?`, a: onlyA, w: pad(onlyA, [onlyA + both, both, onlyB].filter((x) => x !== onlyA), { min: 0 }), e: `${s1} only = ${onlyA + both} − ${both} = ${onlyA}` };
      }
      const both = rnd(3, 12); const a = both + rnd(3, 15); const b = both + rnd(3, 15); const union = a + b - both; const total = union + rnd(0, 10);
      const [s1, s2] = pick([['Mathematics', 'English'], ['football', 'basketball'], ['Biology', 'Chemistry'], ['rice', 'beans'], ['Physics', 'Economics']]);
      if (Math.random() < 0.5) return { q: `In a class of ${total} students, ${a} like ${s1}, ${b} like ${s2} and ${both} like both. How many like at least one of the two?`, a: union, w: pad(union, [a + b, union - both, total - union], { min: 0 }), e: `n(A ∪ B) = ${a} + ${b} − ${both} = ${union}` };
      const neither = total - union;
      return { q: `In a class of ${total} students, ${a} like ${s1}, ${b} like ${s2} and ${both} like both. How many like neither?`, a: neither, w: near(neither, { min: 0, extra: [total - a - b, union].filter((x) => x >= 0 && x !== neither) }), e: `At least one = ${a} + ${b} − ${both} = ${union}; neither = ${total} − ${union} = ${neither}` };
    },
    pairs: [['A ∪ B', 'Union'], ['A ∩ B', 'Intersection'], ['A′', 'Complement of A'], ['∅ or { }', 'Empty set'], ['ε (or U)', 'Universal set'], ['∈', 'Is an element of']],
  },
  {
    id: 'simul', title: 'Simultaneous Equations', icon: '✳️', grades: [10, 12],
    learn: 'Solve two equations together by elimination (add or subtract to remove one letter) or substitution.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const x = rnd(-6, 9) || 2; const y = rnd(-6, 9) || -3; let a1; let b1; let a2; let b2;
        do { a1 = rnd(2, 7); b1 = rnd(-6, 6); a2 = rnd(-5, 6); b2 = rnd(2, 7); } while (!b1 || !a2 || a1 * b2 - a2 * b1 === 0);
        const c1 = a1 * x + b1 * y; const c2 = a2 * x + b2 * y; const S = (p, q) => `x = ${plain(p)}, y = ${plain(q)}`;
        const w = [...new Set([S(y, x), S(-x, y), S(x, -y), S(x + 1, y - 1), S(x - 1, y + 2)])].filter((o) => o !== S(x, y)).slice(0, 3);
        return { q: `Solve simultaneously:\n${poly([[a1, 'x'], [b1, 'y']])} = ${plain(c1)}\n${poly([[a2, 'x'], [b2, 'y']])} = ${plain(c2)}`, a: S(x, y), w, e: `Check: ${a1}(${plain(x)}) + ${b1}(${plain(y)}) = ${plain(c1)} and ${plain(a2)}(${plain(x)}) + ${b2}(${plain(y)}) = ${plain(c2)}.` };
      }
      const x = rnd(1, 9); const y = rnd(1, 9);
      let a1; let b1; let a2; let b2;
      do { a1 = rnd(1, 5); b1 = rnd(1, 5); a2 = rnd(1, 5); b2 = -rnd(1, 5); } while (a1 * b2 - a2 * b1 === 0);
      const c1 = a1 * x + b1 * y; const c2 = a2 * x + b2 * y;
      const S = (p, q) => `x = ${plain(p)}, y = ${plain(q)}`;
      const w = [...new Set([x !== y ? S(y, x) : S(x + 1, y), S(x + 1, y - 1), S(x, y + 2), S(x - 1, y + 1), S(x + 2, y)])].filter((o) => o !== S(x, y)).slice(0, 3);
      return { q: `Solve simultaneously:\n${poly([[a1, 'x'], [b1, 'y']])} = ${plain(c1)}\n${poly([[a2, 'x'], [b2, 'y']])} = ${plain(c2)}`, a: S(x, y), w, e: `Check: ${a1}(${x}) + ${b1}(${y}) = ${c1} and ${a2}(${x}) − ${Math.abs(b2)}(${y}) = ${plain(c2)}.` };
    },
  },
  {
    id: 'probability', title: 'Probability', icon: '🎲', grades: [10, 12],
    learn: 'Probability = number of favourable outcomes ÷ total number of outcomes. It is always between 0 and 1.',
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 1);
        if (t === 0) { const s = rnd(3, 11); let c = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) c++; return { q: `Two fair dice are thrown. What is the probability that the total is ${s}?`, a: frac(c, 36), w: nearFracs(c, 36), e: `There are 36 equally likely outcomes and ${c} of them add up to ${s}: ${c}/36${frac(c, 36) !== `${c}/36` ? ' = ' + frac(c, 36) : ''}` }; }
        const r = rnd(2, 6); const b = rnd(2, 6); const tot = r + b; const n = r * (r - 1); const d = tot * (tot - 1); return { q: `A bag has ${r} red and ${b} blue balls. Two balls are picked one after the other WITHOUT replacement. What is the probability that both are red?`, a: frac(n, d), w: [frac(r * r, tot * tot), frac(r, tot), frac(r - 1, tot - 1)].filter((x, i, arr) => x !== frac(n, d) && arr.indexOf(x) === i).concat(nearFracs(n, d)).filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 3), e: `${r}/${tot} × ${r - 1}/${tot - 1} = ${n}/${d}${frac(n, d) !== `${n}/${d}` ? ' = ' + frac(n, d) : ''}` };
      }
      const t = rnd(0, 2);
      if (t === 0) {
        const r = rnd(2, 9); const b = rnd(2, 9); const gr = rnd(1, 8); const tot = r + b + gr;
        const [col, n] = pick([['red', r], ['blue', b], ['green', gr]]);
        return { q: `A bag has ${r} red, ${b} blue and ${gr} green balls. A ball is picked at random. What is the probability that it is ${col}?`, a: frac(n, tot), w: nearFracs(n, tot), e: `There are ${n} ${col} balls out of ${tot}: ${n}/${tot}${frac(n, tot) !== `${n}/${tot}` ? ' = ' + frac(n, tot) : ''}.` };
      }
      if (t === 1) {
        const [desc, fav] = pick([['an even number', [2, 4, 6]], ['a prime number', [2, 3, 5]], ['a number greater than 4', [5, 6]], ['a multiple of 3', [3, 6]], ['a 6', [6]], ['a number less than 5', [1, 2, 3, 4]]]);
        return { q: `A fair die is thrown once. What is the probability of getting ${desc}?`, a: frac(fav.length, 6), w: nearFracs(fav.length, 6), e: `Favourable outcomes: ${fav.join(', ')} → ${fav.length} out of 6 = ${frac(fav.length, 6)}` };
      }
      const [desc, n, tot, why] = pick([['two heads', 1, 4, 'HH only, out of HH, HT, TH, TT'], ['exactly one head', 2, 4, 'HT and TH, out of 4 outcomes'], ['at least one head', 3, 4, 'HH, HT, TH out of 4 outcomes'], ['two tails', 1, 4, 'TT only, out of 4 outcomes']]);
      return { q: `Two fair coins are tossed together. What is the probability of getting ${desc}?`, a: frac(n, tot), w: nearFracs(n, tot), e: `${why}: ${frac(n, tot)}` };
    },
  },
  {
    id: 'variation', title: 'Variation', icon: '📈', grades: [11, 12],
    learn: 'Direct variation: y ∝ x means y = kx. Inverse variation: y ∝ 1/x means y = k/x. Find k first, then use it.',
    gen(g, lv = 2) {
      if (lv === 3) {
        if (Math.random() < 0.5) { const k = rnd(2, 5); const x1 = rnd(2, 4); const x2 = rnd(2, 6); if (x1 === x2) return this.gen(0, lv); return { q: `y varies directly as the square of x. If y = ${k * x1 * x1} when x = ${x1}, find y when x = ${x2}.`, a: k * x2 * x2, w: pad(k * x2 * x2, [k * x2, (k * x1 * x1 * x2) / x1, k * x2 * x2 + k].filter(Number.isInteger), { min: 1 }), e: `y = kx²: k = ${k * x1 * x1} ÷ ${x1 * x1} = ${k}; y = ${k} × ${x2}² = ${k * x2 * x2}` }; }
        const x1 = pick([2, 3, 4]); const x2 = pick([2, 3, 4, 6].filter((v) => v !== x1)); const k = x1 * x1 * x2 * x2 * rnd(1, 2); return { q: `y varies inversely as the square of x. If y = ${k / (x1 * x1)} when x = ${x1}, find y when x = ${x2}.`, a: k / (x2 * x2), w: pad(k / (x2 * x2), [k / x2, (k / (x1 * x1)) * (x1 / x2), k / (x2 * x2) + 1].filter(Number.isInteger), { min: 1 }), e: `y = k/x²: k = ${k / (x1 * x1)} × ${x1 * x1} = ${k}; y = ${k} ÷ ${x2 * x2} = ${k / (x2 * x2)}` };
      }
      if (Math.random() < 0.5) { const k = rnd(2, 9); const x1 = rnd(2, 6); const x2 = rnd(2, 12); return { q: `y varies directly as x. If y = ${k * x1} when x = ${x1}, find y when x = ${x2}.`, a: k * x2, w: near(k * x2, { min: 1, extra: [k * x1 * x2, Math.round((k * x1) / x2) || 1, k + x2].filter((x) => x !== k * x2) }), e: `k = ${k * x1} ÷ ${x1} = ${k}; y = ${k} × ${x2} = ${k * x2}` }; }
      const x1 = rnd(2, 6); const x2 = pick([2, 3, 4, 6].filter((v) => v !== x1)); const k = x1 * x2 * rnd(1, 4);
      return { q: `y varies inversely as x. If y = ${k / x1} when x = ${x1}, find y when x = ${x2}.`, a: k / x2, w: near(k / x2, { min: 1, extra: [(k / x1) * x2, k].filter((x) => x !== k / x2) }), e: `k = ${k / x1} × ${x1} = ${k}; y = ${k} ÷ ${x2} = ${k / x2}` };
    },
  },
  {
    id: 'trig', title: 'Trigonometry', icon: '📐', grades: [10, 12],
    learn: 'SOH CAH TOA: sin θ = opposite/hypotenuse, cos θ = adjacent/hypotenuse, tan θ = opposite/adjacent. sin 30° = 1/2, cos 60° = 1/2, tan 45° = 1, sin 90° = 1.',
    q: [
      ['sin 30° = ?', ['1/2', '√3/2', '1', '√2/2'], ''],
      ['cos 60° = ?', ['1/2', '√3/2', '0', '1'], ''],
      ['tan 45° = ?', ['1', '0', '√3', '1/2'], ''],
      ['sin 90° = ?', ['1', '0', '1/2', '√3/2'], ''],
      ['cos 0° = ?', ['1', '0', '1/2', '−1'], ''],
      ['cos 30° = ?', ['√3/2', '1/2', '√2/2', '√3'], ''],
      ['tan 60° = ?', ['√3', '1/√3', '1', '√3/2'], ''],
      ['sin²θ + cos²θ = ?', ['1', '0', 'tan θ', '2'], 'This is the Pythagorean identity.'],
      ['tan θ is the same as…', ['sin θ ÷ cos θ', 'cos θ ÷ sin θ', 'sin θ × cos θ', '1 ÷ sin θ'], ''],
      ['From the top of a building, the angle between the horizontal and the line of sight to an object below is the angle of…', ['Depression', 'Elevation', 'Inclination', 'Reflection'], ''],
    ],
    gen(g, lv = 2) {
      if (lv === 3) {
        const t = rnd(0, 2); const k = rnd(2, 12) * 2;
        if (t === 0) return { q: `In a right-angled triangle, the hypotenuse is ${k} cm and one angle is 30°. Find the side opposite the 30° angle.`, a: k / 2 + ' cm', w: pad(k / 2, [k, k * 2, k / 2 + 2], { min: 1 }).map((x) => x + ' cm'), e: `sin 30° = opposite/hypotenuse, so opposite = ${k} × ½ = ${k / 2} cm` };
        if (t === 1) return { q: `From a point ${k} m from the foot of a tree, the angle of elevation of the top is 45°. How tall is the tree?`, a: k + ' m', w: pad(k, [k / 2, k * 2, k + 5], { min: 1 }).map((x) => x + ' m'), e: `tan 45° = height ÷ ${k} = 1, so the height is ${k} m` };
        return { q: `If sin θ = 3/5 and θ is acute, find tan θ.`, a: '3/4', w: ['4/5', '4/3', '5/3'], e: 'With opposite 3 and hypotenuse 5, the adjacent side is 4 (3-4-5 triangle), so tan θ = 3/4.' };
      }
      const [o, a, hy] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
      const [name, n, d] = pick([['sin θ', o, hy], ['cos θ', a, hy], ['tan θ', o, a]]);
      return { q: `In a right-angled triangle, the side opposite θ is ${o} cm, the side adjacent to θ is ${a} cm and the hypotenuse is ${hy} cm. Find ${name}.`, a: `${n}/${d}`, w: [[o, hy], [a, hy], [o, a], [a, o], [hy, o]].filter(([x, y]) => x * d !== n * y).slice(0, 3).map(([x, y]) => `${x}/${y}`), e: 'SOH CAH TOA.' };
    },
  },
];

export default {
  id: 'math', name: 'Mathematics', icon: '➗', color: '#2f6fed',
  topics,
};
