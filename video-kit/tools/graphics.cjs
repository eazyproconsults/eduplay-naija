// Renders the brand graphics for the video kit (logo, title/end cards, stat card, phone frame).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const icon = fs.readFileSync(require('path').join(__dirname, '../../icons/icon.svg'), 'utf8');
const iconUri = 'data:image/svg+xml;base64,' + Buffer.from(icon).toString('base64');

const css = `
<link rel="preconnect" href="https://fonts.gstatic.com">
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;800;900&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
html,body{width:100%;height:100%}
body{font-family:Nunito,sans-serif;color:#fff;overflow:hidden}
.flag{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr 1fr}
.flag i:nth-child(1),.flag i:nth-child(3){background:#0b8a4a}.flag i:nth-child(2){background:#0e9b55}
.wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:28px;padding:80px}
img.logo{filter:drop-shadow(0 18px 40px rgba(0,0,0,.25))}
h1{font-weight:900;line-height:1;letter-spacing:-1px;text-shadow:0 6px 0 rgba(0,0,0,.15)}
h1 b{color:#f6b400}
p{font-weight:800;opacity:.95}
.chips{display:flex;gap:18px;flex-wrap:wrap;justify-content:center}
.chips span{background:rgba(255,255,255,.16);border:3px solid rgba(255,255,255,.35);border-radius:999px;padding:12px 26px;font-weight:800}
.dark{background:#1c2333}
.num{font-weight:900;color:#f6b400;line-height:.9}
.src{position:absolute;bottom:40px;left:0;right:0;text-align:center;font-weight:600;opacity:.7}
</style>`;

const pages = {
  // name: [width, height, html, transparent?]
  logo_1024: [1024, 1024, `<img src="${iconUri}" width="1024" height="1024">`, true],
  title_card_16x9: [1920, 1080, `<div class="flag"><i></i><i></i><i></i></div><div class="wrap">
    <img class="logo" src="${iconUri}" width="260"><h1 style="font-size:150px">EduPlay <b>Naija</b></h1>
    <p style="font-size:46px">Play to learn. Basic 1 to SSS 3.</p></div>`],
  title_card_9x16: [1080, 1920, `<div class="flag"><i></i><i></i><i></i></div><div class="wrap">
    <img class="logo" src="${iconUri}" width="300"><h1 style="font-size:130px">EduPlay<br><b>Naija</b></h1>
    <p style="font-size:50px">Play to learn.<br>Basic 1 to SSS 3.</p></div>`],
  end_card_16x9: [1920, 1080, `<div class="flag"><i></i><i></i><i></i></div><div class="wrap">
    <img class="logo" src="${iconUri}" width="200"><h1 style="font-size:110px">EduPlay <b>Naija</b></h1>
    <div class="chips" style="font-size:36px"><span>📵 Works offline</span><span>🎮 7 games · 15 subjects</span><span>👨‍👩‍👧 Parents see progress</span></div>
    <p style="font-size:40px;margin-top:20px">Learning that doesn’t wait for data.</p></div>`],
  end_card_9x16: [1080, 1920, `<div class="flag"><i></i><i></i><i></i></div><div class="wrap">
    <img class="logo" src="${iconUri}" width="260"><h1 style="font-size:120px">EduPlay<br><b>Naija</b></h1>
    <div class="chips" style="font-size:40px;flex-direction:column;align-items:center"><span>📵 Works offline</span><span>🎮 7 games · 15 subjects</span><span>👨‍👩‍👧 Parents see progress</span></div>
    <p style="font-size:46px;margin-top:20px">Learning that doesn’t<br>wait for data.</p></div>`],
  stat_card_16x9: [1920, 1080, `<div class="wrap dark">
    <div class="num" style="font-size:260px">10.2 million</div>
    <p style="font-size:56px;max-width:1400px">primary-school-age children in Nigeria are out of school.</p></div>
    <div class="src" style="font-size:28px">Source: UNICEF Nigeria (MICS 2021 data)</div>`],
  stat_card_9x16: [1080, 1920, `<div class="wrap dark">
    <div class="num" style="font-size:190px">10.2<br>million</div>
    <p style="font-size:56px">primary-school-age children in Nigeria are out of school.</p></div>
    <div class="src" style="font-size:30px">Source: UNICEF Nigeria (MICS 2021 data)</div>`],
  // A plain phone body; the screen area is see-through so a 1080x1920 clip can sit behind it.
  phone_frame: [1240, 2360, `<svg width="1240" height="2360" viewBox="0 0 1240 2360" xmlns="http://www.w3.org/2000/svg">
    <defs><mask id="m"><rect width="1240" height="2360" fill="#fff"/><rect x="80" y="220" width="1080" height="1920" rx="36" fill="#000"/></mask></defs>
    <rect x="10" y="10" width="1220" height="2340" rx="150" fill="#111827" mask="url(#m)"/>
    <rect x="24" y="24" width="1192" height="2312" rx="138" fill="none" stroke="#374151" stroke-width="6"/>
    <rect x="520" y="110" width="200" height="34" rx="17" fill="#000" stroke="#1f2937" stroke-width="4"/>
    <circle cx="770" cy="127" r="14" fill="#0b1220" stroke="#1f2937" stroke-width="4"/></svg>`, true],
  // Overlay for the offline beat: the app shows no network state of its own.
  badge_offline: [900, 200, `<div style="position:absolute;inset:20px;border-radius:999px;background:#1c2333;display:flex;align-items:center;justify-content:center;gap:28px;box-shadow:0 12px 30px rgba(0,0,0,.35);border:5px solid #f6b400">
    <span style="font-size:84px">✈️</span><span style="font-size:62px;font-weight:900">No data. <b style="color:#f6b400">Still playing.</b></span></div>`, true],
  lower_third_unicef: [1600, 160, `<div style="position:absolute;inset:16px;border-radius:24px;background:rgba(28,35,51,.92);display:flex;align-items:center;padding:0 40px;border-left:16px solid #f6b400">
    <span style="font-size:42px;font-weight:800;white-space:nowrap">10.2 million primary-age children out of school · UNICEF Nigeria</span></div>`, true],
};

(async () => {
  const browser = await chromium.launch();
  const only = process.argv.slice(3);
  for (const [name, [w, h, body, transparent]] of Object.entries(pages)) {
    if (only.length && !only.includes(name)) continue;
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8">${css}</head><body style="background:${transparent ? 'transparent' : '#0b8a4a'}">${body}</body></html>`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, name + '.png'), omitBackground: !!transparent });
    await page.close();
    console.log('made', name);
  }
  await browser.close();
})();
