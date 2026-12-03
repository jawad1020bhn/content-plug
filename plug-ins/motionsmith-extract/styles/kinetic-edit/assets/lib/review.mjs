// Self-review sheets: one labelled frame per named beat (or every N seconds), and a scrub strip for one move.
//   node review.mjs beats  video.mp4 timeline.json out.jpg        one tile per beat, labelled "name  t"
//   node review.mjs every  video.mp4 0.5 out.jpg                  one tile every 0.5 s
//   node review.mjs scrub  video.mp4 3.2 3.9 12 out.jpg           12 frames across a move, labelled +ms
//   node review.mjs stats  video.mp4 [step]                        still ratio, first move, cuts, motion bursts (JSON)
//     Same measure as the refs' motion.json: mean abs luma diff per frame at 180 px wide, still = diff < 1.0.
//     step = animation step in frames (2 for on-2s): also reports the ratio from the diff of frame i vs i-step divided by step, so the hold
//     frames inside a 2s step are not counted as still. Compare with review.md section 2.
// Look at the sheet after every render and check it against review.md before calling anything done.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const [mode, video, ...rest] = process.argv.slice(2);
const font = process.platform === 'win32' ? "C\\:/Windows/Fonts/arial.ttf" : '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
let times = [], labels = [], out;
if (mode === 'beats') {
  const tl = JSON.parse(fs.readFileSync(rest[0], 'utf8')); out = rest[1];
  const beats = tl.beats || tl;
  for (const [k, v] of Object.entries(beats)) if (typeof v === 'number') { times.push(v); labels.push(`${k} ${v.toFixed(2)}s`); }
} else if (mode === 'every') {
  const step = +rest[0]; out = rest[1];
  const d = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).stdout.toString();
  for (let t = 0; t < d; t += step) { times.push(t); labels.push(t.toFixed(2) + 's'); }
} else if (mode === 'scrub') {
  const [a, b, n] = rest.slice(0, 3).map(Number); out = rest[3];
  for (let i = 0; i < n; i++) { const t = a + (b - a) * i / (n - 1); times.push(t); labels.push(`+${Math.round((t - a) * 1000)}ms`); }
} else if (mode === 'stats') {
  const step = +(rest[0] || 1), w = 180, h = 320;
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', video, '-vf', `scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { maxBuffer: 1 << 30 }).stdout;
  const n = raw.length / (w * h), fps = 30, px = w * h;
  const diff = (a, b) => { let s = 0; for (let i = 0; i < px; i++) s += Math.abs(raw[a * px + i] - raw[b * px + i]); return s / px; };
  const e1 = [0], es = [0];
  for (let f = 1; f < n; f++) { e1.push(diff(f, f - 1)); es.push(f >= step ? diff(f, f - step) / step : e1[f]); }   // per-frame equivalent, so slow drifts compare with 1s footage
  const still = e => +(e.filter(x => x < 1).length / e.length).toFixed(3);
  const cuts = e1.map((x, f) => x > 25 ? +(f / fps).toFixed(3) : null).filter(x => x !== null);
  const bursts = []; let a = -1;   // runs of step-aware motion above the calm level, gaps <= 2 frames merged
  es.forEach((x, f) => { if (x >= 1 && a < 0) a = f; if ((x < 1 || f === n - 1) && a >= 0) { if (bursts.length && a - bursts.at(-1)[1] <= 2) bursts.at(-1)[1] = f; else bursts.push([a, f]); a = -1; } });
  const ms = bursts.map(([s, e]) => Math.round((e - s) / fps * 1000)).sort((x, y) => x - y);
  console.log(JSON.stringify({ frames: n, duration: +(n / fps).toFixed(2), still_ratio: still(e1), still_ratio_step: still(es), step,
    first_move_s: +((es.findIndex((x, f) => f > 0 && x >= 1)) / fps).toFixed(3), hard_cuts: cuts,
    still_runs_s: (() => { const r = []; let a = -1; es.forEach((x, f) => { if (x < 1 && a < 0) a = f; if ((x >= 1 || f === n - 1) && a >= 0) { if (f - a >= 6) r.push([+(a / fps).toFixed(2), +(f / fps).toFixed(2)]); a = -1; } }); return r; })(),
    bursts: bursts.length, burst_ms_median: ms.length ? ms[ms.length >> 1] : 0 }, null, 1));
  process.exit(0);
} else throw new Error('mode: beats | every | scrub | stats');

const tmp = fs.mkdtempSync('review-');
times.forEach((t, i) => spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', '-vf',
  `scale=360:-2,drawtext=fontfile='${font}':text='${labels[i].replace(/:/g, '\\:')}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6`,
  `${tmp}/${String(i).padStart(3, '0')}.png`]));
const cols = Math.min(6, times.length), rows = Math.ceil(times.length / cols);
spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', `${tmp}/%03d.png`, '-vf', `tile=${cols}x${rows}:padding=4:color=0x222222`, '-frames:v', '1', out], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log('sheet:', out, times.length, 'frames');
