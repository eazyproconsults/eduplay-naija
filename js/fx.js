// Confetti and sparkle particles drawn on a full-screen canvas.
const COLORS = ['#0b8a4a', '#ffffff', '#f6b400', '#e5484d', '#2f6fed', '#7c4dff', '#22c55e'];
let parts = [];
let running = false;

function canvas() {
  const c = document.getElementById('fx');
  const dpr = window.devicePixelRatio || 1;
  if (c.width !== innerWidth * dpr || c.height !== innerHeight * dpr) {
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  }
  return c;
}

function loop() {
  const c = canvas();
  const g = c.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 40);
  for (const p of parts) {
    p.vy += p.grav; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
    g.save();
    g.globalAlpha = Math.min(1, p.life / 30);
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.fillStyle = p.color;
    if (p.star) {
      g.font = `${p.size * 2}px serif`;
      g.fillText('⭐', -p.size, p.size);
    } else {
      g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    }
    g.restore();
  }
  if (parts.length) requestAnimationFrame(loop);
  else { running = false; g.clearRect(0, 0, innerWidth, innerHeight); }
}

function start() { if (!running) { running = true; requestAnimationFrame(loop); } }

export function confetti(n = 140) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n; i++) {
    parts.push({
      x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 14 - 4, grav: 0.35,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, size: 8 + Math.random() * 8,
      color: COLORS[i % COLORS.length], life: 160 + Math.random() * 60,
    });
  }
  start();
}

export function burst(x, y, n = 18, star = false) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n;
    const s = 3 + Math.random() * 4;
    parts.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, grav: 0.18, rot: 0, vr: 0.2,
      size: star ? 9 : 7, color: COLORS[i % COLORS.length], life: 50, star,
    });
  }
  start();
}

export function burstAt(el, n, star) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, n, star);
}
