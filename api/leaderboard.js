// Leaderboard for players who chose to join it (a parent can switch this off).
//   GET    /api/leaderboard?period=week|all&grade=1..12&me=<player id>  -> top 50 (+ your own rank)
//   POST   /api/leaderboard { id, nick, avatar, grade, week, weekXp, xp } -> add or update a player
//   DELETE /api/leaderboard { id }                                         -> leave the leaderboard
// Only a nickname (one first name), an emoji character, the class and XP are stored. Player ids are never sent back.
import { db, ensureSchema } from './_db.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WEEK = /^\d{4}-\d{2}-\d{2}$/;
const LIMIT = 50;
// A few words that should never show on a children's board. Nicknames with them are refused.
const BLOCK_IN = /(fuck|shit|bitch|pussy|porn|nigg|cunt)/i;
const BLOCK_WORD = /^(ode|mumu|olodo|ashawo|werey|oloshi|ass|asshole|dick|sex|idiot|stupid|fool)$/i;

/** The week a time falls in: the date of its Monday, Nigerian time (UTC+1). Same as js/ranks.js. */
export function weekOf(t = Date.now()) {
  const d = new Date(t + 3600e3);
  const day = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day)).toISOString().slice(0, 10);
}

/** One first name, letters only, 2 to 14 characters, first letter capital. null if not allowed. */
export function cleanNick(v) {
  if (typeof v !== 'string') return null;
  const w = v.trim().split(/\s+/)[0].replace(/[^\p{L}'-]/gu, '').slice(0, 14);
  if (w.length < 2 || BLOCK_IN.test(w) || BLOCK_WORD.test(w)) return null;
  return w[0].toLocaleUpperCase() + w.slice(1).toLocaleLowerCase();
}

const cleanAvatar = (v) => (typeof v === 'string' && /^[^\x00-\x7F]{1,10}$/u.test(v) ? v : null);
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);

function body(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  return b && typeof b === 'object' ? b : {};
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const q = req.query || {};
      const period = q.period === 'all' ? 'all' : 'week';
      const grade = int(Number(q.grade), 1, 12);
      const me = UUID.test(q.me || '') ? q.me.toLowerCase() : null;
      const week = weekOf();
      await ensureSchema();
      const score = period === 'week' ? 'week_xp' : 'xp';
      const where = [period === 'week' ? `week = $1 AND week_xp > 0` : `xp > 0 AND $1::text IS NOT NULL`];
      const args = [week];
      if (grade) { args.push(grade); where.push(`grade = $${args.length}`); }
      const w = where.join(' AND ');
      const ranked = `SELECT id, nick, avatar, grade, ${score} AS score, RANK() OVER (ORDER BY ${score} DESC) AS rank FROM leaderboard WHERE ${w}`;
      const top = await db().query(`SELECT * FROM (${ranked}) r ORDER BY rank, nick LIMIT ${LIMIT}`, args);
      let mine = null;
      if (me) {
        const r = await db().query(`SELECT rank, score FROM (${ranked}) r WHERE id = $${args.length + 1}`, [...args, me]);
        if (r.rows[0]) mine = { rank: Number(r.rows[0].rank), xp: r.rows[0].score };
      }
      const count = await db().query(`SELECT count(*)::int AS n FROM leaderboard WHERE ${w}`, args);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        period, week, grade, total: count.rows[0].n, me: mine,
        rows: top.rows.map((r) => ({ rank: Number(r.rank), nick: r.nick, avatar: r.avatar, grade: r.grade, xp: r.score, me: !!me && r.id === me })),
      });
    }

    if (req.method === 'POST') {
      const b = body(req);
      const id = UUID.test(b.id || '') ? b.id.toLowerCase() : null;
      const nick = cleanNick(b.nick);
      const avatar = cleanAvatar(b.avatar);
      const grade = int(b.grade, 1, 12);
      const xp = int(b.xp, 0, 5_000_000);
      let weekXp = int(b.weekXp, 0, 100_000);
      if (!id || !avatar || grade === null || xp === null || weekXp === null || !WEEK.test(b.week || '')) return res.status(400).json({ error: 'Bad entry.' });
      if (!nick) return res.status(422).json({ error: 'Please choose another name: one first name, letters only.' });
      // Points from an old week count as zero for this week.
      if (b.week !== weekOf()) weekXp = 0;
      await ensureSchema();
      await db().query(`
        INSERT INTO leaderboard (id, nick, avatar, grade, week, week_xp, xp, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, now())
        ON CONFLICT (id) DO UPDATE SET nick = $2, avatar = $3, grade = $4, week = $5, week_xp = $6, xp = $7, updated_at = now()`,
      [id, nick, avatar, grade, weekOf(), Math.min(weekXp, xp), xp]);
      return res.status(200).json({ ok: true, nick });
    }

    if (req.method === 'DELETE') {
      const b = body(req);
      if (!UUID.test(b.id || '')) return res.status(400).json({ error: 'Bad id.' });
      await ensureSchema();
      await db().query('DELETE FROM leaderboard WHERE id = $1', [b.id.toLowerCase()]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ error: err.status ? err.message : 'Leaderboard is not available right now.' });
  }
}
