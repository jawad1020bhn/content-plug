#!/usr/bin/env python3
"""Stage licensed helpers privately; copy only this project's authored scene modules."""
import json
import shutil
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT/'tools/quran_v2'))
import build_slot015 as slot

JOB = ROOT/'jobs/slot015-v4'
SRC = JOB/'src'
ASSETS = JOB/'assets'

def main():
    for folder in (SRC/'scenes',ASSETS/'frames',ASSETS/'fonts'):
        folder.mkdir(parents=True,exist_ok=True)
    (JOB/'package.json').write_text('{"private":true,"type":"module"}\n')
    with ZipFile(ROOT/'motionsmith-extract.zip') as z:
        for name in ('render.js','main.js','gpu.js','index.html'):
            (SRC/name).write_bytes(z.read('motionsmith-extract/engine/bundle/templates/render/'+name))
    shutil.copy(HERE/'data.js',SRC/'data.js')
    for name in ('picture','captions','easing'):
        shutil.copy(HERE/f'{name}.js',SRC/'scenes'/f'{name}.js')
    for name in ('UthmanicHafs1Ver18.ttf','CormorantGaramond-wght.ttf','Amiri-Regular.ttf'):
        shutil.copy(slot.card.FONT_DIR/name,ASSETS/'fonts'/name)
    edit=json.loads((slot.ASSET/'edit.json').read_text()); slot.validate(edit)
    word=json.loads((slot.ASSET/'timing.json').read_text())
    if not (ASSETS/'frames/seek-0382.jpg').exists():
        # Native dimensions; each frame is indexed to avoid browser seek artifacts.
        subprocess.run([slot.card.FFMPEG,'-y','-v','error','-i',slot.ASSET/'pinterest/requested.mp4','-map','0:v:0',
                        '-q:v','2','-start_number','0',ASSETS/'frames/seek-%04d.jpg'],check=True)
    pcm=subprocess.check_output([slot.card.FFMPEG,'-v','error','-i',slot.VIDEO,'-map','0:a:0','-ac','1','-ar','9000','-t','25.5','-f','f32le','-'])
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
