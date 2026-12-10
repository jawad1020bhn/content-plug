// Inspect the real DOM subtitle layer at every canonical verse cue.
import { openDemo, closeServer, requireDemo } from '../../../plug-ins/lemo-opuscar/core/render/page.mjs';

const dir = process.argv[2];
requireDemo(dir);
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, q: 'to=33.70&n=1' });
const data = await page.evaluate(async () => {
  await document.fonts.ready;
  const cues = [
    { verse: '93:6', t0: .80, t1: 5.32, text: 'Did He not find you an orphan and give [you] refuge?' },
    { verse: '93:7', t0: 5.45, t1: 11.54, text: 'And He found you lost and guided [you],' },
    { verse: '93:8', t0: 11.66, t1: 17.73, text: 'And He found you poor and made [you] self-sufficient.' },
    { verse: '93:9', t0: 17.87, t1: 21.68, text: 'So as for the orphan, do not oppress [him].' },
    { verse: '93:10', t0: 21.79, t1: 26.67, text: 'And as for the petitioner, do not repel [him].' },
    { verse: '93:11', t0: 26.82, t1: 31.49, text: 'But as for the favor of your Lord, report [it].' },
  ];
  const host = document.getElementById('sub'), line = host.querySelector('.en');
  const rows = [];
  for (const cue of cues) {
    const t = (cue.t0 + cue.t1) / 2;
    window.render(t);
    const r = host.getBoundingClientRect(), q = line.getBoundingClientRect(), s = getComputedStyle(host);
    rows.push({ verse: cue.verse, t, expected: cue.text, actual: line.textContent,
      display: s.display, opacity: Number(s.opacity), box: { x: r.x, y: r.y, w: r.width, h: r.height },
      line: { x: q.x, y: q.y, w: q.width, h: q.height, clientWidth: line.clientWidth, scrollWidth: line.scrollWidth,
        clientHeight: line.clientHeight, scrollHeight: line.scrollHeight, font: getComputedStyle(line).font } });
  }
  return { duration: window.DUR, viewport: { w: innerWidth, h: innerHeight }, cues: rows };
});
console.log(JSON.stringify(data));
await browser.close();
closeServer();
