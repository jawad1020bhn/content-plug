import {fileURLToPath} from 'node:url';
import {mkdirSync, existsSync, readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {brotliDecompressSync} from 'node:zlib';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import chromium from '@sparticuz/chromium';
import {ff, v4} from './prepare-media.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const here = fileURLToPath(new URL('./', import.meta.url));
const shams=process.argv.includes('--shams');
const kursi=process.argv.includes('--kursi');
const slug = kursi ? '013_al-baqarah_2-255_ali-jaber' : shams ? '012_ash-shams_91-1-15_ali-jaber' : '011_al-baqarah_2-22_ali-jaber';
const atlas=process.argv.includes('--atlas');
const version=kursi?'v1':shams?'v1':atlas?'v6':'v5';
const job = join(root, 'jobs', `${slug}_${version}`);
const meta = join(root, 'metadata', slug);
mkdirSync(job, {recursive:true});
mkdirSync(meta, {recursive:true});
const stillOnly = process.argv.includes('--still');
let browserExecutable = null;
// The default Remotion browser is preferred. Arena cannot reach its distribution host.
if (process.env.REMOTION_OFFLINE_CHROMIUM === '1') {
  if (process.platform !== 'linux' || process.arch !== 'x64') throw new Error('Offline browser mode requires Linux x64');
  const deps = join(tmpdir(),'slot011-chrome-deps');
  if (!existsSync(join(deps,'lib/libnspr4.so'))) {
    mkdirSync(deps,{recursive:true});
    const archive = join(here,'node_modules/@sparticuz/chromium/bin/al2023.tar.br');
    const tar = spawnSync('tar',['-xf','-','-C',deps],{input:brotliDecompressSync(readFileSync(archive))});
    if (tar.status !== 0) throw new Error('Failed to extract Chromium compatibility libraries');
  }
  process.env.LD_LIBRARY_PATH = [join(deps,'lib'), process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  browserExecutable = await chromium.executablePath();
}
const serveUrl = await bundle({entryPoint:join(here,'src/index.tsx'),publicDir:join(here,'public')});
const composition = await selectComposition({serveUrl,id:kursi?'Slot013Kursi':shams?'Slot012Shams':atlas?'Slot011V6':'Slot011V5',browserExecutable});
const reviewFrames = kursi ? [20,180,380,560,760,940,1140,1260,1400,1500] : shams ? [60,210,360,580,650,763,1030,1185,1380,1399,1500,1660,1980,2290] : atlas ? [0,170,445,650,875,1031] : [0,132,450,620,870,1031];
for (const frame of stillOnly ? reviewFrames : [kursi ? 1260 : shams ? 210 : atlas ? 650 : 132]) {
  const stillName = join(stillOnly ? job : meta, stillOnly ? `preview-${frame}.png` : `poster_${version}.png`);
  await renderStill({composition,serveUrl,browserExecutable,frame,output:stillName,imageFormat:'png',logLevel:'warn'});
  console.log(`Still: ${stillName}`);
}
if (!stillOnly) {
  const visual = join(job,'visual-remotion.mp4');
  let print = -1;
  await renderMedia({composition,serveUrl,browserExecutable,outputLocation:visual,codec:'h264',
    crf:18,pixelFormat:'yuv420p',muted:true,concurrency:2,logLevel:'warn',
    onProgress:({progress})=>{const step=Math.floor(progress*10); if(step!==print){print=step;console.log(`${step*10}%`);}}});
  const output = join(root,'outputs',`quran-${slug}_en_1080x1920_${version}.mp4`);
  // The mastering chain owns the audio; do not re-encode it during picture mux.
  const soundtrack=kursi?join(here,'public','kursi-master.m4a'):shams?join(here,'public','shams-master.m4a'):v4;
  ff('-i',visual,'-i',soundtrack,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',output);
  console.log(output);
}
