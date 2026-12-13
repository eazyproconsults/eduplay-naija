// Cloud save: an encrypted copy of all players' progress, so a family can carry on from any phone.
//
// The family's recovery code (16 characters, like 7KQ2-M9XD-4TPA-HW3E) is made on this phone and never
// sent anywhere. From it we derive three things with SHA-256:
//   - an ID that names the backup on the server,
//   - a password the server checks before it lets anyone read, change or delete the backup,
//   - an AES-GCM key that encrypts the data on this phone before upload.
// So the server only ever stores scrambled data: it cannot read names or progress, and neither can
// anyone who gets hold of the database. Lose the code and the backup cannot be opened by anyone.
import * as store from './store.js';

const CFG_KEY = 'eduplay-naija.cloud';
const ENDPOINT = '/api/save';
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32: no I, L, O or U to mix up
const enc = new TextEncoder();
const dec = new TextDecoder();

let cfg = readCfg();
let syncing = null;
let timer = null;
let paused = () => false;
const watchers = [];

function readCfg() {
  try { return { on: true, code: null, version: 0, lastSync: 0, seen: false, ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') }; } catch { return { on: true, code: null, version: 0, lastSync: 0, seen: false }; }
}
function writeCfg(changes) {
  cfg = { ...cfg, ...changes };
  try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch { /* ignore */ }
  for (const fn of watchers) { try { fn(status()); } catch { /* ignore */ } }
}

// ---------- the recovery code ----------
export function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map((b) => ALPHABET[b & 31]).join(''); // 16 × 5 bits = 80 random bits
}
/** Tidy what a parent typed: capitals, no spaces or dashes, and the letters people confuse fixed up. */
export function normalizeCode(text) {
  return String(text || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
}
export const validCode = (c) => c.length === 16 && [...c].every((ch) => ALPHABET.includes(ch));
export const prettyCode = (c) => (c || '').match(/.{1,4}/g)?.join('-') || '';

// ---------- crypto ----------
async function sha(text) { return new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text))); }
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const b64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function keysFor(code) {
  const [id, auth, raw] = await Promise.all([sha('eduplay-id:' + code), sha('eduplay-auth:' + code), sha('eduplay-key:' + code)]);
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { id: hex(id), auth: hex(auth), key };
}
async function encrypt(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
  const out = new Uint8Array(iv.length + data.length); out.set(iv); out.set(data, iv.length);
  return b64(out);
}
async function decrypt(key, blob) {
  const all = unb64(blob);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.subarray(0, 12) }, key, all.subarray(12));
  return JSON.parse(dec.decode(plain));
}

// ---------- talking to the server ----------
async function fetchBackup(k) {
  const res = await fetch(ENDPOINT, { headers: { 'X-Save-Id': k.id, 'X-Save-Auth': k.auth }, cache: 'no-store' });
  if (!res.ok) throw Object.assign(new Error((await res.json().catch(() => ({}))).error || 'Server error'), { status: res.status });
  const body = await res.json(); // { version, blob }, or blob null when there is no backup yet
  return body.blob ? body : null;
}
async function putBackup(k, baseVersion, blob) {
  const res = await fetch(ENDPOINT, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: k.id, auth: k.auth, baseVersion, blob }),
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 409) return { conflict: true, ...body };
  if (!res.ok) throw Object.assign(new Error(body.error || 'Server error'), { status: res.status });
  return body; // { version }
}

/**
 * Bring this phone and the backup together: download, merge, upload if this phone has anything newer.
 * Two phones using the same code can both play; each sync merges their progress.
 */
async function syncNow() {
  if (!cfg.on || !cfg.code || navigator.onLine === false) return status();
  const k = await keysFor(cfg.code);
  for (let attempt = 0; attempt < 4; attempt++) {
    const remote = await fetchBackup(k);
    let version = 0;
    if (remote) {
      version = remote.version;
      if (remote.version !== cfg.version || attempt > 0) {
        const doc = await decrypt(k.key, remote.blob);
        if (store.applyDoc(doc)) for (const fn of watchers) { try { fn(status(), true); } catch { /* ignore */ } }
        // If the merged result is what the backup already holds, there is nothing to upload.
        if (JSON.stringify(store.exportDoc()) === JSON.stringify(doc)) {
          writeCfg({ version, lastSync: Date.now(), error: null, dirty: false });
          return status();
        }
      } else if (!cfg.dirty) {
        writeCfg({ lastSync: Date.now(), error: null });
        return status();
      }
    }
    const doc = store.exportDoc();
    if (!remote && !doc.profiles.length) return status(); // nothing to back up yet
    const res = await putBackup(k, version, await encrypt(k.key, doc));
    if (res.conflict) continue; // another phone saved in between: merge its copy and try again
    writeCfg({ version: res.version, lastSync: Date.now(), error: null, dirty: false });
    return status();
  }
  throw new Error('Too many changes at once. It will try again later.');
}

/** Sync now if possible. Safe to call often; overlapping calls share one sync. */
export function sync() {
  if (paused() || !cfg.on || !cfg.code) return Promise.resolve(status());
  if (!syncing) {
    syncing = syncNow()
      .catch((e) => { writeCfg({ error: navigator.onLine === false ? null : e.message }); return status(); })
      .finally(() => { syncing = null; });
  }
  return syncing;
}

export function status() {
  return { on: cfg.on, code: cfg.code, lastSync: cfg.lastSync, error: cfg.error || null, seen: cfg.seen, pending: !!cfg.dirty };
}
export function onStatus(fn) { watchers.push(fn); return () => { const i = watchers.indexOf(fn); if (i >= 0) watchers.splice(i, 1); }; }
export function markSeen() { if (!cfg.seen) writeCfg({ seen: true }); }

export function setOn(on) {
  writeCfg({ on, code: cfg.code || (on ? newCode() : null) });
  if (on) sync();
}

/**
 * Use a code from another phone: download that backup, merge it in, and keep syncing with that code.
 * Returns { found, players } or throws with a message a parent can read.
 */
export async function restore(text) {
  const code = normalizeCode(text);
  if (!validCode(code)) throw new Error('That code is not complete. It has 16 letters and numbers, like 7KQ2-M9XD-4TPA-HW3E.');
  if (navigator.onLine === false) throw new Error('You need internet to restore. Try again when you are connected.');
  const k = await keysFor(code);
  const remote = await fetchBackup(k);
  if (!remote) throw new Error('No backup was found for that code. Check each letter and number.');
  let doc;
  try { doc = await decrypt(k.key, remote.blob); } catch { throw new Error('That backup could not be opened with this code.'); }
  store.applyDoc(doc);
  writeCfg({ on: true, code, version: 0, seen: true, dirty: true });
  await sync();
  return { players: doc.profiles.length };
}

/** Remove the backup from the server and stop backing up. Progress on this phone is kept. */
export async function deleteBackup() {
  if (!cfg.code) { writeCfg({ on: false }); return; }
  const k = await keysFor(cfg.code);
  const res = await fetch(ENDPOINT, { method: 'DELETE', headers: { 'X-Save-Id': k.id, 'X-Save-Auth': k.auth } });
  if (!res.ok && res.status !== 404) throw new Error((await res.json().catch(() => ({}))).error || 'Could not delete the backup.');
  writeCfg({ on: false, code: null, version: 0, lastSync: 0, seen: false, dirty: false });
}

/** Start: make a code the first time, sync on start, after changes, when back online and when hidden. */
export function init({ isPaused } = {}) {
  if (isPaused) paused = isPaused;
  if (!crypto.subtle) return; // very old browsers or insecure pages: no cloud save
  if (cfg.on && !cfg.code) writeCfg({ code: newCode() });
  store.onSave(() => {
    if (!cfg.dirty) writeCfg({ dirty: true });
    clearTimeout(timer); timer = setTimeout(() => sync(), 8000);
  });
  window.addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sync(); });
  setInterval(() => sync(), 5 * 60 * 1000);
  setTimeout(() => sync(), 1500);
}

/** Ask the browser not to clear this app's storage when space runs low. */
export async function protectStorage() {
  try {
    if (navigator.storage && navigator.storage.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch { /* not supported: nothing to do */ }
}
export async function isProtected() {
  try { return !!(navigator.storage && navigator.storage.persisted && await navigator.storage.persisted()); } catch { return false; }
}
