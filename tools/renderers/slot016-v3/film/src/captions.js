// Crisp single-line English translation cue over the unchanged Arabic recitation.
import { seg, eo } from '/core/lib.js';

export function makeSubs(VO) {
  const host = document.getElementById('sub');
  const en = host.querySelector('.en');
  let cur = -1;
  const clean = new URLSearchParams(location.search).has('nosub');
  function indexAt(t) { return VO.findIndex(q => t >= q.t0 && t < q.t1); }
  function render(t) {
    if (clean) { host.style.display = 'none'; return; }
    const i = indexAt(t);
    if (i !== cur) { cur = i; en.textContent = i >= 0 ? VO[i].en : ''; }
    if (i < 0) { host.style.display = 'none'; return; }
    host.style.display = 'block';
    const q = VO[i], fadeIn = eo(seg(t, q.t0, q.t0 + .08)), fadeOut = 1 - seg(t, q.t1 - .08, q.t1);
    host.style.opacity = String(Math.max(0, Math.min(1, fadeIn, fadeOut)));
  }
  // The Quran subtitle timing is checked from its SRT in the film QA, not as in-world TEXTS.
  function texts() { return []; }
  return { render, texts };
}
