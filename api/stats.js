// GET /api/stats?days=30  - usage numbers for the admin dashboard.
// Needs the header  Authorization: Bearer <admin password>  (see BUILT_IN_HASH below, or set ADMIN_TOKEN in Vercel).
import { timingSafeEqual, createHash } from 'node:crypto';
import { db, ensureSchema } from './_db.js';

const TZ = 'Africa/Lagos';
const sha = (s) => createHash('sha256').update(String(s)).digest();

// The admin password. Setting ADMIN_TOKEN in Vercel replaces it. Without that, the built-in password
// below works: only its SHA-256 hash is stored here, so the password itself is not in the code.
const BUILT_IN_HASH = '2bb6f4fd4364b4e6376f179f265d90ac8ad2cca5f6def2f70dd001a93050d3ff';

function authorised(req) {
  const got = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!got) return false;
  const want = process.env.ADMIN_TOKEN;
  if (want && want.length >= 12) return timingSafeEqual(sha(got), sha(want));
  return timingSafeEqual(createHash('sha256').update(got).digest(), Buffer.from(BUILT_IN_HASH, 'hex'));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!authorised(req)) return res.status(401).json({ error: 'Wrong admin password.' });
  const days = [7, 30, 90, 365].includes(Number(req.query?.days)) ? Number(req.query.days) : 30;

  try {
    await ensureSchema();
    const q = (text, params = []) => db().query(text, params).then((r) => r.rows);
    const since = `client_at >= now() - ($1::int * interval '1 day')`;
    const games = `type = 'game_end' AND total > 0`;
    const [totals, active, daily, byGrade, bySubject, byGame, exams, weak, installs] = await Promise.all([
      q(`SELECT
           (SELECT count(DISTINCT device) FROM events) AS devices_all_time,
           (SELECT count(DISTINCT player) FROM events WHERE player IS NOT NULL) AS players_all_time,
           count(DISTINCT device) AS devices, count(DISTINCT player) AS players,
           count(*) FILTER (WHERE type = 'player_created') AS new_players,
           count(*) FILTER (WHERE ${games}) AS games,
           coalesce(sum(total) FILTER (WHERE ${games}), 0) AS questions,
           coalesce(sum(correct) FILTER (WHERE ${games}), 0) AS correct,
           round(coalesce(sum(ms) FILTER (WHERE ${games}), 0) / 60000.0) AS minutes
         FROM events WHERE ${since}`, [days]),
      q(`SELECT
           count(DISTINCT device) FILTER (WHERE (client_at AT TIME ZONE '${TZ}')::date = (now() AT TIME ZONE '${TZ}')::date) AS today,
           count(DISTINCT device) FILTER (WHERE client_at >= now() - interval '7 days') AS week,
           count(DISTINCT device) FILTER (WHERE client_at >= now() - interval '30 days') AS month
         FROM events WHERE client_at >= now() - interval '31 days'`),
      q(`SELECT to_char((client_at AT TIME ZONE '${TZ}')::date, 'YYYY-MM-DD') AS day,
           count(DISTINCT device) AS devices, count(*) FILTER (WHERE ${games}) AS games
         FROM events WHERE ${since} GROUP BY 1 ORDER BY 1`, [days]),
      q(`SELECT grade, count(DISTINCT player) AS players, count(*) AS games, sum(correct) AS correct, sum(total) AS total
         FROM events WHERE ${since} AND ${games} AND grade IS NOT NULL GROUP BY grade ORDER BY grade`, [days]),
      q(`SELECT subject, count(DISTINCT player) AS players, count(*) AS games, sum(correct) AS correct, sum(total) AS total,
           round(sum(ms) / 60000.0) AS minutes
         FROM events WHERE ${since} AND ${games} AND subject IS NOT NULL AND mode <> 'daily' GROUP BY subject ORDER BY games DESC`, [days]),
      q(`SELECT CASE WHEN mode IN ('boss', 'daily') THEN mode ELSE game END AS game, count(*) AS games,
           sum(correct) AS correct, sum(total) AS total, round(avg(ms) / 1000.0) AS avg_seconds
         FROM events WHERE ${since} AND ${games} GROUP BY 1 ORDER BY games DESC`, [days]),
      q(`SELECT CASE WHEN grade = 6 THEN 'Common Entrance' WHEN grade = 9 THEN 'BECE' WHEN grade >= 10 THEN 'SSCE (WAEC/NECO)' ELSE 'Class test' END AS paper,
           count(*) AS papers, count(DISTINCT player) AS players,
           round(avg(100.0 * correct / total)) AS avg_pct,
           round(100.0 * count(*) FILTER (WHERE correct * 2 >= total) / count(*)) AS pass_pct
         FROM events WHERE ${since} AND ${games} AND mode = 'exam' GROUP BY 1 ORDER BY papers DESC`, [days]),
      q(`SELECT subject, topic, grade, sum(total) AS total, sum(correct) AS correct, count(DISTINCT player) AS players
         FROM events WHERE ${since} AND ${games} AND mode IN ('topic') AND topic IS NOT NULL
         GROUP BY subject, topic, grade HAVING sum(total) >= 20
         ORDER BY sum(correct)::float / sum(total) ASC LIMIT 12`, [days]),
      q(`SELECT count(DISTINCT device) FILTER (WHERE (data->>'installed')::boolean) AS installed, count(DISTINCT device) AS opened
         FROM events WHERE ${since} AND type = 'app_open'`, [days]),
    ]);
    return res.status(200).json({ days, generated_at: new Date().toISOString(), totals: totals[0], active: active[0], daily, byGrade, bySubject, byGame, exams, weak, installs: installs[0] });
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ error: err.status ? err.message : 'Could not read the numbers.' });
  }
}
