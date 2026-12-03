import {mkdirSync, copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const here = fileURLToPath(new URL('./', import.meta.url));
const pub = join(here, 'public');
const s = '011_al-baqarah_2-22_ali-jaber';
export const approvedAudio = join(root, 'outputs', `quran-${s}_en_1080x1920_v6.mp4`);
export const ffmpeg = process.env.FFMPEG || join(root, '.venv/bin/ffmpeg');
export function ff(...args) {
  const p = spawnSync(ffmpeg, ['-nostdin','-v','error','-y',...args.map(String)], {stdio:'inherit'});
  if (p.error) throw p.error;
  if (p.status !== 0) throw new Error(`ffmpeg exited ${p.status}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(pub,{recursive:true});
  const clip = join(root,'assets/quran/011_ad-duha_93-4-5_ad-dussary/pinterest/011_pin_1119214944936119730.mp4');
  ff('-ss','0.20','-i',clip,'-an','-vf',
     'trim=duration=14.76,setpts=2.3306*(PTS-STARTPTS),framerate=fps=30:scene=100,setsar=1,tpad=stop_mode=clone:stop_duration=0.2',
     '-frames:v',1032,'-c:v','libx264','-preset','fast','-crf',17,'-pix_fmt','yuv420p','-movflags','+faststart',join(pub,'valley.mp4'));
  const frames = join(pub,'frames');
  mkdirSync(frames,{recursive:true});
  ff('-i',join(pub,'valley.mp4'),'-an','-q:v',3,'-start_number',0,join(frames,'%04d.jpg'));
  ff('-i',join(frames,'0000.jpg'),'-frames:v',1,'-update',1,join(pub,'opening.png'));
  ff('-i',approvedAudio,'-map','0:a:0','-c:a','copy',join(pub,'ali-jaber.m4a'));
  for (const font of ['UthmanicHafs1Ver18.ttf','CormorantGaramond-wght.ttf']) {
    copyFileSync(join(root,'clip-desk/skills/quran-subtitles/fonts',font),join(pub,font));
  }
}
