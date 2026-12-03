import {mkdirSync,copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {ff,approvedAudio} from './prepare-media.mjs';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const pub=fileURLToPath(new URL('./public/atlas/',import.meta.url));
mkdirSync(pub,{recursive:true});
ff('-i',approvedAudio,'-map','0:a:0','-c:a','copy',join(pub,'ali-jaber.m4a'));
for(const font of ['UthmanicHafs1Ver18.ttf','CormorantGaramond-wght.ttf'])
  copyFileSync(join(root,'clip-desk/skills/quran-subtitles/fonts',font),join(pub,font));
