const W = 1080, H = 1920;
const FPS = 24;
const DUR = 16 * 4 * 60 / 72;
const GAP = 120;
const WORLD_W = 6 * W + 5 * GAP;
const WORLD_CX = WORLD_W / 2;
const Y_CENTER = H / 2;
const FRAME = { x0: 48, y0: 52, x1: 1032, y1: 1868 };
const PAL = {
  paper: '#eee2c6', paperD: '#e2d3b0', mount: '#c9b690', mountD: '#b19d74',
  sumi: '#231f1c', sumiL: '#4a4540', prus: '#1d3a66', prusD: '#13284a', prusL: '#4d6f98',
  sky: '#8db0c6', skyL: '#bcd0d6', grey: '#8b8a80', greyL: '#b3b0a2',
  beni: '#b8412f', beniL: '#e3a08a', ochre: '#cf9f4a', ochreL: '#e2c27e',
  straw: '#c9a45c', wood: '#8a6a48', woodD: '#5e4631', woodL: '#b08d63',
  indigo: '#2c4a70', blueGrey: '#5f7590', pale: '#f3e7c6',
};

const canvas = document.getElementById('film');
const ctx = canvas.getContext('2d', { alpha: false });
canvas.width = W;
canvas.height = H;

let timing = null;
let plates = [];
let textures = null;
let gateLeft = null;
let gateRight = null;
let READY = false;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const makeCanvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6D2B79F5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

function makeTextures() {
  const paperSmall = makeCanvas(W / 2, H / 2);
  const px = paperSmall.getContext('2d');
  const id = px.createImageData(paperSmall.width, paperSmall.height);
  const R = rng(1701);
  const [pr, pg, pb] = hex(PAL.paper);
  for (let y = 0; y < paperSmall.height; y++) {
    for (let x = 0; x < paperSmall.width; x++) {
      const i = (y * paperSmall.width + x) * 4;
      const n = (R() - 0.5) * 13;
      const e = Math.max(0, (Math.abs(x - paperSmall.width / 2) / (paperSmall.width / 2)) - 0.62) * 9;
      id.data[i] = pr + n - e;
      id.data[i + 1] = pg + n * 0.94 - e * 0.86;
      id.data[i + 2] = pb + n * 0.76 - e * 0.62;
      id.data[i + 3] = 255;
    }
  }
  px.putImageData(id, 0, 0);
  px.save();
  px.lineCap = 'round';
  const fibers = rng(1702);
  for (let i = 0; i < 1500; i++) {
    const x = fibers() * paperSmall.width, y = fibers() * paperSmall.height;
    const len = 4 + fibers() * 30, a = fibers() * 0.22;
    px.strokeStyle = fibers() > 0.55 ? `rgba(255,250,235,${a})` : `rgba(124,100,65,${a * 0.7})`;
    px.lineWidth = 0.25 + fibers() * 0.55;
    px.beginPath(); px.moveTo(x, y);
    px.quadraticCurveTo(x + len * 0.45, y + (fibers() - 0.5) * 5, x + len, y + (fibers() - 0.5) * 9);
    px.stroke();
  }
  px.restore();
  const paper = makeCanvas();
  paper.getContext('2d').drawImage(paperSmall, 0, 0, W, H);
  const pctx = paper.getContext('2d');
  const age = pctx.createRadialGradient(W / 2, H / 2, 350, W / 2, H / 2, 1180);
  age.addColorStop(0, 'rgba(145,110,62,0)');
  age.addColorStop(1, 'rgba(132,95,50,.11)');
  pctx.fillStyle = age; pctx.fillRect(0, 0, W, H);

  const grain = makeCanvas();
  const gx = grain.getContext('2d');
  const G = rng(1703);
  gx.lineCap = 'round'; gx.lineJoin = 'round';
  for (let i = 0; i < 210; i++) {
    const base = G() * H, phase = G() * Math.PI * 2, amp = 3 + G() * 13, f = 0.003 + G() * 0.009;
    gx.strokeStyle = `rgba(35,31,28,${0.035 + G() * 0.07})`;
    gx.lineWidth = 0.5 + G() * 1.0;
    gx.beginPath();
    for (let x = -10; x <= W + 10; x += 20) {
      const y = base + Math.sin(x * f + phase) * amp + Math.sin(x * f * 0.31 + phase * 2) * amp * 0.38;
      if (x < 0) gx.moveTo(x, y); else gx.lineTo(x, y);
    }
    gx.stroke();
  }
  // A few growth-ring knots, softly carved rather than graphic circles.
  for (const [cx, cy] of [[250, 470], [820, 1280], [740, 340]]) {
    gx.strokeStyle = 'rgba(35,31,28,.045)'; gx.lineWidth = 0.9;
    for (let r = 12; r < 72; r += 14) {
      gx.beginPath(); gx.ellipse(cx, cy, r * 1.7, r, 0.04, 0.15, Math.PI * 1.73); gx.stroke();
    }
  }

  const baren = makeCanvas();
  const bx = baren.getContext('2d');
  const B = rng(1704);
  bx.filter = 'blur(4px)'; bx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const cx = B() * W, cy = B() * H, r = 35 + B() * 155, a = B() * Math.PI * 2;
    bx.strokeStyle = `rgba(0,0,0,${0.035 + B() * 0.09})`;
    bx.lineWidth = 10 + B() * 27;
    bx.beginPath(); bx.arc(cx, cy, r, a, a + 1.1 + B() * 3.4); bx.stroke();
  }
  for (let i = 0; i < 48; i++) {
    let x = B() * W, y = B() * H;
    bx.strokeStyle = `rgba(0,0,0,${0.025 + B() * 0.055})`;
    bx.lineWidth = 12 + B() * 22; bx.beginPath(); bx.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += 55 + B() * 55; y += (k % 2 ? 1 : -1) * (22 + B() * 38); bx.lineTo(x, y); }
    bx.stroke();
  }
  bx.filter = 'none';

  const speck = makeCanvas(W / 2, H / 2);
  const sx = speck.getContext('2d');
  const S = rng(1705);
  for (let i = 0; i < 4300; i++) {
    sx.fillStyle = `rgba(20,18,17,${0.06 + S() * 0.26})`;
    sx.beginPath(); sx.arc(S() * speck.width, S() * speck.height, 0.25 + S() * 1.1, 0, Math.PI * 2); sx.fill();
  }
  return { paper, grain, baren, speck };
}

textures = makeTextures();
const workLayer = makeCanvas();
const workCtx = workLayer.getContext('2d');
function applyBlockTexture(c, strength = 1) {
  c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.14 * strength; c.drawImage(textures.grain, 0, 0); c.restore();
  c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.21 * strength; c.drawImage(textures.baren, 0, 0); c.globalAlpha = 0.23 * strength; c.drawImage(textures.speck, 0, 0, W, H); c.restore();
}
function pigment(dst, drawShape, color, offset = [0, 0], strength = 1) {
  workCtx.setTransform(1, 0, 0, 1, 0, 0); workCtx.clearRect(0, 0, W, H);
  workCtx.fillStyle = color; drawShape(workCtx);
  applyBlockTexture(workCtx, strength);
  dst.drawImage(workLayer, offset[0], offset[1]);
}
function stroke(ctx2, drawShape, color = PAL.sumi, width = 2.8) {
  ctx2.save(); ctx2.strokeStyle = color; ctx2.lineWidth = width; ctx2.lineJoin = 'round'; ctx2.lineCap = 'round';
  drawShape(ctx2); ctx2.stroke(); ctx2.restore();
}
function fillPoly(c, pts) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function makeBokashi(seed = 0) {
  const c = makeCanvas(W / 2, H / 2), x = c.getContext('2d');
  const img = x.createImageData(c.width, c.height), top = hex(PAL.prusD), bot = hex(PAL.skyL);
  for (let col = 0; col < c.width; col++) {
    const wobble = Math.sin(col * 0.019 + seed) * 11 + Math.sin(col * 0.006 + seed * 1.7) * 15;
    for (let row = 0; row < c.height; row++) {
      let u = clamp((row - 48 - wobble) / (c.height * 0.79));
      u = Math.pow(u, 0.83);
      const i = (row * c.width + col) * 4;
      img.data[i] = lerp(top[0], bot[0], u);
      img.data[i + 1] = lerp(top[1], bot[1], u);
      img.data[i + 2] = lerp(top[2], bot[2], u);
      img.data[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  const full = makeCanvas(); full.getContext('2d').drawImage(c, 0, 0, W, H);
  return full;
}
const sky = makeBokashi(3.4);

function drawPaperBase(c) {
  c.drawImage(textures.paper, 0, 0);
  // Outer mount and paper edge: a physical sheet, not a vector card.
  c.fillStyle = 'rgba(155,125,78,.10)'; c.fillRect(18, 22, W - 36, H - 44);
  c.drawImage(textures.paper, 22, 26, W - 44, H - 52);
}
function drawFrame(c, breakBottom = false) {
  c.save(); c.strokeStyle = PAL.sumi; c.lineWidth = 3.0;
  c.beginPath(); c.moveTo(FRAME.x0, FRAME.y0); c.lineTo(FRAME.x1, FRAME.y0); c.lineTo(FRAME.x1, FRAME.y1); c.lineTo(FRAME.x0, FRAME.y1); c.closePath(); c.stroke();
  c.lineWidth = 1.15;
  c.beginPath(); c.moveTo(FRAME.x0 + 7, FRAME.y0 + 7); c.lineTo(FRAME.x1 - 7, FRAME.y0 + 7); c.lineTo(FRAME.x1 - 7, FRAME.y1 - 7);
  if (breakBottom) {
    c.lineTo(635, FRAME.y1 - 7); c.moveTo(447, FRAME.y1 - 7); c.lineTo(FRAME.x0 + 7, FRAME.y1 - 7);
  } else {
    c.lineTo(FRAME.x0 + 7, FRAME.y1 - 7);
  }
  c.lineTo(FRAME.x0 + 7, FRAME.y0 + 7); c.stroke(); c.restore();
}

function makeDoorPanel(seed = 1) {
  const w = 222, h = 470, c = makeCanvas(w, h), x = c.getContext('2d');
  x.fillStyle = PAL.wood; x.fillRect(0, 0, w, h);
  // Separate print blocks: warm panels sit slightly out of register under the key lines.
  x.fillStyle = PAL.ochre; x.fillRect(5, 5, w - 10, h - 10);
  x.fillStyle = PAL.woodL; x.fillRect(15, 22, w - 30, 105);
  x.fillStyle = PAL.ochreL; x.fillRect(15, 135, w - 30, 100);
  x.fillStyle = PAL.woodL; x.fillRect(15, 244, w - 30, 100);
  x.fillStyle = PAL.ochre; x.fillRect(15, 353, w - 30, 94);
  x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.18; x.drawImage(textures.grain, -seed * 47, -seed * 61, w, h); x.restore();
  x.save(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.17; x.drawImage(textures.baren, -seed * 36, -seed * 55, w, h); x.globalAlpha = 0.2; x.drawImage(textures.speck, 0, 0, w, h); x.restore();
  x.strokeStyle = PAL.sumi; x.lineWidth = 3; x.strokeRect(4, 4, w - 8, h - 8);
  x.lineWidth = 2.1;
  for (const y of [128, 238, 347]) { x.beginPath(); x.moveTo(12, y); x.lineTo(w - 12, y); x.stroke(); }
  x.lineWidth = 1.1; x.beginPath(); x.moveTo(w / 2, 18); x.lineTo(w / 2, h - 18); x.stroke();
  // A small paper-colored handle, not a symbol or sacred object.
  x.fillStyle = PAL.paper; x.fillRect(w - 28, h * 0.49, 13, 44); x.strokeRect(w - 28, h * 0.49, 13, 44);
  return c;
}
const doorLeft = makeDoorPanel(2);
const doorRight = makeDoorPanel(5);

function drawGateFrame(c) {
  pigment(c, x => {
    x.fillRect(276, 632, 42, 620); x.fillRect(762, 632, 42, 620); x.fillRect(258, 620, 564, 48);
    x.fillRect(296, 674, 20, 42); x.fillRect(764, 674, 20, 42);
  }, PAL.wood, [1.6, -1.2], 0.9);
  stroke(c, x => { x.beginPath(); x.moveTo(276, 632); x.lineTo(276, 1250); x.moveTo(318, 632); x.lineTo(318, 1250); x.moveTo(762, 632); x.lineTo(762, 1250); x.moveTo(804, 632); x.lineTo(804, 1250); x.moveTo(258, 620); x.lineTo(822, 620); x.lineTo(822, 668); x.lineTo(258, 668); x.closePath(); }, PAL.sumi, 2.8);
  // Carved grain on the gate posts follows the wood block, not perspective shading.
  c.save(); c.strokeStyle = 'rgba(35,31,28,.37)'; c.lineWidth = 1.0;
  for (let i = 0; i < 12; i++) {
    const y = 670 + i * 45;
    c.beginPath(); c.moveTo(286 + (i % 3) * 2, y); c.lineTo(307 + (i % 4), y + 15); c.moveTo(772 + (i % 3) * 2, y + 8); c.lineTo(792 + (i % 4), y + 21); c.stroke();
  }
  c.restore();
}
function drawDoors(c, open = 0, y = 716) {
  const leftX = 318 - 218 * open;
  const rightX = 540 + 218 * open;
  c.drawImage(doorLeft, leftX, y);
  c.drawImage(doorRight, rightX, y);
}
function drawPaperPath(c, open = 1, throughBorder = false) {
  if (open <= 0.01) return;
  const top = 1110, bottom = throughBorder ? 1950 : 1810;
  const halfTop = 26 + 78 * open, halfBottom = 52 + 236 * open;
  c.save();
  c.globalAlpha = clamp(open);
  c.beginPath();
  c.moveTo(540 - halfTop, top); c.quadraticCurveTo(496 - halfTop * 0.4, 1440, 540 - halfBottom, bottom);
  c.lineTo(540 + halfBottom, bottom); c.quadraticCurveTo(590 + halfTop * 0.4, 1440, 540 + halfTop, top); c.closePath(); c.clip();
  c.fillStyle = PAL.paper; c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.40; c.drawImage(textures.paper, 0, 0);
  c.restore();
}
function drawTraveler(c, x = 224, y = 1320, step = 0) {
  const bob = step ? Math.sin(step * Math.PI * 2) * 3 : 0;
  c.save(); c.translate(x, y + bob);
  // Anonymous, faceless rain-cloak silhouette; no hat, insignia, or sacred costume.
  c.fillStyle = PAL.indigo; c.beginPath(); c.moveTo(38, 38); c.quadraticCurveTo(58, 2, 78, 38); c.lineTo(89, 61); c.quadraticCurveTo(82, 74, 68, 73); c.lineTo(64, 84); c.quadraticCurveTo(104, 110, 116, 168); c.lineTo(106, 179); c.lineTo(8, 179); c.lineTo(0, 166); c.quadraticCurveTo(15, 111, 52, 84); c.lineTo(42, 73); c.quadraticCurveTo(24, 70, 21, 61); c.closePath(); c.fill();
  c.strokeStyle = PAL.sumi; c.lineWidth = 2.6; c.beginPath(); c.moveTo(38, 38); c.quadraticCurveTo(58, 2, 78, 38); c.lineTo(89, 61); c.quadraticCurveTo(82, 74, 68, 73); c.lineTo(64, 84); c.quadraticCurveTo(104, 110, 116, 168); c.lineTo(106, 179); c.lineTo(8, 179); c.lineTo(0, 166); c.quadraticCurveTo(15, 111, 52, 84); c.lineTo(42, 73); c.quadraticCurveTo(24, 70, 21, 61); c.closePath(); c.stroke();
  c.fillStyle = PAL.straw; c.fillRect(50, 94, 10, 62); c.strokeStyle = PAL.sumi; c.lineWidth = 1.4; c.strokeRect(50, 94, 10, 62);
  c.fillStyle = PAL.sumi; c.fillRect(27, 170, 28, 8); c.fillRect(76, 170, 28, 8);
  c.restore();
}
function drawInkStain(c, side = 0) {
  const pts = side === 1
    ? [[900, 90], [1025, 115], [1020, 355], [960, 418], [875, 390], [842, 278], [880, 204]]
    : [[56, 138], [150, 92], [258, 148], [280, 238], [221, 302], [126, 285], [70, 356], [44, 282]];
  pigment(c, x => fillPoly(x, pts), PAL.sumi, [0, 0], 0.75);
  stroke(c, x => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath(); }, PAL.sumiL, 2.2);
  // Small breaks cut into the stain keep it a printed block, not a black digital gradient.
  c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = PAL.paper;
  for (let i = 0; i < 11; i++) {
    const x = side === 1 ? 875 + i * 11 : 75 + i * 14;
    const y = side === 1 ? 130 + (i % 4) * 48 : 160 + (i % 5) * 26;
    c.fillRect(x, y, 4 + (i % 3), 14 + (i % 4) * 4);
  }
  c.restore();
}
function drawLowBands(c) {
  pigment(c, x => {
    x.beginPath(); x.moveTo(58, 1040); x.lineTo(210, 1002); x.lineTo(390, 1023); x.lineTo(575, 984); x.lineTo(765, 1020); x.lineTo(1022, 986); x.lineTo(1022, 1300); x.lineTo(58, 1300); x.closePath(); x.fill();
  }, PAL.prusL, [-1.6, 1.1], 0.9);
  pigment(c, x => {
    x.beginPath(); x.moveTo(58, 1190); x.lineTo(232, 1161); x.lineTo(398, 1185); x.lineTo(624, 1134); x.lineTo(824, 1172); x.lineTo(1022, 1146); x.lineTo(1022, 1840); x.lineTo(58, 1840); x.closePath(); x.fill();
  }, PAL.prus, [2.0, -1.3], 1.0);
  stroke(c, x => {
    x.beginPath(); x.moveTo(60, 1190); x.lineTo(232, 1161); x.lineTo(398, 1185); x.lineTo(624, 1134); x.lineTo(824, 1172); x.lineTo(1020, 1146);
  }, PAL.sumi, 2.8);
  c.save(); c.strokeStyle = 'rgba(238,226,198,.56)'; c.lineWidth = 2.0;
  for (let i = 0; i < 10; i++) {
    const y = 1265 + i * 53;
    c.beginPath(); c.moveTo(84 + (i % 3) * 18, y); c.quadraticCurveTo(420, y - 14 + (i % 2) * 16, 720 + (i % 2) * 22, y + 5); c.stroke();
  }
  c.restore();
}
/*
Tanzil Quran Text
Copyright (C) 2007-2021 Tanzil Project
License: Creative Commons Attribution 3.0
This copy of the Quran text is carefully produced, highly
verified and continuously monitored by a group of specialists
in Tanzil Project.
TERMS OF USE:
- Permission is granted to copy and distribute verbatim copies
  of this text, but CHANGING IT IS NOT ALLOWED.
- This Quran text can be used in any website or application,
  provided that its source (Tanzil Project) is clearly indicated,
  and a link is made to tanzil.net to enable users to keep
  track of changes.
- This copyright notice shall be included in all verbatim copies
  of the text, and shall be reproduced appropriately in all files
  derived from or containing substantial portion of this text.
See https://tanzil.net/docs/text_license
*/
function makeArabicLines() {
  return [
    'قُلْ يَٰعِبَادِىَ ٱلَّذِينَ',
    'أَسْرَفُوا۟ عَلَىٰٓ أَنفُسِهِمْ',
    'لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ',
    'إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا',
    'إِنَّهُۥ هُوَ ٱلْغَفُورُ ٱلرَّحِيمُ',
  ];
}
const ARABIC_LINES = makeArabicLines();
const ARABIC_FULL = ARABIC_LINES.join(' ');
function drawArabicPanel(c) {
  const x0 = 74, y0 = 304, w = 790, h = 790;
  c.fillStyle = PAL.pale; c.fillRect(x0, y0, w, h);
  c.fillStyle = PAL.beniL; c.fillRect(x0, y0, w, 74);
  c.strokeStyle = PAL.sumi; c.lineWidth = 3; c.strokeRect(x0, y0, w, h);
  c.lineWidth = 1.2; c.strokeRect(x0 + 7, y0 + 7, w - 14, h - 14);
  c.fillStyle = PAL.sumi; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
  c.font = '500 30px "Shippori Mincho"'; c.fillText('QUR’AN  ·  39:53', x0 + w / 2, y0 + 39);
  c.direction = 'rtl'; c.font = '400 45px "Amiri Quran"';
  const lineY = [430, 535, 640, 745, 850];
  ARABIC_LINES.forEach((line, i) => c.fillText(line, x0 + w / 2, y0 + lineY[i] - 304));
  c.direction = 'ltr'; c.fillStyle = PAL.beni; c.fillRect(x0 + 265, y0 + 704, 260, 54);
  c.fillStyle = PAL.pale; c.font = '500 25px "Shippori Mincho"'; c.fillText('MEANING', x0 + w / 2, y0 + 732);
}
function drawVerticalCartouche(c, title, sealSeed = 3) {
  const x0 = 868, y0 = 154, w = 132, h = 484;
  c.fillStyle = PAL.pale; c.fillRect(x0, y0, w, h);
  c.fillStyle = PAL.beniL; c.fillRect(x0, y0, w, 56);
  c.strokeStyle = PAL.sumi; c.lineWidth = 3; c.strokeRect(x0, y0, w, h);
  c.lineWidth = 1.1; c.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12);
  c.fillStyle = PAL.sumi; c.font = '500 21px "Shippori Mincho"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillText('39:53', x0 + w / 2, y0 + 28);
  const letters = [...title.replaceAll(' ', '')];
  const sz = letters.length > 8 ? 31 : 38;
  c.font = `500 ${sz}px "Shippori Mincho"`; c.fillStyle = PAL.sumi;
  const step = Math.min(50, (h - 95) / Math.max(letters.length, 1));
  letters.forEach((ch, i) => c.fillText(ch, x0 + w / 2, y0 + 82 + i * step));
  drawSeal(c, x0 + w / 2, y0 + h + 48, 74, sealSeed);
}
function drawSeal(c, cx, cy, size = 74, seed = 2) {
  const R = rng(seed * 1103 + 17), x = cx - size / 2, y = cy - size / 2;
  c.save(); c.fillStyle = PAL.beni; c.beginPath();
  c.moveTo(x + R() * 5, y + 2); c.lineTo(x + size - 2, y + R() * 5); c.lineTo(x + size - R() * 5, y + size - 2); c.lineTo(x + 2, y + size - R() * 5); c.closePath(); c.fill();
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 38; i++) { c.globalAlpha = 0.18 + R() * 0.42; c.beginPath(); c.arc(x + R() * size, y + R() * size, 0.6 + R() * 1.3, 0, Math.PI * 2); c.fill(); }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.fillStyle = PAL.pale; c.font = '500 45px "Shippori Mincho"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillText('慈', cx, cy + 2);
  c.restore();
}
function drawEndCard(c) {
  const x0 = 88, y0 = 796, w = 800, h = 286;
  c.fillStyle = PAL.pale; c.fillRect(x0, y0, w, h);
  c.fillStyle = PAL.beniL; c.fillRect(x0, y0, w, 60);
  c.strokeStyle = PAL.sumi; c.lineWidth = 3; c.strokeRect(x0, y0, w, h);
  c.lineWidth = 1.15; c.strokeRect(x0 + 7, y0 + 7, w - 14, h - 14);
  c.fillStyle = PAL.sumi; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
  c.font = '500 29px "Shippori Mincho"'; c.fillText('BEYOND MERCY?', x0 + w / 2, y0 + 31);
  c.font = '500 58px "Shippori Mincho"'; c.fillText('QUR’AN 39:53', x0 + w / 2, y0 + 135);
  c.font = '500 31px "Shippori Mincho"'; c.fillText('READ IT FOR YOURSELF', x0 + w / 2, y0 + 222);
  drawSeal(c, x0 + w - 34, y0 + h - 2, 68, 53);
}
function drawBackground(c, type, index) {
  c.drawImage(sky, 0, 0);
  // Distant flat reedbank: no converging perspective or shaded terrain.
  pigment(c, x => {
    x.beginPath(); x.moveTo(58, 930); x.lineTo(176, 900); x.lineTo(310, 914); x.lineTo(430, 880); x.lineTo(578, 915); x.lineTo(740, 884); x.lineTo(880, 908); x.lineTo(1022, 872); x.lineTo(1022, 1270); x.lineTo(58, 1270); x.closePath(); x.fill();
  }, PAL.prusL, [-1.8, 1.0], 0.9);
  drawLowBands(c);
  drawInkStain(c, index % 2);
  // A small dark cloud block stays at the margin after the gate opens.
  pigment(c, x => {
    x.beginPath(); x.moveTo(720, 202); x.lineTo(830, 176); x.lineTo(867, 207); x.lineTo(838, 272); x.lineTo(742, 288); x.closePath(); x.fill();
  }, PAL.prusD, [1.2, -0.6], 0.7);
  if (type !== 'abstract') drawGateFrame(c);
  if (type === 'closed' || type === 'verse') {
    drawDoors(c, 0);
    drawTraveler(c, 208, 1328, 0);
  } else if (type === 'open') {
    drawPaperPath(c, 1, false); drawDoors(c, 1); drawTraveler(c, 432, 1328, 0);
  } else if (type === 'end') {
    drawPaperPath(c, 0.92, false); drawDoors(c, 1); drawTraveler(c, 432, 1328, 0);
  }
}
function drawOpeningPrint(c) {
  c.drawImage(textures.paper, 0, 0);
  const pts = [[90, 700], [155, 535], [300, 460], [438, 520], [547, 665], [738, 558], [907, 640], [970, 833], [910, 1030], [760, 1114], [584, 1062], [440, 1200], [246, 1120], [112, 1006]];
  pigment(c, x => fillPoly(x, pts), PAL.sumi, [0, 0], 0.9);
  stroke(c, x => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath(); }, PAL.sumiL, 3.0);
  c.save(); c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 26; i++) { c.fillStyle = PAL.paper; c.fillRect(145 + i * 29, 630 + Math.sin(i * 0.72) * 48, 8 + (i % 4) * 3, 40 + (i % 5) * 10); }
  c.restore();
  // A few separated Prussian-blue blocks give the ink its printed context.
  pigment(c, x => {
    x.beginPath(); x.moveTo(82, 1370); x.lineTo(288, 1290); x.lineTo(438, 1360); x.lineTo(388, 1550); x.lineTo(72, 1540); x.closePath(); x.fill();
  }, PAL.prus, [1.3, -1], 0.8);
}
function makePlate(title, type, index) {
  const p = makeCanvas(), c = p.getContext('2d');
  drawPaperBase(c);
  c.save(); c.beginPath(); c.rect(FRAME.x0 + 3, FRAME.y0 + 3, FRAME.x1 - FRAME.x0 - 6, FRAME.y1 - FRAME.y0 - 6); c.clip();
  if (type === 'abstract') drawOpeningPrint(c); else drawBackground(c, type, index);
  if (type === 'verse') drawArabicPanel(c);
  c.restore();
  drawFrame(c, type === 'open');
  drawVerticalCartouche(c, title, index + 2);
  if (type === 'end') drawEndCard(c);
  // The verse panel’s cream edge is re-inked on top of the rain and the landscape.
  return p;
}

function drawMount(ctx2) {
  ctx2.fillStyle = PAL.mount; ctx2.fillRect(-40, -20, WORLD_W + 80, H + 40);
  ctx2.save(); ctx2.globalAlpha = 0.42; ctx2.globalCompositeOperation = 'multiply';
  ctx2.drawImage(textures.paper, 0, 0, WORLD_W, H); ctx2.restore();
  ctx2.fillStyle = PAL.mountD; ctx2.fillRect(-20, 18, WORLD_W + 40, 18); ctx2.fillRect(-20, H - 36, WORLD_W + 40, 18);
  // Two simple wood rollers at the scroll ends; flat pigment, not 3D shading.
  for (const x of [-22, WORLD_W - 26]) {
    ctx2.fillStyle = PAL.wood; ctx2.fillRect(x, 0, 26, H);
    ctx2.fillStyle = PAL.woodL; ctx2.fillRect(x + 5, 0, 5, H);
    ctx2.fillStyle = PAL.sumi; ctx2.fillRect(x, 0, 2, H); ctx2.fillRect(x + 24, 0, 2, H);
  }
}
function drawRain(ctx2, plateX, t, plateIndex) {
  const frame = Math.floor(t * 12);
  ctx2.save();
  ctx2.beginPath(); ctx2.rect(plateX + FRAME.x0 + 8, FRAME.y0 + 15, FRAME.x1 - FRAME.x0 - 16, FRAME.y1 - FRAME.y0 - 80); ctx2.clip();
  ctx2.lineWidth = 1.15; ctx2.strokeStyle = 'rgba(19,40,74,.33)';
  const shift = (frame * 19) % 170;
  for (let i = 0; i < 46; i++) {
    const x = plateX + 66 + ((i * 83 + 17) % 930);
    const y = 92 + ((i * 137 + shift) % 1270);
    if (plateIndex === 2 && y > 300 && y < 1110) continue;
    ctx2.beginPath(); ctx2.moveTo(x, y); ctx2.lineTo(x - 22, y + 86); ctx2.stroke();
  }
  ctx2.strokeStyle = 'rgba(35,31,28,.19)'; ctx2.lineWidth = 0.8;
  for (let i = 0; i < 19; i++) {
    const x = plateX + 50 + ((i * 147 + 53) % 950);
    const y = 150 + ((i * 191 + shift * 0.72) % 1160);
    if (plateIndex === 2 && y > 300 && y < 1110) continue;
    ctx2.beginPath(); ctx2.moveTo(x, y); ctx2.lineTo(x + 15, y + 68); ctx2.stroke();
  }
  ctx2.restore();
}
function drawAnimatedGate(ctx2, plateX, t, open) {
  ctx2.save(); ctx2.translate(plateX, 0);
  drawPaperPath(ctx2, open, false);
  const xL = 318 - 218 * open, xR = 540 + 218 * open;
  ctx2.drawImage(doorLeft, xL, 716); ctx2.drawImage(doorRight, xR, 716);
  if (open > 0.45) {
    ctx2.strokeStyle = 'rgba(35,31,28,.45)'; ctx2.lineWidth = 1.5;
    ctx2.beginPath(); ctx2.moveTo(296, 716); ctx2.lineTo(296, 1200); ctx2.moveTo(784, 716); ctx2.lineTo(784, 1200); ctx2.stroke();
  }
  // The anonymous traveler moves through the opening with the printed panel; no face or lip-sync rig.
  drawTraveler(ctx2, lerp(208, 418, open), 1328, t * 1.25 * open);
  ctx2.restore();
}

function cameraAt(t) {
  const C = Array.from({ length: 6 }, (_, i) => i * (W + GAP) + W / 2);
  const slide = (a, b, t0, t1) => lerp(a, b, smooth((t - t0) / (t1 - t0)));
  if (t < 3.5) return { cx: C[0], cy: Y_CENTER, z: lerp(2.35, 1, smooth(t / 3.5)) };
  if (t < 4.2) return { cx: slide(C[0], C[1], 3.5, 4.2), cy: Y_CENTER, z: 1 };
  if (t < 7.55) return { cx: C[1], cy: Y_CENTER, z: 1 };
  if (t < 8.25) return { cx: slide(C[1], C[2], 7.55, 8.25), cy: Y_CENTER, z: 1 };
  if (t < 20.58) return { cx: C[2], cy: Y_CENTER, z: 1 + 0.035 * smooth((t - 8.25) / 12.33) };
  if (t < 21.38) return { cx: slide(C[2], C[3], 20.58, 21.38), cy: Y_CENTER, z: lerp(1.035, 1, smooth((t - 20.58) / 0.8)) };
  if (t < 28.35) return { cx: C[3], cy: Y_CENTER, z: 1 };
  if (t < 29.05) return { cx: slide(C[3], C[4], 28.35, 29.05), cy: Y_CENTER, z: 1 };
  if (t < 40.5) return { cx: C[4], cy: Y_CENTER, z: 1 };
  if (t < 45.2) return { cx: slide(C[4], WORLD_CX, 40.5, 45.2), cy: Y_CENTER, z: lerp(1, 0.145, smooth((t - 40.5) / 4.7)) };
  if (t < 48.33) return { cx: slide(WORLD_CX, C[5], 45.2, 48.33), cy: Y_CENTER, z: lerp(0.145, 1, smooth((t - 45.2) / 3.13)) };
  return { cx: C[5], cy: Y_CENTER, z: 1 };
}
function drawWorld(t) {
  const cam = cameraAt(t);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.cx, -cam.cy);
  drawMount(ctx);
  const starts = [];
  for (let i = 0; i < plates.length; i++) {
    const x = i * (W + GAP); starts.push(x); ctx.drawImage(plates[i], x, 0);
  }
  for (let i = 1; i <= 4; i++) drawRain(ctx, starts[i], t, i);
  const openStart = timing?.cues?.find(c => c.id === '05-guardrail')?.voice_start ?? 17.18;
  const open = smooth((t - openStart - 0.25) / 2.45);
  drawAnimatedGate(ctx, starts[3], t, open);
  ctx.restore();
}
function wrapText(c, text, maxWidth) {
  c.font = '500 42px "Shippori Mincho"';
  const words = text.split(/\s+/); const lines = []; let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && c.measureText(next).width > maxWidth) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
function activeCaption(t) {
  if (!timing?.cues) return null;
  return timing.cues.find(c => t >= c.caption_start && t < c.caption_end) || null;
}
function drawCaption(t) {
  const cue = activeCaption(t); if (!cue) return;
  const alpha = Math.min(clamp((t - cue.caption_start + 0.03) / 0.16), clamp((cue.caption_end - t) / 0.14));
  if (alpha <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
  const lines = wrapText(ctx, cue.text, 730);
  const lineH = 51, h = 60 + lines.length * lineH, w = 930, x0 = (W - w) / 2, y0 = H - 86 - h;
  ctx.fillStyle = 'rgba(243,231,198,.98)'; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = PAL.sumi; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, w, h);
  ctx.lineWidth = 1.1; ctx.strokeRect(x0 + 7, y0 + 7, w - 14, h - 14);
  drawSeal(ctx, x0 + 71, y0 + h / 2, 70, 29);
  ctx.fillStyle = PAL.sumi; ctx.font = '500 42px "Shippori Mincho"'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
  const textX = x0 + 137, textY = y0 + h / 2 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, textX, textY + i * lineH));
  ctx.restore();
}
function render(t) {
  if (!READY) return;
  const time = clamp(t, 0, DUR);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#161a22'; ctx.fillRect(0, 0, W, H);
  drawWorld(time);
  drawCaption(time);
}
function textElements(t) {
  const q = [];
  const add = (id, text, x0, y0, x1, y1, extra = {}) => q.push({ id, text, x0, y0, x1, y1, ...extra });
  if (t >= 4.2 && t < 7.55) add('page-title-fear', 'FEAR', 862, 154, 1002, 642);
  if (t >= 8.25 && t < 20.58) {
    add('page-title-verse', '39:53', 862, 154, 1002, 642);
    add('verse-reference-label', 'QUR’AN · 39:53', 74, 304, 864, 378);
    add('verse-arabic', ARABIC_FULL, 88, 424, 850, 866);
    add('meaning-label', 'MEANING', 339, 1008, 599, 1062);
  }
  if (t >= 21.38 && t < 28.35) add('page-title-hope', 'HOPE', 862, 154, 1002, 642);
  if (t >= 29.05 && t < 40.5) add('page-title-return', 'RETURN', 862, 154, 1002, 642);
  if (t >= 40.5 && t < 48.33) {
    add('scroll-sheet-titles', 'MERCY FEAR 39:53 HOPE RETURN READ', 0, 0, W, H, { pass: true });
  }
  if (t >= 45.2 && t < 48.33) {
    add('endcard-transition', 'BEYOND MERCY? QUR’AN 39:53 READ IT FOR YOURSELF', 125, 790, 930, 1090, { pass: true });
  }
  if (t >= 48.33) {
    add('endcard-title', 'BEYOND MERCY?', 138, 827, 900, 865);
    add('endcard-reference', 'QUR’AN 39:53', 138, 895, 900, 965);
    add('endcard-invitation', 'READ IT FOR YOURSELF', 138, 971, 900, 1040);
  }
  return q;
}

async function init() {
  const response = await fetch('./audio/timing.json');
  if (!response.ok) throw new Error(`Could not load audio/timing.json (${response.status})`);
  timing = await response.json();
  await Promise.all([
    document.fonts.load('500 42px "Shippori Mincho"', 'QUR’AN 39:53 READ IT FOR YOURSELF'),
    document.fonts.load('400 45px "Amiri Quran"', ARABIC_FULL),
  ]);
  await document.fonts.ready;
  plates = [
    makePlate('MERCY', 'abstract', 0),
    makePlate('FEAR', 'closed', 1),
    makePlate('39:53', 'verse', 2),
    makePlate('HOPE', 'animated', 3),
    makePlate('RETURN', 'open', 4),
    makePlate('READ', 'end', 5),
  ];
  window.DUR = DUR;
  window.EV = timing.ma_silences.map((s, i) => ({ t: s.start, type: 'ma', id: `ma-${i + 1}`, d: s.end - s.start }));
  window.TEXTS = textElements;
  window.render = render;
  READY = true;
  window.READY = true;
  render(0);
}

window.READY = false;
window.DUR = DUR;
window.TEXTS = () => [];
window.render = () => {};
init().catch(e => { console.error(e); window.READY = false; throw e; });
