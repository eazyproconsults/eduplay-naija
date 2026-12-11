// Sound effects made with the Web Audio API, so no audio files need downloading.
let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.12, { type = 'sine', vol = 0.18, delay = 0, slide = 0 } = {}) {
  if (!enabled) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur = 0.15, vol = 0.2) {
  if (!enabled) return;
  const a = ac();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource();
  const g = a.createGain();
  g.gain.value = vol;
  s.buffer = buf;
  s.connect(g).connect(a.destination);
  s.start();
}

export const sfx = {
  click: () => tone(520, 0.05, { type: 'triangle', vol: 0.1 }),
  correct: () => { tone(660, 0.1, { type: 'triangle' }); tone(990, 0.16, { type: 'triangle', delay: 0.08 }); },
  wrong: () => { tone(220, 0.25, { type: 'sawtooth', vol: 0.12, slide: -80 }); },
  pop: () => { noise(0.08, 0.25); tone(900, 0.06, { type: 'square', vol: 0.06, slide: 400 }); },
  flip: () => tone(380, 0.06, { type: 'triangle', vol: 0.12, slide: 200 }),
  coin: () => { tone(988, 0.08, { type: 'square', vol: 0.08 }); tone(1319, 0.2, { type: 'square', vol: 0.08, delay: 0.07 }); },
  hit: () => { noise(0.18, 0.35); tone(140, 0.2, { type: 'square', vol: 0.12, slide: -60 }); },
  hurt: () => { noise(0.2, 0.25); tone(300, 0.3, { type: 'sawtooth', vol: 0.12, slide: -200 }); },
  tick: () => tone(1200, 0.03, { type: 'square', vol: 0.05 }),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'triangle', delay: i * 0.12 })),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, { type: 'triangle', delay: i * 0.18 })),
  levelup: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.18, { type: 'square', vol: 0.08, delay: i * 0.09 })),
};
