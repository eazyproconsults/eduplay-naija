// Renders the app's built-in sound effects (js/audio.js) to WAV files, using an offline audio context.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:8765/manifest.webmanifest');
  const names = ['click', 'correct', 'wrong', 'pop', 'flip', 'coin', 'hit', 'hurt', 'tick', 'win', 'lose', 'levelup'];
  for (const [i, n] of names.entries()) {
    const b64 = await page.evaluate(async ([n, i]) => {
      const SR = 48000; let made = null;
      window.AudioContext = function () { made = new OfflineAudioContext(2, SR * 1.6, SR); made.resume = () => Promise.resolve(); return made; };
      const mod = await import(`/js/audio.js?fresh=${i}`);
      mod.setSound(true); mod.sfx[n]();
      const buf = await made.startRendering();
      // trim trailing silence, keep 80 ms tail
      const ch = [buf.getChannelData(0), buf.getChannelData(1)];
      let last = 0; for (let k = 0; k < ch[0].length; k++) if (Math.abs(ch[0][k]) > 1e-4) last = k;
      const len = Math.min(buf.length, last + Math.round(SR * 0.08));
      // 16-bit PCM WAV, peak-normalised to -3 dBFS
      let peak = 0; for (let k = 0; k < len; k++) peak = Math.max(peak, Math.abs(ch[0][k]));
      const gain = peak > 0 ? 0.708 / peak : 1;
      const data = new DataView(new ArrayBuffer(44 + len * 4));
      const w = (o, s) => { for (let j = 0; j < s.length; j++) data.setUint8(o + j, s.charCodeAt(j)); };
      w(0, 'RIFF'); data.setUint32(4, 36 + len * 4, true); w(8, 'WAVE'); w(12, 'fmt ');
      data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, 2, true); data.setUint32(24, SR, true);
      data.setUint32(28, SR * 4, true); data.setUint16(32, 4, true); data.setUint16(34, 16, true); w(36, 'data'); data.setUint32(40, len * 4, true);
      for (let k = 0; k < len; k++) for (let c = 0; c < 2; c++) data.setInt16(44 + k * 4 + c * 2, Math.max(-1, Math.min(1, ch[c][k] * gain)) * 32767, true);
      let s = ''; const u = new Uint8Array(data.buffer); for (let k = 0; k < u.length; k += 0x8000) s += String.fromCharCode(...u.subarray(k, k + 0x8000));
      return btoa(s);
    }, [n, i]);
    fs.writeFileSync(path.join(OUT, `sfx_${n}.wav`), Buffer.from(b64, 'base64'));
    console.log('sfx', n);
  }
  await browser.close();
})();
