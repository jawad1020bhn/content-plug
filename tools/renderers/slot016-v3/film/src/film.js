// A Route of Care — a fresh Tabletop App Flythrough for Slot 016.
// The route describes the six verse ideas with fictional paper interfaces; it does not depict people or sacred figures.
import * as THREE from 'three';
import { card, pill, rbox } from './world.js';
import { makeMonster } from './voxel.js';
import * as K from './cards.js';
import { V, clamp, seg, ss, eo, eio, back, arc, pop, beatBounce, squash, hops } from './anim.js';

export const DUR = 33.70;
export const MAT = [1.92, 2.88];
export const VO = [
  { verse: '93:6', t0: .80, t1: 5.32, en: 'Did He not find you an orphan and give [you] refuge?' },
  { verse: '93:7', t0: 5.45, t1: 11.54, en: 'And He found you lost and guided [you],' },
  { verse: '93:8', t0: 11.66, t1: 17.73, en: 'And He found you poor and made [you] self-sufficient.' },
  { verse: '93:9', t0: 17.87, t1: 21.68, en: 'So as for the orphan, do not oppress [him].' },
  { verse: '93:10', t0: 21.79, t1: 26.67, en: 'And as for the petitioner, do not repel [him].' },
  { verse: '93:11', t0: 26.82, t1: 31.49, en: 'But as for the favor of your Lord, report [it].' },
];
export const GLYPHS = 'A ROUTE OF CARE 01 02 03 04 05 06 SHELTER GUIDANCE ENOUGH CARE WELCOME FAVOR QF AD-DUHA ' + VO.map(v => v.en).join(' ');
const C = K.COL, YAX = V(0, 1, 0), TOP = .009;
const mat = (color, roughness = .56, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const CARD = {
  shelter: { c: V(-.39, 0, -.84), w: .68, h: .44, yaw: -.025, no: '01', label: 'SHELTER' },
  guide:   { c: V( .39, 0, -.84), w: .68, h: .44, yaw:  .025, no: '02', label: 'GUIDANCE' },
  enough:  { c: V(-.39, 0,  0.0), w: .68, h: .44, yaw: -.020, no: '03', label: 'ENOUGH' },
  care:    { c: V( .39, 0,  0.0), w: .68, h: .44, yaw:  .020, no: '04', label: 'CARE' },
  welcome: { c: V(-.39, 0,  .84), w: .68, h: .44, yaw: -.018, no: '05', label: 'WELCOME' },
  favor:   { c: V( .39, 0,  .84), w: .68, h: .44, yaw:  .018, no: '06', label: 'FAVOR' },
};
const at = (name, u = 340, v = 220, y = TOP) => {
  const d = CARD[name];
  return V(u / 1000 - d.w / 2, y, v / 1000 - d.h / 2).applyAxisAngle(YAX, d.yaw).add(d.c);
};
const toArt = (rows, palette) => {
  const cells = [];
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') cells.push([i, j, palette[ch]]); }));
  return { w: rows[0].length, h: rows.length, cells };
};

// ── flat, fictional interface art: a one-ink label, clean rule, and a single visual idea ──
function cardBase(c, n, label) {
  K.cardBase(c, 680, 440, `${n}  ${label}`, null, { headH: 94, tagSize: 18, tagCol: C.accent });
  c.fillStyle = C.line; c.fillRect(28, 382, 624, 2);
  c.fillStyle = C.dot;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(568 + i * 15, 409, 4.2, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = C.accent; c.beginPath(); c.arc(568 + (+n - 1) * 15, 409, 4.2, 0, Math.PI * 2); c.fill();
}
function drawShelter(c) {
  cardBase(c, '01', 'SHELTER');
  c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 13; c.strokeStyle = C.ink;
  c.beginPath(); c.moveTo(238, 263); c.lineTo(340, 171); c.lineTo(442, 263); c.stroke();
  c.lineWidth = 10; c.strokeStyle = C.accent; c.beginPath(); c.moveTo(253, 263); c.lineTo(253, 336); c.lineTo(427, 336); c.lineTo(427, 263); c.stroke();
  c.fillStyle = C.faint; K.rr(c, 301, 276, 78, 60, 10); c.fill();
  c.fillStyle = C.mustard; c.beginPath(); c.arc(340, 235, 10, 0, Math.PI * 2); c.fill();
  c.strokeStyle = C.line; c.lineWidth = 5; c.beginPath(); c.moveTo(185, 350); c.lineTo(495, 350); c.stroke();
}
function drawGuide(c) {
  cardBase(c, '02', 'GUIDANCE');
  c.strokeStyle = C.line; c.lineWidth = 7; c.beginPath(); c.arc(340, 266, 105, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = C.dot; c.lineWidth = 4; c.beginPath(); c.arc(340, 266, 74, 0, Math.PI * 2); c.stroke();
  c.setLineDash([9, 10]); c.strokeStyle = C.accent; c.lineWidth = 8; c.beginPath(); c.moveTo(260, 322); c.bezierCurveTo(300, 285, 299, 236, 340, 215); c.bezierCurveTo(374, 197, 400, 217, 414, 191); c.stroke(); c.setLineDash([]);
  c.fillStyle = C.mustard; c.beginPath(); c.arc(414, 191, 13, 0, Math.PI * 2); c.fill();
  c.strokeStyle = C.ink; c.lineWidth = 5; c.beginPath(); c.moveTo(340, 162); c.lineTo(340, 192); c.stroke();
}
function drawEnough(c) {
  cardBase(c, '03', 'ENOUGH');
  c.strokeStyle = C.ink; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(225, 248); c.quadraticCurveTo(340, 376, 455, 248); c.stroke();
  c.strokeStyle = C.accent; c.lineWidth = 8; c.beginPath(); c.moveTo(240, 245); c.quadraticCurveTo(340, 349, 440, 245); c.stroke();
  c.fillStyle = C.mustard;
  [[296, 213], [330, 197], [363, 215], [312, 237], [350, 236]].forEach(([x, y], i) => { c.save(); c.translate(x, y); c.rotate((i - 2) * .16); c.fillRect(-8, -13, 16, 26); c.restore(); });
  c.strokeStyle = C.line; c.lineWidth = 4; c.beginPath(); c.moveTo(195, 355); c.lineTo(485, 355); c.stroke();
}
function drawCare(c) {
  cardBase(c, '04', 'CARE');
  c.strokeStyle = C.ink; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(340, 344); c.lineTo(340, 234); c.stroke();
  c.fillStyle = '#8aa17a'; c.beginPath(); c.ellipse(305, 259, 41, 18, -.42, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(376, 230, 42, 18, .42, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#b6aa98'; K.rr(c, 408, 286, 88, 68, 12); c.fill();
  c.strokeStyle = C.accent; c.lineWidth = 12; c.beginPath(); c.moveTo(258, 300); c.quadraticCurveTo(340, 166, 422, 300); c.stroke();
  c.strokeStyle = C.line; c.lineWidth = 5; c.beginPath(); c.moveTo(232, 357); c.lineTo(448, 357); c.stroke();
}
function drawWelcome(c) {
  cardBase(c, '05', 'WELCOME');
  c.fillStyle = C.faint; K.rr(c, 266, 166, 146, 196, 10); c.fill();
  c.strokeStyle = C.ink; c.lineWidth = 10; c.strokeRect(278, 175, 120, 184);
  c.strokeStyle = C.accent; c.lineWidth = 11; c.beginPath(); c.moveTo(338, 183); c.lineTo(338, 351); c.stroke();
  c.fillStyle = C.mustard; c.beginPath(); c.arc(319, 267, 7, 0, Math.PI * 2); c.fill();
  c.strokeStyle = C.line; c.lineWidth = 7; c.beginPath(); c.moveTo(210, 360); c.lineTo(470, 360); c.stroke();
  c.strokeStyle = C.accent; c.lineWidth = 5; K.rr(c, 185, 271, 48, 34, 5); c.stroke(); c.beginPath(); c.moveTo(186, 276); c.lineTo(209, 294); c.lineTo(232, 276); c.stroke();
}
function drawFavor(c) {
  cardBase(c, '06', 'FAVOR');
  c.fillStyle = C.faint; c.beginPath(); c.moveTo(340, 349); c.quadraticCurveTo(272, 326, 232, 343); c.lineTo(232, 204); c.quadraticCurveTo(285, 190, 340, 218); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(340, 349); c.quadraticCurveTo(408, 326, 448, 343); c.lineTo(448, 204); c.quadraticCurveTo(395, 190, 340, 218); c.closePath(); c.fill();
  c.strokeStyle = C.ink; c.lineWidth = 7; c.beginPath(); c.moveTo(340, 219); c.lineTo(340, 350); c.stroke();
  c.strokeStyle = C.accent; c.lineWidth = 8; c.beginPath(); c.moveTo(488, 221); c.quadraticCurveTo(539, 201, 563, 164); c.stroke();
  c.fillStyle = C.mustard; c.beginPath(); c.arc(568, 157, 12, 0, Math.PI * 2); c.fill();
  c.strokeStyle = C.line; c.lineWidth = 5; c.beginPath(); c.moveTo(259, 298); c.lineTo(319, 298); c.moveTo(360, 298); c.lineTo(419, 298); c.stroke();
}
const DRAW = { shelter: drawShelter, guide: drawGuide, enough: drawEnough, care: drawCare, welcome: drawWelcome, favor: drawFavor };

function addMesh(parent, geometry, material, pos = V(0, 0, 0)) {
  const m = new THREE.Mesh(geometry, material); m.position.copy(pos); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function mkRBox(parent, w, h, d, colorOrMaterial, pos, rough = .52) {
  const material = colorOrMaterial?.isMaterial ? colorOrMaterial : mat(colorOrMaterial, rough);
  return addMesh(parent, rbox(w, h, d, Math.min(w, h, d) * .22), material, pos);
}
function cardCorners(name, u0, v0, u1, v1, y = TOP + .001) {
  return () => [at(name, u0, v0, y), at(name, u1, v0, y), at(name, u0, v1, y), at(name, u1, v1, y)];
}

// Pixel seed: an abstract amber light with leaves, not a person or animal.
const SEED_ROWS = [
  '....G......G....', '...GG......GG...', '......AA........', '.....AAAA.......',
  '....AAAAAA......', '...AAAAAAAA.....', '..AAAKAAKAAA....', '..AAAAAAAAAA....',
  '..AAAAAAAAAA....', '...AAAAAAAA.....', '....AAAAAA......', '.....AAAA.......',
  '......AA........', '.....A..A.......', '....GG....GG....', '...G........G...'
].map(r => r.padEnd(16, '.').slice(0, 16));
const SEED_PAL = { G: '#78966b', A: '#e2a63b', K: '#0d0d0d' };

export function build(ctx) {
  const { world, ev } = ctx, scene = world.scene;
  ctx.fx = { flash: 0 };
  ctx.read = [];
  const cards = {}, canvases = {}, lamps = {};

  // Six physical interface cards, arranged as a portrait S.
  for (const [name, d] of Object.entries(CARD)) {
    const [cv, c] = K.canvas(680, 440, 3.1);
    DRAW[name](c);
    const g = card(world, cv, d.w, d.h, .008);
    g.position.copy(d.c); g.rotation.y = d.yaw; scene.add(g);
    cards[name] = g; canvases[name] = cv;
    const lamp = addMesh(scene, new THREE.SphereGeometry(.012, 14, 10), new THREE.MeshStandardMaterial({ color: C.accent, emissive: C.accent, emissiveIntensity: .08, roughness: .35 }), at(name, 623, 70, TOP + .016));
    lamps[name] = lamp;
  }

  // A title tent lives by the first card; the close ends on a separate large paper title card.
  const TENT = { w: .46, h: .13 };
  const tentCanvas = (() => {
    const [cv, c] = K.canvas(640, 180, 3);
    c.fillStyle = C.card; K.rr(c, 0, 0, 640, 180, 18); c.fill(); K.grain(c, 640, 180, 19, 3600);
    c.fillStyle = C.accent; c.fillRect(0, 0, 12, 180);
    K.txt(c, 'A ROUTE OF CARE', 42, 91, { size: 50, wt: 700, font: K.SANS, col: C.ink, ls: 1.8 });
    return cv;
  })();
  const tent = new THREE.Group(); scene.add(tent);
  const plainTent = mat(C.card, .82), tentFace = new THREE.MeshStandardMaterial({ map: world.tex(tentCanvas), roughness: .78, side: THREE.DoubleSide });
  const front = addMesh(tent, new THREE.BoxGeometry(TENT.w, TENT.h, .004), plainTent, V(0, 0, 0));
  front.material = [plainTent, plainTent, plainTent, plainTent, tentFace, plainTent];
  front.position.set(0, TENT.h * .51, .020); front.rotation.x = -.14;
  const backFace = addMesh(tent, new THREE.BoxGeometry(TENT.w, TENT.h, .004), plainTent, V(0, TENT.h * .51, -.020)); backFace.rotation.x = .14;
  const tentFoot = mkRBox(tent, .46, .006, .06, '#f2ede2', V(0, .003, 0), .8);
  tent.position.set(-.39, 0, -1.205); tent.rotation.y = .04;

  const TITLE = { w: 1.02, h: .31, c: V(0, 0, 1.235) };
  const titleCanvas = (() => {
    const [cv, c] = K.canvas(1020, 310, 3);
    c.fillStyle = C.card; K.rr(c, 0, 0, 1020, 310, 26); c.fill(); K.grain(c, 1020, 310, 27, 6200);
    c.fillStyle = C.accent; c.fillRect(0, 0, 20, 310);
    K.txt(c, 'A ROUTE OF CARE', 510, 148, { size: 80, wt: 700, font: K.SANS, col: C.ink, align: 'center', ls: 2.2 });
    c.fillStyle = C.mustard; K.rr(c, 395, 208, 230, 9, 4); c.fill();
    return cv;
  })();
  const bigTitle = card(world, titleCanvas, TITLE.w, TITLE.h, .009); scene.add(bigTitle);
  bigTitle.position.copy(TITLE.c); bigTitle.visible = false;
  const titleCardCorners = () => {
    bigTitle.updateMatrixWorld(true);
    const x = TITLE.w * .43, z = TITLE.h * .17, y = .010;
    return [V(-x, y, -z), V(x, y, -z), V(-x, y, z), V(x, y, z)].map(p => p.applyMatrix4(bigTitle.matrixWorld));
  };
  const tentTextCorners = () => {
    front.updateMatrixWorld(true);
    const x = TENT.w * .45, yTop = TENT.h * .28, yBottom = -TENT.h * .30, z = .003;
    return [[-x, yBottom, z], [x, yBottom, z], [-x, yTop, z], [x, yTop, z]].map(([a, b, d]) => V(a, b, d).applyMatrix4(front.matrixWorld));
  };

  // Desk-edge objects: a small ruled measure and two brass paper clips, kept out of the reading field.
  {
    const ruler = mkRBox(scene, .055, .009, .31, '#d9bd8a', V(.88, .005, .02), .74); ruler.rotation.y = .08;
    const tickMat = mat('#8b744f', .75);
    for (let i = 0; i < 9; i++) {
      const tick = addMesh(scene, new THREE.BoxGeometry(.021, .002, .002), tickMat, V(.865 + (i % 2) * .009, .011, -.12 + i * .03));
      tick.rotation.y = .08;
    }
    const metal = new THREE.MeshStandardMaterial({ color: '#b3b7b5', metalness: .62, roughness: .32 });
    for (const [x, z, r] of [[-.84, .38, .00], [.83, -.36, .08]]) {
      const curve = new THREE.CatmullRomCurve3([
        V(x - .034, .005, z - .034), V(x + .034, .005, z - .034), V(x + .034, .005, z + .034),
        V(x - .026, .005, z + .034), V(x - .026, .005, z - .022), V(x + .021, .005, z - .022),
        V(x + .021, .005, z + .020), V(x - .018, .005, z + .020)
      ]);
      addMesh(scene, new THREE.TubeGeometry(curve, 50, .0026, 7, false), metal);
    }
  }

  // Route is printed as flat dots between the cards; one current pulse follows the seed.
  const routePoints = [
    at('shelter', 672, 220, .002), V(-.025, .002, -.84), at('guide', 8, 220, .002),
    V(.77, .002, -.61), V(.77, .002, -.43), V(0, .002, -.42), at('enough', 672, 220, .002),
    V(-.025, .002, 0), at('care', 8, 220, .002), V(.77, .002, .23), V(.77, .002, .42), V(0, .002, .42),
    at('welcome', 672, 220, .002), V(-.025, .002, .84), at('favor', 8, 220, .002), V(.39, .002, 1.08)
  ];
  const routeCurve = new THREE.CatmullRomCurve3(routePoints, false, 'centripetal', .35);
  const ROUTE_N = 180, routePts = [...Array(ROUTE_N)].map((_, i) => routeCurve.getPointAt((i + .5) / ROUTE_N));
  const baseGeo = new THREE.CylinderGeometry(.0042, .0042, .002, 8);
  const routeBase = new THREE.InstancedMesh(baseGeo, mat(C.dot, .72), ROUTE_N); routeBase.instanceMatrix.setUsage(THREE.StaticDrawUsage); scene.add(routeBase);
  const routeM4 = new THREE.Matrix4(), qi = new THREE.Quaternion();
  routePts.forEach((p, i) => { routeM4.compose(p, qi, V(1, 1, 1)); routeBase.setMatrixAt(i, routeM4); });
  routeBase.instanceMatrix.needsUpdate = true;
  const pulseN = 11, pulseGeo = rbox(.018, .006, .018, .003);
  const routePulse = new THREE.InstancedMesh(pulseGeo, new THREE.MeshStandardMaterial({ color: C.accent, emissive: C.accent, emissiveIntensity: .4, roughness: .4 }), pulseN);
  routePulse.castShadow = true; scene.add(routePulse);

  // Step pills: short camera-facing numbers, one station at a time.
  const pills = VO.map((v, i) => {
    const d = Object.values(CARD)[i], p = pill(world, String(i + 1).padStart(2, '0'), { bg: C.accent, fg: '#ffffff', h: .033, size: 26, font: K.MONO, wt: 600 });
    p.position.copy(at(Object.keys(CARD)[i], 590, 118, TOP + .075)); p.castShadow = false; p.renderOrder = 4; p.visible = false;
    return { mesh: p, verse: v, name: Object.keys(CARD)[i], d };
  });

  // First station: a tiny shelter roof lifts from its printed mark.
  const roofPoint = at('shelter', 340, 274, TOP + .012), roof = new THREE.Group(); scene.add(roof); roof.position.copy(roofPoint);
  const roofMat = mat('#267a78', .48);
  const roofL = addMesh(roof, rbox(.145, .018, .030, .004), roofMat, V(-.052, .050, 0)); roofL.rotation.z = -.57;
  const roofR = addMesh(roof, rbox(.145, .018, .030, .004), roofMat, V(.052, .050, 0)); roofR.rotation.z = .57;
  mkRBox(roof, .09, .012, .022, '#d6e2df', V(0, .012, 0), .004);

  // Second station: a compass needle sweeps from an uncertain heading to the bright route.
  const guideCenter = at('guide', 340, 260, TOP + .015), compass = new THREE.Group(); scene.add(compass); compass.position.copy(guideCenter);
  const compassRing = addMesh(compass, new THREE.TorusGeometry(.082, .004, 8, 48), mat(C.line, .58), V(0, .008, 0)); compassRing.rotation.x = -Math.PI / 2;
  const needle = mkRBox(compass, .145, .009, .018, C.accent, V(0, .015, 0), .22);
  const needleTip = addMesh(compass, new THREE.ConeGeometry(.016, .035, 3), mat(C.mustard, .42), V(.070, .017, 0)); needleTip.rotation.z = -Math.PI / 2;

  // Third station: a real, open bowl; small grain blocks hop in one at a time.
  const bowlCenter = at('enough', 340, 275, TOP + .008), bowl = new THREE.Group(); scene.add(bowl); bowl.position.copy(bowlCenter);
  const clay = mat('#b9795d', .55);
  const bowlWall = addMesh(bowl, new THREE.CylinderGeometry(.082, .060, .040, 32, 1, true), clay, V(0, .022, 0));
  const bowlRim = addMesh(bowl, new THREE.TorusGeometry(.081, .006, 8, 36), mat('#cc9174', .50), V(0, .044, 0)); bowlRim.rotation.x = Math.PI / 2;
  addMesh(bowl, new THREE.CircleGeometry(.060, 32), mat('#d5aa89', .72), V(0, .004, 0)).rotation.x = -Math.PI / 2;
  const grainMats = ['#e2a63b', '#d79a35', '#edbf63'].map(c => mat(c, .58));
  const grains = [...Array(8)].map((_, i) => {
    const cube = addMesh(scene, rbox(.018, .018, .018, .003), grainMats[i % grainMats.length], V(0, -1, 0));
    cube.rotation.set(.18 * i, .4 * i, -.15 * i); return cube;
  });
  const grainTargets = [...Array(8)].map((_, i) => V((i % 4 - 1.5) * .027, .062 + (i % 2) * .007, (Math.floor(i / 4) - .5) * .028));

  // Fourth station: a small sprout, stone and sliding shield. No human form is shown.
  const careCenter = at('care', 340, 278, TOP + .008), care = new THREE.Group(); scene.add(care); care.position.copy(careCenter);
  const stem = addMesh(care, new THREE.CylinderGeometry(.0045, .006, .092, 9), mat('#688c68', .58), V(-.035, .050, 0));
  const leafL = addMesh(care, new THREE.SphereGeometry(.030, 16, 10), mat('#7d9b72', .5), V(-.065, .084, .006)); leafL.scale.set(1.1, .32, .55); leafL.rotation.z = -.48;
  const leafR = addMesh(care, new THREE.SphereGeometry(.030, 16, 10), mat('#88a77b', .5), V(-.008, .105, -.004)); leafR.scale.set(1.0, .34, .52); leafR.rotation.z = .5;
  const stone = mkRBox(care, .087, .052, .083, '#9b9d96', V(.105, .026, 0), .84);
  const shield = mkRBox(care, .20, .014, .035, C.accent, V(0, .082, .02), .32); shield.rotation.z = -.05;
  const plantGlow = addMesh(care, new THREE.SphereGeometry(.012, 12, 8), new THREE.MeshStandardMaterial({ color: C.mustard, emissive: C.mustard, emissiveIntensity: .1, roughness: .3 }), V(-.035, .148, .006));

  // Fifth station: an unmarked envelope enters an open door; no person is depicted.
  const welcomeCenter = at('welcome', 340, 274, TOP + .008), welcome = new THREE.Group(); scene.add(welcome); welcome.position.copy(welcomeCenter);
  const doorFrame = mat('#aebcc0', .58), doorFill = mat('#d5e2e1', .65), door = new THREE.Group(); welcome.add(door);
  mkRBox(welcome, .014, .062, .18, doorFrame, V(-.108, .032, 0), .3);
  mkRBox(welcome, .014, .062, .18, doorFrame, V(.108, .032, 0), .3);
  mkRBox(welcome, .23, .062, .014, doorFrame, V(0, .032, -.084), .3);
  mkRBox(welcome, .23, .062, .014, doorFrame, V(0, .032, .084), .3);
  const hinge = new THREE.Group(); welcome.add(hinge); hinge.position.set(-.101, .036, 0);
  const doorLeaf = mkRBox(hinge, .19, .012, .13, doorFill, V(.095, 0, 0), .48);
  const knob = addMesh(hinge, new THREE.SphereGeometry(.009, 12, 8), mat(C.mustard, .35, { metalness: .12 }), V(.16, .009, .03));
  const envelope = mkRBox(welcome, .074, .008, .052, mat(C.card, .52), V(-.18, .019, .02), .003);
  const envelopeMark = addMesh(welcome, new THREE.ConeGeometry(.017, .013, 3), mat(C.accent, .55), V(-.18, .024, .02)); envelopeMark.rotation.z = Math.PI;

  // Sixth station: two pages open; a warm marker pulses and the route lights outward.
  const favorCenter = at('favor', 340, 274, TOP + .008), favor = new THREE.Group(); scene.add(favor); favor.position.copy(favorCenter);
  const pageMat = mat('#fcfbf5', .84), pageL = mkRBox(favor, .118, .006, .142, pageMat, V(-.058, .007, 0), .0025), pageR = mkRBox(favor, .118, .006, .142, pageMat, V(.058, .007, 0), .0025);
  const pageSpine = mkRBox(favor, .012, .008, .15, mat(C.accent, .62), V(0, .009, 0), .003);
  const favorMark = addMesh(favor, new THREE.SphereGeometry(.018, 16, 10), new THREE.MeshStandardMaterial({ color: C.mustard, emissive: C.mustard, emissiveIntensity: .14, roughness: .3 }), V(.025, .026, -.012));
  const reportDots = [...Array(5)].map((_, i) => addMesh(favor, new THREE.SphereGeometry(.008, 10, 8), new THREE.MeshStandardMaterial({ color: C.accent, emissive: C.accent, emissiveIntensity: .28, roughness: .4 }), V(.09 + i * .026, .018, -.02 - i * .019)));

  // Ambient desk props unique to this film; no cup, earbuds or sample-film props.
  {
    const clipMat = new THREE.MeshStandardMaterial({ color: '#b7b9b2', metalness: .55, roughness: .36 });
    const clipCurve = new THREE.CatmullRomCurve3([V(-.83, .005, -.22), V(-.74, .005, -.22), V(-.74, .005, -.08), V(-.82, .005, -.08), V(-.82, .005, -.18), V(-.77, .005, -.18), V(-.77, .005, -.11)]);
    addMesh(scene, new THREE.TubeGeometry(clipCurve, 48, .0025, 7, false), clipMat);
    const block = mkRBox(scene, .10, .018, .07, '#c5a878', V(.84, .009, .52), .72); block.rotation.y = -.2;
    // unmarked tabbed index card, partly out of the stage's reading area
    const tab = mkRBox(scene, .12, .003, .16, '#ece4d5', V(.84, .0015, -.73), .9); tab.rotation.y = .16;
  }

  // The seed is sticker-flat at the opening, then a small voxel toy with a steady blink and beat bounce.
  const seed = makeMonster(toArt(SEED_ROWS, SEED_PAL), .0088, 'seed', .88); scene.add(seed.root);
  const points = {
    shelter: at('shelter', 340, 275, TOP + .016),
    guide: at('guide', 340, 275, TOP + .016),
    enough: at('enough', 340, 275, TOP + .016),
    care: at('care', 280, 270, TOP + .016),
    welcome: at('welcome', 310, 276, TOP + .016),
    favor: at('favor', 330, 275, TOP + .016),
  };
  const HOPS = [
    { t0: 4.875, t1: 5.375, from: points.shelter, to: points.guide, h: .19 },
    { t0: 10.875, t1: 11.50, from: points.guide, to: points.enough, h: .21 },
    { t0: 16.875, t1: 17.375, from: points.enough, to: points.care, h: .18 },
    { t0: 20.875, t1: 21.375, from: points.care, to: points.welcome, h: .17 },
    { t0: 25.75, t1: 26.25, from: points.welcome, to: points.favor, h: .19 },
  ];

  // Step badges float just above the interface, facing the camera; the script never draws Arabic.
  for (const b of pills) {
    const pbox = () => {
      b.mesh.updateMatrixWorld(true);
      const hw = b.mesh.w / 2, hh = b.mesh.geometry.parameters.height / 2;
      return [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => V(x, y, 0).applyMatrix4(b.mesh.matrixWorld));
    };
    ctx.read.push([`step-${b.verse.verse}`, b.d.no, b.verse.t0 + .16, Math.min(b.verse.t1, b.verse.t0 + 2.45), pbox]);
  }
  for (const [name, d] of Object.entries(CARD)) {
    const v = VO[+d.no - 1];
    ctx.read.push([`label-${v.verse}`, d.label, v.t0 + .15, Math.min(v.t1, v.t0 + 2.70), cardCorners(name, 48, 17, 395, 55)]);
  }
  ctx.read.push(['opening-title', 'A ROUTE OF CARE', 0, 2.7, tentTextCorners]);
  ctx.read.push(['closing-title', 'A ROUTE OF CARE', 29.75, DUR, titleCardCorners]);

  // Camera subjects; the shot list tracks the moving seed through every hop.
  Object.assign(ctx.subj, {
    title: () => tent.position.clone().add(V(0, .072, 0)),
    shelter: () => points.shelter.clone().add(V(0, .035, 0)),
    guide: () => points.guide.clone().add(V(0, .035, 0)),
    enough: () => points.enough.clone().add(V(0, .035, 0)),
    care: () => points.care.clone().add(V(0, .040, 0)),
    welcome: () => points.welcome.clone().add(V(0, .035, 0)),
    favour: () => points.favor.clone().add(V(0, .035, 0)),
    seed: t => seed.root.position.clone().add(V(0, seed.height * .56, 0)),
    wide: () => V(0, 0, .02),
  });

  // Sparse visual event log: no sound is generated from these actions.
  ev.push(...[
    { t: .88, type: 'seed-pop' }, { t: 1.50, type: 'shelter-roof' }, { t: 5.00, type: 'card-hop', n: 2 },
    { t: 6.00, type: 'compass-turn' }, { t: 11.00, type: 'card-hop', n: 3 }, { t: 12.00, type: 'bowl-fill' },
    { t: 17.00, type: 'card-hop', n: 4 }, { t: 18.30, type: 'shield' }, { t: 21.00, type: 'card-hop', n: 5 },
    { t: 22.30, type: 'door-open' }, { t: 25.90, type: 'card-hop', n: 6 }, { t: 27.10, type: 'book-open' },
    { t: 29.50, type: 'title-land' }, { t: 30.25, type: 'curtain-call' },
  ]);

  // ── Per-frame motion, all deterministic at the requested film time ──
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  return t => {
    const popSeed = pop(t, .88, .42, .052);
    const move = hops(t, HOPS, points.shelter);
    const previousHop = [...HOPS].reverse().find(h => t >= h.t1);
    const nextStart = HOPS.find(h => t < h.t0)?.t0 ?? 31.2;
    const idleStart = previousHop ? previousHop.t1 + .02 : .70;
    const idle = beatBounce(t, idleStart, Math.max(idleStart + .02, nextStart - .04), .009, .12);
    const seedPos = move.pos.clone(); seedPos.y += popSeed.y + idle.y;
    const faceDir = move.dir ? Math.atan2(move.dir.x, move.dir.z) * .30 : .08;
    seed.set({ pos: seedPos, e: popSeed.e, hinge: popSeed.hinge, sq: popSeed.sq * idle.sq * squash(t, move.lands, move.takeoffs, move.air), yaw: faceDir, vis: true });
    seed.blink((t % 2.4) < .13 || HOPS.some(h => t > h.t1 - .04 && t < h.t1 + .14));

    // Current station lights, while the other cards remain quietly printed on the mat.
    for (const [i, name] of Object.keys(CARD).entries()) {
      const cue = VO[i], active = t >= cue.t0 && t < cue.t1;
      const lamp = lamps[name];
      lamp.material.emissiveIntensity = active ? .82 : (t > 31.6 ? .50 : .06);
      const scale = active ? 1.0 + .16 * Math.sin((t - cue.t0) * Math.PI * 4) : 1;
      lamp.scale.setScalar(scale);
    }

    // Dotted route: matte dots stay on the paper; a short teal pulse follows the seed's journey.
    const progress = clamp((t - .72) / 30.0);
    for (let i = 0; i < pulseN; i++) {
      const f = clamp(progress + (i - (pulseN - 1) / 2) * .008);
      const p = routeCurve.getPointAt(f); p.y += .012;
      const sc = t < .70 || t > 31.4 ? .0001 : (1 - Math.abs(i - (pulseN - 1) / 2) / pulseN * .42);
      m4.compose(p, q.identity(), V(sc, sc, sc)); routePulse.setMatrixAt(i, m4);
    }
    routePulse.instanceMatrix.needsUpdate = true;
    routePulse.material.emissiveIntensity = t > 29.8 ? .82 : .42;

    // Step pills are brief and camera-facing; labels stay printed on their cards.
    for (const [i, b] of pills.entries()) {
      const on = t >= b.verse.t0 && t < Math.min(b.verse.t1, b.verse.t0 + 2.55);
      const p = back(seg(t, b.verse.t0, b.verse.t0 + .20), 2.1);
      b.mesh.visible = on;
      b.mesh.scale.setScalar(on ? Math.max(.001, p) : .001);
      b.mesh.face(ctx.camera);
    }

    // The small pitched shelter rises once and holds over the empty roof mark.
    const roofIn = back(seg(t, 1.34, 1.76), 2.1);
    roof.scale.setScalar(Math.max(.001, roofIn));
    roof.position.y = roofPoint.y + .035 * (1 - roofIn);
    roof.rotation.z = .018 * Math.sin(t * 2.2) * (t > 1.8 && t < 4.2 ? 1 : 0);

    // Compass pointer turns toward the drawn route; the small outer ring breathes on the 8th-note grid.
    const heading = eo(seg(t, 6.04, 7.10));
    needle.rotation.y = -1.05 + heading * 1.05;
    compassRing.material.emissive = new THREE.Color(C.accent);
    compassRing.material.emissiveIntensity = .05 + .12 * (t >= 5.45 && t < 11.54 ? .5 + .5 * Math.sin(t * Math.PI * 4) : 0);

    // Grain fills the bowl in staggered, restrained hops.
    grains.forEach((g, i) => {
      const t0 = 12.12 + i * .20, t1 = t0 + .42, p = seg(t, t0, t1);
      if (t < t0) { g.visible = false; return; }
      g.visible = true;
      const from = V(-.14 + (i % 3) * .025, .035, -.05 + (i % 4) * .026);
      const to = bowl.position.clone().add(grainTargets[i]);
      const u = eo(p), pos = from.lerp(to, u); pos.y += .09 * arc(p);
      g.position.copy(pos);
      const land = t > t1 ? Math.max(0, 1 - (t - t1) * .35) : 1;
      g.scale.setScalar(Math.max(.6, land));
      g.rotation.y = i * .7 + t * (t < t1 ? 2 : .15);
    });
    bowlRim.material.emissive = new THREE.Color(C.mustard);
    bowlRim.material.emissiveIntensity = t >= 14.4 && t < 17.7 ? .12 : .025;

    // Protective canopy glides into place as the stone shifts away from the sprout.
    const shieldIn = back(seg(t, 18.35, 18.85), 2.2);
    shield.position.z = .06 - .04 * shieldIn;
    shield.position.y = .055 + .035 * shieldIn;
    shield.scale.x = Math.max(.001, shieldIn);
    stone.position.x = .105 + .105 * eo(seg(t, 18.5, 19.15));
    leafL.rotation.z = -.48 + .10 * Math.sin(t * 5.4) * (t >= 18 && t < 21.6 ? 1 : .25);
    leafR.rotation.z = .50 + .10 * Math.sin(t * 5.4 + .8) * (t >= 18 && t < 21.6 ? 1 : .25);
    plantGlow.material.emissiveIntensity = .10 + .35 * (t >= 19 && t < 21.68 ? .5 + .5 * Math.sin(t * Math.PI * 4) : 0);

    // Envelope travels to the threshold; the door opens outward and holds open.
    const doorOpen = eo(seg(t, 22.22, 22.78));
    hinge.rotation.y = -1.08 * doorOpen;
    const mailP = eo(seg(t, 22.35, 23.10));
    const mailStart = V(-.18, .019, .02), mailEnd = V(-.015, .019, .02);
    const mailPos = mailStart.lerp(mailEnd, mailP); mailPos.y += .028 * arc(seg(t, 22.35, 23.10));
    envelope.position.copy(mailPos); envelopeMark.position.copy(mailPos).add(V(0, .006, 0));
    envelope.rotation.y = .12 * Math.sin(t * 3) * (t > 23.1 && t < 26.6 ? 1 : 0);

    // The open page settles; its small warm mark sends a pulse along the route.
    const bookOpen = eo(seg(t, 27.05, 27.55));
    pageL.rotation.y = -.16 * bookOpen;
    pageR.rotation.y = .16 * bookOpen;
    favorMark.scale.setScalar(.75 + .22 * (1 + Math.sin(t * Math.PI * 4)) * (t >= 27 && t < 31.5 ? .5 : .12));
    favorMark.material.emissiveIntensity = .14 + .28 * (t >= 27 && t < 31.5 ? .5 + .5 * Math.sin(t * Math.PI * 4) : 0);
    reportDots.forEach((dot, i) => {
      const wave = (t - 27.7) * .22 - i * .17;
      const on = wave > 0 && wave < 1;
      dot.scale.setScalar(on ? .9 + .22 * Math.sin(wave * Math.PI) : .55);
      dot.material.emissiveIntensity = on ? .62 : .14;
    });

    // Curtain call: the six cards make one small, sequential hop; the title lands in the reserved front area.
    Object.values(CARD).forEach((d, i) => {
      const g = cards[Object.keys(CARD)[i]], t0 = 30.32 + i * .105, p = seg(t, t0, t0 + .36);
      g.position.y = .026 * arc(p);
    });
    const titleP = back(seg(t, 29.50, 29.94), 2.0), td = t - 29.94;
    bigTitle.visible = t >= 29.50;
    bigTitle.position.set(TITLE.c.x, .24 * (1 - titleP) + .008 + (td > 0 && td < .24 ? .012 * Math.sin(Math.PI * td / .24) : 0), TITLE.c.z);
    const bounce = td > 0 && td < .20 ? 1 - .18 * Math.sin(Math.PI * td / .20) : 1;
    bigTitle.scale.set(1 / Math.sqrt(bounce), bounce, 1 / Math.sqrt(bounce));
    const fold = 1 - ss(seg(t, 29.66, 30.02)); tent.scale.setScalar(Math.max(.001, fold)); tent.visible = fold > .001;
    ctx.fx.flash = Math.max(0, 1 - Math.abs(t - 29.94) / .12) * .018;
  };
}
