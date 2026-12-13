// Anonymous usage numbers. Events wait in a queue on the device and are sent to /api/events
// whenever there is a connection, so play that happens offline is still counted later.
// Nothing here identifies a child: no names, no avatars, no free text. Each device and each player
// has a random ID that only links events together. Parents can switch this off in the parents' corner.

const QUEUE_KEY = 'eduplay-naija.queue';
const DEVICE_KEY = 'eduplay-naija.device';
const ENDPOINT = '/api/events';
const MAX_QUEUE = 1000; // oldest events are dropped beyond this, so the queue can never fill the phone
const BATCH = 100;

let enabled = () => true;
let sending = false;

export const randomId = () => (crypto.randomUUID ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  }));

function deviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) { id = randomId(); localStorage.setItem(DEVICE_KEY, id); }
    return id;
  } catch { return null; }
}

function readQueue() {
  try { return JSON.parse(localStorage.getItem(QUEUE_KEY)) || []; } catch { return []; }
}
function writeQueue(q) {
  try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-MAX_QUEUE))); } catch { /* storage full: drop silently */ }
}

/** Record an event. fields: { player, grade, subject, topic, game, mode, correct, total, ms, won, stars, data } */
export function track(type, fields = {}) {
  if (!enabled()) return;
  const device = deviceId();
  if (!device) return;
  const q = readQueue();
  q.push({ id: randomId(), t: Date.now(), device, type, ...fields });
  writeQueue(q);
  flush();
}

/** Send queued events. Safe to call often: it does nothing while offline or while a send is running. */
export async function flush() {
  if (sending || !enabled() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  const q = readQueue();
  if (!q.length) return;
  sending = true;
  try {
    const batch = q.slice(0, BATCH);
    const res = await fetch(ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events: batch }), keepalive: true,
    });
    if (res.ok || res.status === 400) {
      // 400 means the server will never accept these events, so drop them rather than retry forever.
      const sent = new Set(batch.map((e) => e.id));
      writeQueue(readQueue().filter((e) => !sent.has(e.id)));
      if (readQueue().length) { sending = false; return flush(); }
    }
  } catch { /* offline or server down: keep the queue and try again later */ }
  sending = false;
}

/** Start sending: on load, when the connection comes back, every few minutes, and when the app is hidden. */
export function init(isEnabled) {
  enabled = isEnabled;
  if (typeof window === 'undefined') return;
  window.addEventListener('online', () => flush());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  setInterval(() => flush(), 3 * 60 * 1000);
  setTimeout(() => flush(), 3000);
}

/** Forget the queue (used when a parent switches sharing off). */
export function clearQueue() { try { localStorage.removeItem(QUEUE_KEY); } catch { /* ignore */ } }
