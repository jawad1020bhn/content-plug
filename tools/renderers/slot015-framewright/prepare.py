#!/usr/bin/env python3
"""Stage licensed helpers privately; copy only this project's authored scene modules."""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT/'tools/renderers/quran_v2'))
import build_slot015 as slot
from build_slot015_v2 import VIDEO as retained_video

CUT = os.environ.get('SLOT015_CUT', 'v4')
if CUT not in {'v4', 'v10', 'v11'}:
    raise ValueError('Expected Slot 015 cut v4, v10 or v11')
DESIGN = HERE if CUT=='v4' else HERE/CUT
JOB = ROOT/'jobs'/f'slot015-{CUT}'
SRC = JOB/'src'
ASSETS = JOB/'assets'

def main():
    for folder in (SRC/'scenes',ASSETS/'frames',ASSETS/'fonts'):
        folder.mkdir(parents=True,exist_ok=True)
    (JOB/'package.json').write_text('{"private":true,"type":"module"}\n')
    helper = ROOT/'plug-ins/motionsmith-extract/engine/bundle/templates/render'
    if not helper.is_dir():
        raise SystemExit('Install your private MotionSmith bundle first; see plug-ins/README.md.')
    for name in ('render.js','main.js','gpu.js','index.html'):
        shutil.copyfile(helper/name, SRC/name)
    shutil.copy(DESIGN/'data.js',SRC/'data.js')
    for name in ('picture','captions','easing'):
        src = HERE if name=='easing' else DESIGN
        shutil.copy(src/f'{name}.js',SRC/'scenes'/f'{name}.js')
    for name in ('UthmanicHafs1Ver18.ttf','CormorantGaramond-wght.ttf','Amiri-Regular.ttf'):
        shutil.copy(slot.card.FONT_DIR/name,ASSETS/'fonts'/name)
    edit=json.loads((slot.ASSET/'edit.json').read_text()); slot.validate(edit)
    word=json.loads((slot.ASSET/'timing.json').read_text())
    if not (ASSETS/'frames/seek-0382.jpg').exists():
        # Native dimensions; each frame is indexed to avoid browser seek artifacts.
        subprocess.run([slot.card.FFMPEG,'-y','-v','error','-i',slot.ASSET/'pinterest/requested.mp4','-map','0:v:0',
                        '-q:v','2','-start_number','0',ASSETS/'frames/seek-%04d.jpg'],check=True)
    pcm=subprocess.check_output([slot.card.FFMPEG,'-v','error','-i',retained_video,'-map','0:a:0','-ac','1','-ar','9000','-t','25.5','-f','f32le','-'])
    import numpy as np
    wave=np.frombuffer(pcm,dtype='f4')
    wave=np.pad(wave[:229500],(0,max(0,229500-wave.size))).reshape(765,300)
    env=np.sqrt(np.mean(wave**2,axis=1))
    env=np.clip(np.convolve(env,np.ones(5)/5,mode='same')/(np.percentile(env,95) or 1),0,1).round(3)
    payload={'beats':edit['beats'],'wordStarts':[(w[1]-word['timestamp_from'])/1000+edit['lead_s'] for w in word['segments']],
             'envelope':env.tolist(),'duration':edit['duration_s']}
    (ASSETS/'edit.json').write_text(json.dumps(payload,ensure_ascii=False)+'\n')

if __name__=='__main__':
    main()
