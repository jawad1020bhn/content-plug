#!/usr/bin/env python3
"""Check delivery geometry, timing, exact AAC identity, caption bounds and visual loop."""
import hashlib
import json
import subprocess
from pathlib import Path

import numpy as np

ROOT=Path(__file__).resolve().parents[2]
NAME='quran-015_al-baqarah_2-257_shuraim_en_1080x1920'
V3=ROOT/'outputs'/f'{NAME}_v3.mp4'
V4=ROOT/'outputs'/f'{NAME}_v4.mp4'
FF=ROOT/'.venv/bin/ffmpeg'
PROBE=ROOT/'.venv/bin/ffprobe'


def ff(*args):
    return subprocess.check_output([FF,'-v','error',*map(str,args)])


def probe(path,*args):
    return json.loads(subprocess.check_output([PROBE,'-v','error',*args,'-of','json',path]))


def aac(path):
    return ff('-i',path,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-').decode().strip().split('=')[1]


def packets(path):
    return [(p.get('pts'),p.get('duration'),p.get('side_data_list')) for p in probe(path,'-select_streams','a:0','-show_packets')['packets']]


def main():
    audio_hash=aac(V4)
    assert audio_hash==aac(V3)
    assert packets(V4)==packets(V3)
    v,a=probe(V4,'-show_streams')['streams']
    assert (v['codec_name'],v['width'],v['height'],v['avg_frame_rate'],int(v['nb_frames']))==('h264',1080,1920,'30/1',765)
    assert a['codec_name']=='aac' and float(v['duration'])==float(a['duration'])==25.5
    indices=[0,12,62,191,313,483,672,764]
    sel='+'.join(f'eq(n\\,{x})' for x in indices)
    pixels=ff('-i',V4,'-an','-vf',f'select={sel},format=gray','-fps_mode','vfr','-f','rawvideo','-')
    frames=np.frombuffer(pixels,dtype='u1').reshape(-1,1920,1080)
    assert len(frames)==len(indices)
    loop=float(np.abs(frames[0].astype('i2')-frames[-1].astype('i2')).mean()); assert loop<1,loop
    assert (frames[0,206:306]>145).sum()>2000 and (frames[1,1342:1488]>145).sum()>1000
    padding=[]; gaps=[]
    for frame in frames[2:-1]:
        ar=np.argwhere(frame[1174:1342]>145); en=np.argwhere(frame[1342:1488]>145)
        assert min(len(ar),len(en))>900
        xs=np.r_[ar[:,1],en[:,1]]
        padding.append(min(int(xs.min()),1079-int(xs.max())))
        gaps.append(1342+int(en[:,0].min())-1174-int(ar[:,0].max())-1)
    assert min(padding)>=130 and min(gaps)>=17,(padding,gaps)
    ff('-xerror','-i',V4,'-map','0:v:0','-map','0:a:0','-f','null','-')
    with V4.open('rb') as stream:
        sha=hashlib.file_digest(stream,'sha256').hexdigest()
    v3_qa=json.loads((ROOT/'metadata/015_al-baqarah_2-257_shuraim/qa_v3.json').read_text())
    qa=dict(complete_decode=True,frames=765,duration_s=25.5,canvas='1080x1920',fps=30,bytes=V4.stat().st_size,sha256=sha,
            identical_v3_aac_payload_and_timestamps=True,aac_sha256=audio_hash,audio=v3_qa['audio'],opening_title_frame=0,
            captions_visible_by_s=.4,min_caption_side_clearance_px=min(padding),min_caption_gap_px=min(gaps),loop_luma_mae=round(loop,4),qa_frames=indices)
    print(json.dumps(qa,indent=2))


if __name__=='__main__':
    main()
