// Read the actual canvas subtitle layout and timing from the film page.
import { openDemo, closeServer } from '../../../plug-ins/lemo-opuscar/core/render/page.mjs';
const dir = process.argv[2];
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, q: 'to=33.70', gl: false });
const data = await page.evaluate(async () => {
  await document.fonts.ready;
  const c = document.getElementById('c'), x = c.getContext('2d');
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = '44px CM';
  const subs = (window.SUBS || []).map(q => {
    const widths = q.lines.map(s => x.measureText(s).width);
    const w = Math.min(940, Math.ceil(Math.max(...widths) + 76));
    return { ...q, widths, chip: { x: q.right ? 1080 - 70 - w : 70, y: 1600, w, h: 140 } };
  });
  x.restore();
  return { duration: window.DUR, subs };
});
console.log(JSON.stringify(data));
await browser.close(); closeServer();
