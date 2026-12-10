// Slot 017's single-page Lemo/Chromium capture path.
// The pinned multi-worker helper opens a probe browser and then a render browser;
// on the 2-vCPU software-rendered sandbox that second browser's first screenshot
// times out. Reuse one READY page instead and keep H.264 on one CPU thread.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { openDemo, closeServer, requireDemo, glLost, GL_LOST_HELP } from '../../../plug-ins/lemo-opuscar/core/render/page.mjs';

const [demo, outArg] = process.argv.slice(2);
requireDemo(demo);
if (!outArg) throw new Error('usage: node render_video.mjs <film-directory> <output.mp4>');
const out = path.resolve(outArg);
const temp = `${out}.partial.mp4`;
const fps = 24, width = 1080, height = 1920;
const executable = process.env.SLOT017_FFMPEG || 'ffmpeg';
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.rmSync(temp, { force: true });

let browser, ff, closePromise, spawnError;
try {
  const opened = await openDemo(demo, { w: width, h: height });
  browser = opened.browser;
  const page = opened.page;
  const duration = await page.evaluate(() => window.DUR);
  const frameCount = Math.round(duration * fps);
  if (!(duration > 0) || Math.abs(duration * fps - frameCount) > 0.01) {
    throw new Error(`duration ${duration} is not a positive whole-frame length at ${fps} fps`);
  }

  ff = spawn(executable, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-an', '-c:v', 'libx264', '-threads', '1', '-preset', 'medium',
    '-crf', '14', '-pix_fmt', 'yuv420p', '-r', String(fps), temp,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  ff.on('error', error => { spawnError = error; });
  ff.stdin.on('error', error => { spawnError ??= error; });
  closePromise = new Promise(resolve => ff.once('close', (code, signal) => resolve({ code, signal })));

  const start = Date.now();
  for (let frame = 0; frame < frameCount; frame++) {
    await page.evaluate(t => window.render(t), frame / fps);
    const image = await page.screenshot({ type: 'jpeg', quality: 95, timeout: 120000 });
    if (!ff.stdin.write(image)) {
      const result = await Promise.race([
        once(ff.stdin, 'drain').then(() => null),
        closePromise.then(status => status),
      ]);
      if (result) throw new Error(`ffmpeg closed early: ${JSON.stringify(result)}`);
    }
    if (frame % 60 === 0 || frame === frameCount - 1) {
      console.log(`frame ${frame + 1}/${frameCount}  ${((Date.now() - start) / 1000).toFixed(0)}s`);
    }
    if (frame % 60 === 59 || frame === frameCount - 1) {
      const lost = await glLost(page);
      if (lost) throw new Error(`WebGL context ${lost} was lost: ${GL_LOST_HELP}`);
    }
  }
  ff.stdin.end();
  const status = await closePromise;
  if (spawnError) throw spawnError;
  if (status.code !== 0) throw new Error(`ffmpeg exited ${status.code ?? status.signal}`);
  fs.renameSync(temp, out);
  console.log(`done ${out} ${frameCount} frames ${(frameCount / fps).toFixed(3)}s`);
} catch (error) {
  if (ff && closePromise) {
    ff.stdin.destroy();
    if (ff.exitCode === null) ff.kill('SIGTERM');
    await Promise.race([closePromise, new Promise(resolve => setTimeout(resolve, 5000))]);
  }
  fs.rmSync(temp, { force: true });
  console.error(`render failed: ${String(error?.message || error).split('\n')[0]}`);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close().catch(() => {});
  closeServer();
}
