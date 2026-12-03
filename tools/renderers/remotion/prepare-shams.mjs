import {copyFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const project=new URL('./',import.meta.url);
const root=new URL('../../../',project);
const publicDir=new URL('public/',project);
mkdirSync(publicDir,{recursive:true});
for(const font of ['Amiri-Regular.ttf','CormorantGaramond-wght.ttf']){
  copyFileSync(new URL(`clip-desk/skills/quran-subtitles/fonts/${font}`,root),new URL(font,publicDir));
}
const run=spawnSync(process.env.PYTHON || fileURLToPath(new URL('.venv/bin/python',root)),[fileURLToPath(new URL('master_shams.py',project))],{stdio:'inherit'});
if(run.error) throw run.error;
if(run.status!==0) process.exit(run.status??1);
