// Slot 009 v5 — “A Quiet Current”
// A silent, deterministic Lemo Opuscar page: the generated miniature-style green
// valley is given a very slow camera drift, a moving veil of mist, and faint current.
const W = 860;
const H = 1086;
const DUR = 48;
const TAU = Math.PI * 2;
const canvas = document.getElementById('film');
const ctx = canvas.getContext('2d', { alpha: false });
const plate = new Image();
plate.src = './assets/quiet-current.png';

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6D2B79F5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function smoothstep(a, b, x) {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function makeMist(seed, width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d');
  const random = seeded(seed);
  for (let i = 0; i < 54; i++) {
    const x = random() * width;
    const y = random() * height;
    const rx = 42 + random() * 112;
    const ry = 17 + random() * 44;
    const a = 0.12 + random() * 0.10;
    const grad = g.createRadialGradient(x, y, 1, x, y, rx);
    grad.addColorStop(0, `rgba(246,241,231,${a})`);
    grad.addColorStop(0.68, `rgba(246,241,231,${a * 0.64})`);
    grad.addColorStop(1, 'rgba(246,241,231,0)');
    g.fillStyle = grad;
    g.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  }
  return c;
}
const mistFar = makeMist(1801, 1240, 300);
const mistLow = makeMist(1802, 1100, 250);

function mistLift(t) {
  // A slight opening after the second ayah begins, returned to the first image at the loop.
  return smoothstep(28.6, 32.2, t) * (1 - smoothstep(42.0, 47.6, t));
}

function drawCurrent(t) {
  // Open, broken rings and short current marks sit lightly on the stream.
  // The twelve-second current cycle divides the 48-second reel exactly.
  const marks = [
    { x: 405, y: 774, offset: 0.00, sx: 1.44, sy: 0.36 },
    { x: 466, y: 914, offset: 0.39, sx: 1.62, sy: 0.34 },
  ];
  for (const m of marks) {
    const u = (t / 12 + m.offset) % 1;
    const radius = 5 + 22 * u;
    const alpha = 0.11 * Math.pow(1 - u, 1.45);
    const sway = Math.sin((t / DUR) * TAU + m.offset * TAU) * 2.4;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#5a554e';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(m.x + sway, m.y, radius * m.sx, radius * m.sy, 0.015, 0.1, Math.PI * 1.63);
    ctx.stroke();
    ctx.restore();
  }

  // A handful of soft, broken current marks drift downstream along the painted river.
  const centerAt = y => {
    if (y < 760) return 438 - (y - 690) * 0.95;
    if (y < 812) return 371 + (y - 760) * 1.25;
    if (y < 870) return 436 - (y - 812) * 1.42;
    if (y < 936) return 354 + (y - 870) * 1.10;
    return 427 + (y - 936) * 0.08;
  };
  for (let i = 0; i < 3; i++) {
    const u = (t / 12 + i / 3) % 1;
    const gate = smoothstep(0.02, 0.13, u) * (1 - smoothstep(0.83, 0.98, u));
    const y = 690 + u * 350;
    const x = centerAt(y);
    const sway = Math.sin((t / DUR) * TAU + i * 1.9) * 3.0;
    ctx.save();
    ctx.globalAlpha = 0.13 * gate;
    ctx.strokeStyle = '#686159';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 12 + sway, y);
    ctx.quadraticCurveTo(x + sway, y + 2.5, x + 13 + sway, y + 1.5);
    ctx.stroke();
    ctx.restore();
  }
}

function render(rawT) {
  if (!plate.complete || !plate.naturalWidth) return;
  const t = Math.max(0, Math.min(DUR, Number(rawT) || 0));
  const phase = t / DUR * TAU;
  const lift = mistLift(t);
  const push = smoothstep(0, 29.35, t) * (1 - smoothstep(41.8, 48.0, t));
  const scale = Math.max(W / plate.naturalWidth, H / plate.naturalHeight) * (1 + 0.017 * push);
  const dw = plate.naturalWidth * scale;
  const dh = plate.naturalHeight * scale;
  const driftX = Math.sin(phase) * 4.8;
  const driftY = Math.sin(phase + 0.75) * 2.2;
  const x = (W - dw) * 0.5 + driftX;
  // The tall source contains generous sky. Bias the portrait cover crop down
  // enough to retain the foreground stream within the shorter 860x1086 window.
  const y = (H - dh) * 0.72 + driftY;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#f1ebdd';
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(plate, x, y, dw, dh);

  // The original painting's mist is complemented by a very soft, slow-moving wash.
  // It thins for 3:194 without introducing a literal destination or a new symbol.
  const veil = 0.64 - 0.22 * lift;
  const drift = Math.sin(phase + 0.7) * 17;
  ctx.save();
  ctx.globalAlpha = veil;
  ctx.drawImage(mistFar, -193 + drift, 366, 1240, 298);
  ctx.globalAlpha = veil * 0.55;
  ctx.drawImage(mistLow, -120 - drift * 0.52, 625, 1100, 250);
  ctx.restore();
  drawCurrent(t);
}

window.DUR = DUR;
window.EV = [];
window.TEXTS = () => [];
window.render = render;
plate.onload = () => {
  render(0);
  window.READY = true;
};
plate.onerror = () => { throw new Error('Could not load assets/quiet-current.png'); };
