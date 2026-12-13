// Cloud save for families. Stores one encrypted backup per recovery code.
//   GET    with headers X-Save-Id, X-Save-Auth      -> { version, blob }   (version 0 and blob null if none yet)
//   PUT    { id, auth, baseVersion, blob }          -> { version }         (409 + current copy if it changed meanwhile)
//   DELETE with headers X-Save-Id, X-Save-Auth      -> { deleted: true }
// The phone encrypts the data before sending it, so this server never sees names or progress.
// It keeps only a hash of the password, so even the database cannot be used to change a backup.
import { createHash, timingSafeEqual } from 'node:crypto';
import { db, ensureSchema } from './_db.js';

const HEX64 = /^[0-9a-f]{64}$/;
const MAX_BLOB = 2 * 1024 * 1024; // 2 MB of encrypted text is far more than a family needs
const hashAuth = (a) => createHash('sha256').update('eduplay-save:' + a).digest('hex');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body ||= {};
  const id = String((req.method === 'PUT' ? body.id : req.headers['x-save-id']) || '').toLowerCase();
  const auth = String((req.method === 'PUT' ? body.auth : req.headers['x-save-auth']) || '').toLowerCase();
  if (!['GET', 'PUT', 'DELETE'].includes(req.method)) { res.setHeader('Allow', 'GET, PUT, DELETE'); return res.status(405).json({ error: 'Method not allowed.' }); }
  if (!HEX64.test(id) || !HEX64.test(auth)) return res.status(400).json({ error: 'Missing or malformed backup id.' });

  try {
    await ensureSchema();
    const q = (text, params) => db().query(text, params).then((r) => r.rows);
    const [row] = await q('SELECT version, auth_hash, blob FROM saves WHERE id = $1', [id]);
    if (row && !same(row.auth_hash, hashAuth(auth))) return res.status(403).json({ error: 'This code does not match the backup.' });

    if (req.method === 'GET') {
      if (!row) return res.status(200).json({ version: 0, blob: null }); // no backup yet (not an error)
      return res.status(200).json({ version: row.version, blob: row.blob });
    }

    if (req.method === 'DELETE') {
      if (row) await q('DELETE FROM saves WHERE id = $1', [id]);
      return res.status(200).json({ deleted: !!row });
    }

    // PUT
    const blob = body.blob; const base = Number(body.baseVersion) || 0;
    if (typeof blob !== 'string' || !blob || blob.length > MAX_BLOB || !/^[A-Za-z0-9+/=]+$/.test(blob)) {
      return res.status(400).json({ error: 'The backup is empty, too large or not encrypted.' });
    }
    if (!row) {
      if (base !== 0) return res.status(409).json({ version: 0, blob: null });
      const created = await q(`INSERT INTO saves (id, auth_hash, blob, version) VALUES ($1, $2, $3, 1)
        ON CONFLICT (id) DO NOTHING RETURNING version`, [id, hashAuth(auth), blob]);
      if (!created.length) return res.status(409).json({ error: 'Created by another phone just now.' });
      return res.status(200).json({ version: 1 });
    }
    // Only replace the copy this phone last saw; otherwise send back the newer copy to merge.
    const updated = await q(`UPDATE saves SET blob = $2, version = version + 1, updated_at = now()
      WHERE id = $1 AND version = $3 RETURNING version`, [id, blob, base]);
    if (!updated.length) {
      const [cur] = await q('SELECT version, blob FROM saves WHERE id = $1', [id]);
      return res.status(409).json(cur || { version: 0, blob: null });
    }
    return res.status(200).json({ version: updated[0].version });
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ error: err.status ? err.message : 'Could not reach the backup store.' });
  }
}
