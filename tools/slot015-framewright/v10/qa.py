#!/usr/bin/env python3
"""QA the v10 composite against Framewright's isolated picture and transparent text."""
import hashlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from qa import ROOT, NAME, V4, aac, ff, packets, probe

VIDEO = ROOT/'outputs'/f'{NAME}_v10.mp4'
CHECK = ROOT/'jobs/slot015-v10/check'
FRAMES = [0, 12, 62, 200, 310, 490, 670, 764]


def main():
    audio=aac(VIDEO)
    assert audio==aac(V4) and packets(VIDEO)==packets(V4)
    v,a=probe(VIDEO,'-show_streams')['streams']
    assert (v['codec_name'],v['width'],v['height'],v['avg_frame_rate'],int(v['nb_frames']))==('h264',1080,1920,'30/1',765)
    assert a['codec_name']=='aac' and float(v['duration'])==float(a['duration'])==25.5
    sel='+'.join(f'eq(n\\,{n})' for n in FRAMES)
    data=ff('-i',VIDEO,'-map','0:v:0','-vf',f'select={sel},format=gray','-fps_mode','vfr','-f','rawvideo','-')
    composite=np.frombuffer(data,dtype='u1').reshape(-1,1920,1080)
    assert len(composite)==len(FRAMES)
    lp=np.abs(composite[0].astype('i2')-composite[-1].astype('i2')).mean(); assert lp<1,lp
    x_margins=[]; gaps=[]; contrast=[]
    for n,image in zip(FRAMES,composite,strict=True):
        fg=cv2.imread(str(CHECK/'captions'/str(n)/'00000.png'),cv2.IMREAD_UNCHANGED)
        bg=cv2.imread(str(CHECK/'picture'/str(n)/'00000.jpg'),cv2.IMREAD_GRAYSCALE)
        assert fg is not None and fg.shape==(1920,1080,4) and bg is not None
        alpha=fg[...,3]
        if n==0:
            assert (alpha[308:504]>=200).sum()>6000
        if n in (0,764):
            continue
        ar=np.argwhere(alpha[1200:1373]>=180); en=np.argwhere(alpha[1373:1515]>=180)
        assert min(len(ar),len(en))>1200
        x=np.r_[ar[:,1],en[:,1]]
        x_margins.append(min(int(x.min()),1079-int(x.max())))
        gaps.append(1373+int(en[:,0].min())-1200-int(ar[:,0].max())-1)
        core=alpha[1200:1515]>=238
        delta=np.abs(image[1200:1515].astype('i2')-bg[1200:1515].astype('i2'))[core]
        contrast.append(float(np.percentile(delta,10)))
    assert min(x_margins)>=132 and min(gaps)>=16 and min(contrast)>=90,(x_margins,gaps,contrast)
    ff('-xerror','-i',VIDEO,'-map','0:v:0','-map','0:a:0','-f','null','-')
    with VIDEO.open('rb') as h: sha=hashlib.file_digest(h,'sha256').hexdigest()
    print(json.dumps(dict(canvas='1080x1920',fps=30,frames=765,duration_s=25.5,bytes=VIDEO.stat().st_size,sha256=sha,
      complete_decode=True,bit_exact_v4_aac=aac(V4)==audio,identical_aac_packet_timestamps=True,aac_sha256=audio,
      first_frame_has_title=True,bilingual_captions_visible_by_s=.4,verified_independent_framewright_layers=True,
      min_caption_side_clearance_px=min(x_margins),min_caption_gap_px=min(gaps),caption_contrast_p10_min_luma=round(min(contrast),1),
      loop_luma_mae=round(float(lp),4),qa_frames=FRAMES),indent=2))


if __name__=='__main__':
    main()
