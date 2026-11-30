import React from 'react';

// Deterministic celestial atlas. Everything is drawn in code — no footage, no images.
// A shared virtual camera moves through four movements; a living core reads the recitation
// envelope. Motion vocabulary follows the Tazm moves-200 reference (slow creep, parallax,
// match-cut rings, expanding circle reveal, continuous thread, final pullback + loop close).

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Piecewise keyframe track with smoothstep easing between keys.
export function track(frame: number, keys: { f: number; v: number }[]): number {
  if (frame <= keys[0].f) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (frame >= a.f && frame <= b.f) return lerp(a.v, b.v, smooth((frame - a.f) / (b.f - a.f)));
  }
  return keys[keys.length - 1].v;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Star = { x: number; y: number; r: number; a: number; ph: number; layer: number };
const STARS: Star[] = (() => {
  const rnd = mulberry32(20261130);
  const out: Star[] = [];
  for (let i = 0; i < 150; i++) {
    const layer = i < 95 ? 0 : 1;
    out.push({
      x: rnd() * 1000, y: rnd() * 1000,
      r: layer === 0 ? 0.7 + rnd() * 1.5 : 1.4 + rnd() * 2.2,
      a: 0.25 + rnd() * 0.6, ph: rnd() * Math.PI * 2, layer,
    });
  }
  return out;
})();

// A fixed constellation subset used for the "knowledge" network (chapter III).
const CONSTELLATION = [6, 18, 31, 44, 57, 70, 83, 96, 110, 124, 137, 149];

const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};

export type KursiArtProps = {
  frame: number; fps: number; t: number; duration: number;
  beat: number; chapter: number; voice: number;
  chapterStarts: number[]; // frames where chapters 0..3 begin
};

export const KursiArt: React.FC<KursiArtProps> = ({ frame, fps, t, duration, beat, chapter, voice, chapterStarts }) => {
  const u = frame / (duration * fps);
  // Shared camera: push in on the living core, drift to the horizon, widen for knowledge,
  // then pull back to reveal the whole instrument as one seal.
  const cs = chapterStarts;
  const scale = track(frame, [
    { f: 0, v: 1.22 }, { f: cs[1], v: 1.06 }, { f: cs[2], v: 0.99 }, { f: cs[3], v: 0.88 }, { f: duration * fps, v: 0.84 },
  ]);
  const ty = track(frame, [
    { f: 0, v: -14 }, { f: cs[1], v: 26 }, { f: cs[2], v: -8 }, { f: cs[3], v: 0 }, { f: duration * fps, v: 0 },
  ]);
  const rot = track(frame, [
    { f: 0, v: 0 }, { f: cs[1], v: 2.2 }, { f: cs[2], v: -2.6 }, { f: cs[3], v: 0 }, { f: duration * fps, v: 0 },
  ]);

  const reveal = smooth(frame / (fps * 1.1));            // opening materialize
  const night = smooth((frame - cs[1]) / (fps * 1.4));    // heavens+earth appear
  const knowledge = smooth((frame - cs[2]) / (fps * 1.6));
  const close = smooth((frame - (cs[3] + fps * 2.2)) / (fps * 2.4)); // final seal
  const ending = smooth((frame - (duration * fps - fps * 1.6)) / (fps * 1.4));

  const spin = t * 2.1;             // slow outer graduation
  const reteSpin = -t * 3.4;        // counter-rotating rete
  const breathe = 0.5 + 0.5 * Math.sin(t * 0.9);
  const coreR = 24 + voice * 12 + breathe * 2;
  const glowR = 150 + voice * 70 + close * 30;
  const glowA = 0.34 + voice * 0.42 + close * 0.12;

  // Light sweep at the opening and again at the close.
  const sweepA = Math.max(0, 1 - t / 1.25) * 0.5 + ending * 0.4;
  const sweepDeg = t * 150;

  const ticks = [];
  for (let i = 0; i < 72; i++) {
    const major = i % 6 === 0;
    const [x1, y1] = polar(500, 500, major ? 452 : 462, i * 5);
    const [x2, y2] = polar(500, 500, 472, i * 5);
    ticks.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
      stroke="#c9a24a" strokeWidth={major ? 2.4 : 1} opacity={major ? 0.85 : 0.45} />);
  }

  // Rete pointer stars on an eccentric ring.
  const rete = [];
  for (let i = 0; i < 8; i++) {
    const [x, y] = polar(500, 470, 300, i * 45 + 12);
    rete.push(<g key={i}>
      <circle cx={x} cy={y} r={4} fill="#e8c877" opacity={0.9} />
      <line x1={500} y1={470} x2={x} y2={y} stroke="#c9a24a" strokeWidth={0.8} opacity={0.35} />
    </g>);
  }

  // Constellation network: drawn progressively, deliberately never closed.
  const netProg = knowledge;
  const netLines = [];
  for (let i = 0; i < CONSTELLATION.length - 1; i++) {
    const a = STARS[CONSTELLATION[i]], b = STARS[CONSTELLATION[i + 1]];
    const seg = clamp01(netProg * (CONSTELLATION.length - 1) - i);
    if (seg <= 0) continue;
    const mx = lerp(a.x, b.x, seg), my = lerp(a.y, b.y, seg);
    netLines.push(<line key={i} x1={a.x} y1={a.y} x2={mx} y2={my}
      stroke="#d8b45e" strokeWidth={1.1} opacity={0.5 * seg} />);
  }

  const sealC = 2 * Math.PI * 470;

  return (
    <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{ display: 'block' }}>
      <defs>
        <radialGradient id="plate" cx="50%" cy="42%" r="75%">
          <stop offset="0%" stopColor="#1b2340" />
          <stop offset="55%" stopColor="#10162c" />
          <stop offset="100%" stopColor="#080b18" />
        </radialGradient>
        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9b0" stopOpacity={glowA} />
          <stop offset="45%" stopColor="#e8c877" stopOpacity={glowA * 0.45} />
          <stop offset="100%" stopColor="#e8c877" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6dd" />
          <stop offset="60%" stopColor="#f0cf82" />
          <stop offset="100%" stopColor="#c9a24a" />
        </radialGradient>
        <linearGradient id="earth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a3352" />
          <stop offset="100%" stopColor="#131a30" />
        </linearGradient>
        <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffe9b0" stopOpacity={0} />
          <stop offset="50%" stopColor="#ffe9b0" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ffe9b0" stopOpacity={0} />
        </linearGradient>
      </defs>

      <rect width={1000} height={1000} fill="url(#plate)" />

      {/* camera group */}
      <g transform={`translate(500 ${500 + ty}) scale(${scale}) rotate(${rot}) translate(-500 -500)`} opacity={reveal}>
        {/* star field, two parallax layers */}
        <g transform={`translate(${rot * 1.6} ${ty * 0.3})`}>
          {STARS.filter(s => s.layer === 0).map((s, i) => {
            const tw = 0.6 + 0.4 * Math.sin(t * 1.3 + s.ph);
            return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#dfe6ff" opacity={s.a * tw * (0.5 + 0.5 * night)} />;
          })}
        </g>
        <g transform={`translate(${rot * 3.2} ${ty * 0.6})`}>
          {STARS.filter(s => s.layer === 1).map((s, i) => {
            const tw = 0.6 + 0.4 * Math.sin(t * 1.7 + s.ph);
            return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#f3ecd8" opacity={s.a * tw * (0.45 + 0.55 * night)} />;
          })}
        </g>

        {/* engraved celestial grid, draws in during the knowledge movement */}
        <g opacity={0.28 * knowledge} stroke="#8fa3d9" fill="none" strokeWidth={0.8}>
          {[150, 240, 330].map(r => <circle key={r} cx={500} cy={500} r={r} />)}
          {[-40, -15, 15, 40].map(dx => <path key={dx} d={`M ${500 + dx * 4} 60 Q ${500 + dx * 7} 500 ${500 + dx * 4} 940`} />)}
        </g>

        {/* earth horizon band appears with the dominion movement */}
        <g opacity={night}>
          <path d="M 60 760 Q 500 640 940 760 L 940 940 L 60 940 Z" fill="url(#earth)" />
          <path d="M 60 760 Q 500 640 940 760" fill="none" stroke="#c9a24a" strokeWidth={1.6} opacity={0.7} />
        </g>

        {/* outer graduated ring */}
        <g transform={`rotate(${spin} 500 500)`}>
          <circle cx={500} cy={500} r={472} fill="none" stroke="#c9a24a" strokeWidth={2} opacity={0.8} />
          <circle cx={500} cy={500} r={440} fill="none" stroke="#c9a24a" strokeWidth={0.8} opacity={0.4} />
          {ticks}
        </g>

        {/* counter-rotating rete */}
        <g transform={`rotate(${reteSpin} 500 500)`} opacity={0.55 + 0.45 * night}>
          <circle cx={500} cy={470} r={300} fill="none" stroke="#d8b45e" strokeWidth={1} opacity={0.5} />
          {rete}
        </g>

        {/* expanding spheres of the Kursi movement */}
        <g opacity={close}>
          {[360, 400, 436].map((r, i) => <circle key={r} cx={500} cy={500} r={r + close * 14 * (i + 1)}
            fill="none" stroke="#e8c877" strokeWidth={1.2} opacity={0.5 - i * 0.12} />)}
        </g>

        {/* knowledge network */}
        <g>{netLines}</g>

        {/* living core */}
        <circle cx={500} cy={500} r={glowR} fill="url(#coreGlow)" />
        <g opacity={0.5 + 0.5 * voice}>
          {Array.from({ length: 12 }, (_, i) => {
            const len = 60 + 40 * smooth((frame - cs[0]) / (fps * 1.6)) + voice * 26;
            const [x1, y1] = polar(500, 500, coreR + 8, i * 30);
            const [x2, y2] = polar(500, 500, coreR + 8 + len, i * 30);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f0cf82" strokeWidth={1.4} opacity={0.5} />;
          })}
        </g>
        <circle cx={500} cy={500} r={coreR} fill="url(#core)" />
        <circle cx={500} cy={500} r={coreR + 5} fill="none" stroke="#fff6dd" strokeWidth={1} opacity={0.6} />

        {/* final seal ring closes around the whole instrument */}
        <circle cx={500} cy={500} r={470} fill="none" stroke="#ffe9b0" strokeWidth={3}
          strokeDasharray={sealC} strokeDashoffset={sealC * (1 - close)} opacity={0.9}
          transform="rotate(-90 500 500)" />
      </g>

      {/* light sweep (opening + close) */}
      {sweepA > 0.01 && (
        <g transform={`rotate(${sweepDeg} 500 500)`} opacity={sweepA}>
          <path d="M 500 500 L 460 30 L 540 30 Z" fill="url(#sweep)" />
        </g>
      )}

      {/* vignette */}
      <rect width={1000} height={1000} fill="none" />
    </svg>
  );
};
