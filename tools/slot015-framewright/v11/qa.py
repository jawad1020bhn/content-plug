#!/usr/bin/env python3
"""Check v11 master and use isolated caption renders to test size and readability."""
import hashlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from qa import ROOT, NAME, aac, ff, packets, probe

VIDEO = ROOT/'outputs'/f'{NAME}_v11.mp4'
PREVIOUS = ROOT/'outputs'/f'{NAME}_v10.mp4'
CHECK = ROOT/'jobs/slot015-v11/check'
FRAMES = [0, 12, 62, 200, 310, 490, 670, 764]
ARABIC = slice(1100, 1251)
ENGLISH = slice(1251, 1538)


def main():
    audio=aac(VIDEO)
    assert audio==aac(PREVIOUS) and packets(VIDEO)==packets(PREVIOUS)
    v,a=probe(VIDEO,'-show_streams')['streams']
    assert (v['codec_name'],v['width'],v['height'],v['avg_frame_rate'],int(v['nb_frames']))==('h264',1080,1920,'30/1',765)
    assert a['codec_name']=='aac' and float(v['duration'])==float(a['duration'])==25.5
    sel='+'.join(f'eq(n\\,{n})' for n in FRAMES)
    raw=ff('-i',VIDEO,'-map','0:v:0','-vf',f'select={sel},format=gray','-fps_mode','vfr','-f','rawvideo','-')
    frames=np.frombuffer(raw,dtype='u1').reshape(-1,1920,1080)
    assert len(frames)==len(FRAMES)
    loop=np.abs(frames[0].astype('i2')-frames[-1].astype('i2')).mean(); assert loop<1.25, loop
    margins=[]; gaps=[]; density=[]; contrast=[]
    for n,frame in zip(FRAMES,frames,strict=True):
        path=CHECK/'captions'/str(n)/'00000.png'
        fg=cv2.imread(str(path),cv2.IMREAD_UNCHANGED)
        bg=cv2.imread(str(CHECK/'picture'/str(n)/'00000.jpg'),cv2.IMREAD_GRAYSCALE)
        assert fg is not None and fg.shape==(1920,1080,4) and bg is not None, path
        alpha=fg[...,3]
        if n in (0,764):
            assert not np.any(alpha), n  # uninterrupted footage at the loop seam
            continue
        ar=np.argwhere(alpha[ARABIC]>=158); en=np.argwhere(alpha[ENGLISH]>=158)
        assert min(len(ar),len(en))>500,(n,len(ar),len(en))
        ratio=len(en)/len(ar)
        density.append(ratio)
        x=np.r_[ar[:,1],en[:,1]]
        margins.append(min(int(x.min()),1079-int(x.max())))
        gaps.append(ENGLISH.start+int(en[:,0].min())-ARABIC.start-int(ar[:,0].max())-1)
        mask=alpha[ARABIC.start:ENGLISH.stop]>=209
        delta=np.abs(frame[ARABIC.start:ENGLISH.stop].astype('i2')-bg[ARABIC.start:ENGLISH.stop].astype('i2'))[mask]
        contrast.append(float(np.percentile(delta,10)))
    assert min(margins)>=120 and min(gaps)>=16 and min(density)>=2.7 and min(contrast)>=95,(margins,gaps,density,contrast)
    ff('-xerror','-i',VIDEO,'-map','0:v:0','-map','0:a:0','-f','null','-')
    with VIDEO.open('rb') as source: sha=hashlib.file_digest(source,'sha256').hexdigest()
    print(json.dumps(dict(canvas='1080x1920',fps=30,frames=765,duration_s=25.5,bytes=VIDEO.stat().st_size,sha256=sha,
       complete_decode=True,identical_v10_aac_payload_and_timestamps=True,aac_sha256=audio,
       verified_independent_framewright_layers=True,bilingual_captions_visible_by_s=.4,
       min_caption_side_clearance_px=min(margins),min_caption_gap_px=min(gaps),min_english_to_arabic_ink_area_ratio=round(min(density),2),
       min_caption_luma_difference_p10=round(min(contrast),1),loop_luma_mae=round(float(loop),4),qa_frames=FRAMES),indent=2))


if __name__=='__main__':
    main()
