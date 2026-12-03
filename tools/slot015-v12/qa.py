#!/usr/bin/env python3
"""Check the final composite, exact audio parity, the three rendered plates and loop."""
import hashlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'slot015-framewright'))
from qa import ROOT, NAME, aac, ff, packets, probe

JOB=ROOT/'jobs/slot015-v12'
VIDEO=ROOT/'outputs'/f'{NAME}_v12.mp4'
PREVIOUS=ROOT/'outputs'/f'{NAME}_v11.mp4'
META=ROOT/'metadata/015_al-baqarah_2-257_shuraim'


def main():
    assert aac(VIDEO)==aac(PREVIOUS) and packets(VIDEO)==packets(PREVIOUS)
    v,a=probe(VIDEO,'-show_streams')['streams']
    assert (v['codec_name'],v['width'],v['height'],v['avg_frame_rate'],int(v['nb_frames']))==('h264',1080,1920,'30/1',765)
    assert a['codec_name']=='aac' and float(v['duration'])==float(a['duration'])==25.5
    coverage={}
    for name,i in [('intro',0),('light',25),('shadow',34)]:
        image=cv2.imread(str(JOB/'passes'/name/f'{i:05d}.png'),cv2.IMREAD_UNCHANGED)
        assert image is not None and image.shape==(1920,1080,4)
        coverage[name]=round(float((image[...,3]>84).mean()),3)
        assert coverage[name]>.2,(name,coverage[name])
    frames=[0,18,110,175,188,317,420,537,674,764]
    sel='+'.join(f'eq(n\\,{n})' for n in frames)
    raw=ff('-i',VIDEO,'-map','0:v:0','-vf',f'select={sel},format=gray','-fps_mode','vfr','-f','rawvideo','-')
    luma=np.frombuffer(raw,dtype='u1').reshape(-1,1920,1080)
    assert len(luma)==len(frames)
    loop=np.abs(luma[0].astype('i2')-luma[-1].astype('i2')).mean()
    assert loop<3,loop
    ratios=[]; margins=[]; gaps=[]
    for frame in luma[1:-1]:
        ar=np.argwhere(frame[1140:1238]>193); en=np.argwhere(frame[1238:1520]>200)
        assert min(len(ar),len(en))>500,(len(ar),len(en))
        ratios.append(len(en)/len(ar))
        xs=np.r_[ar[:,1],en[:,1]];margins.append(min(int(xs.min()),1079-int(xs.max())))
        gaps.append(1238+int(en[:,0].min())-1140-int(ar[:,0].max())-1)
    assert min(ratios)>2 and min(margins)>=105 and min(gaps)>=8,(ratios,margins,gaps)
    ff('-xerror','-i',VIDEO,'-map','0:v:0','-map','0:a:0','-f','null','-')
    with VIDEO.open('rb') as f:
        h=hashlib.file_digest(f,'sha256').hexdigest()
    qa=dict(canvas='1080x1920',fps=30,frames=765,duration_s=25.5,bytes=VIDEO.stat().st_size,sha256=h,
       complete_decode=True,identical_v11_aac_payload_and_timestamps=True,aac_sha256=aac(VIDEO),
       framewright_opaque_graphics_fraction=coverage,min_sampled_english_to_arabic_bright_ink_ratio=round(min(ratios),2),
       min_sampled_caption_side_clearance_px=min(margins),min_sampled_caption_gap_px=min(gaps),loop_luma_mae=round(float(loop),4),qa_frames=frames)
    (META/'qa_v12.json').write_text(json.dumps(qa,indent=2)+'\n')
    print(json.dumps(qa,indent=2))


if __name__=='__main__':
    main()
