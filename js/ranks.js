// Leaderboard: weekly and all-time XP rankings.
// "Family" ranks the players on this phone and works offline. "My class" and "All Nigeria" come from
// /api/leaderboard and only include players who chose to join with a first name (a parent can switch it off).
// The last board seen is kept on the phone, so the screen still shows something with no internet.

const ENDPOINT = '/api/leaderboard';
const CACHE = 'eduplay-naija.board.';

/** The week a time falls in: the date of its Monday, Nigerian time (UTC+1). Same as api/leaderboard.js. */
export function weekOf(t = Date.now()) {
  const d = new Date(t + 3600e3);
  const day = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day)).toISOString().slice(0, 10);
}

/** XP a player earned this week. */
export const weekXp = (p) => (p.week && p.week.id === weekOf() ? p.week.xp : 0);

/** Add XP to this week's total (a new week starts from zero). */
export function addWeekXp(p, xp) {
  const id = weekOf();
  if (!p.week || p.week.id !== id) p.week = { id, xp: 0 };
  p.week.xp += xp;
}

/** "7 Dec" for the Monday of this week. */
export function weekLabel() {
  return new Date(weekOf() + 'T12:00:00Z').toLocaleDateString('en-NG', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

const key = (period, grade) => `${CACHE}${period}.${grade || 'all'}`;

/** The last board downloaded for this view, or null. */
export function cached(period, grade) {
  try {
    const c = JSON.parse(localStorage.getItem(key(period, grade)));
    if (c && (period === 'all' || c.week === weekOf())) return c;
  } catch { /* ignore */ }
  return null;
}

/** Download a board. Throws when offline or the server is down. */
export async function board(period, grade, meId) {
  const qs = new URLSearchParams({ period });
  if (grade) qs.set('grade', grade);
  if (meId) qs.set('me', meId);
  const res = await fetch(`${ENDPOINT}?${qs}`, { cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Leaderboard is not available right now.');
  data.at = Date.now();
  try { localStorage.setItem(key(period, grade), JSON.stringify(data)); } catch { /* storage full */ }
  return data;
}

/** Send a joined player's latest XP. Returns the nickname the server accepted. */
export async function publish(p, anonId) {
  if (!p.lb || !p.lb.on) return null;
  const res = await fetch(ENDPOINT, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
    body: JSON.stringify({ id: anonId, nick: p.lb.nick, avatar: p.avatar, grade: p.grade, week: weekOf(), weekXp: weekXp(p), xp: p.xp }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Could not join right now. Check your internet.'), { status: res.status });
  return data.nick;
}

/** Remove a player from the online board. */
export async function leave(anonId) {
  const res = await fetch(ENDPOINT, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: anonId }) });
  if (!res.ok) throw new Error('Could not remove you right now. Check your internet.');
}
