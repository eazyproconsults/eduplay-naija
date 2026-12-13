// POST /api/events  { events: [...] }  - stores anonymous usage events sent by the app.
// Everything is checked against a strict list of fields, so no names or free text can be stored.
import { db, ensureSchema } from './_db.js';

const TYPES = new Set(['app_open', 'player_created', 'class_change', 'game_end']);
const GAMES = new Set(['battle', 'balloon', 'lightning', 'memory', 'sort', 'words', 'exam']);
const MODES = new Set(['topic', 'all', 'boss', 'daily', 'exam']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9][a-z0-9_-]{0,39}$/i;
const MAX_BATCH = 100;
const DAY = 86400000;

const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);
const slug = (v) => (typeof v === 'string' && SLUG.test(v) ? v : null);

export function clean(e, now = Date.now()) {
  if (!e || typeof e !== 'object') return null;
  if (!UUID.test(e.id || '') || !UUID.test(e.device || '') || !TYPES.has(e.type)) return null;
  // Events can wait offline for a long time, but not more than a year or from the future.
  if (!Number.isFinite(e.t) || e.t < now - 366 * DAY || e.t > now + DAY) return null;
  const data = {};
  if (e.type === 'app_open' && e.data && typeof e.data === 'object') {
    if (typeof e.data.installed === 'boolean') data.installed = e.data.installed;
    const n = int(e.data.players, 0, 50); if (n !== null) data.players = n;
  }
  return {
    id: e.id.toLowerCase(), device: e.device.toLowerCase(),
    player: UUID.test(e.player || '') ? e.player.toLowerCase() : null,
    type: e.type, grade: int(e.grade, 1, 12),
    subject: slug(e.subject), topic: slug(e.topic),
    game: GAMES.has(e.game) ? e.game : null, mode: MODES.has(e.mode) ? e.mode : null,
    correct: int(e.correct, 0, 1000), total: int(e.total, 0, 1000), ms: int(e.ms, 0, 6 * 3600 * 1000),
    won: typeof e.won === 'boolean' ? e.won : null, stars: int(e.stars, 0, 3),
    data: Object.keys(data).length ? data : null,
    client_at: new Date(e.t).toISOString(),
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'POST only' }); }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const list = body && Array.isArray(body.events) ? body.events : null;
  if (!list || list.length > MAX_BATCH) return res.status(400).json({ error: `Send { events: [...] } with at most ${MAX_BATCH} events.` });

  const rows = list.map((e) => clean(e)).filter(Boolean);
  try {
    if (rows.length) {
      await ensureSchema();
      // One statement for the whole batch. Re-sent events (same id) are ignored, so retries are safe.
      await db().query(`
        INSERT INTO events (id, device, player, type, grade, subject, topic, game, mode, correct, total, ms, won, stars, data, client_at)
        SELECT id, device, player, type, grade, subject, topic, game, mode, correct, total, ms, won, stars, data, client_at
        FROM jsonb_to_recordset($1::jsonb) AS x(id uuid, device uuid, player uuid, type text, grade smallint, subject text,
          topic text, game text, mode text, correct int, total int, ms int, won boolean, stars smallint, data jsonb, client_at timestamptz)
        ON CONFLICT (id) DO NOTHING`, [JSON.stringify(rows)]);
    }
    return res.status(200).json({ accepted: rows.length, rejected: list.length - rows.length });
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ error: err.status ? err.message : 'Could not save events.' });
  }
}
