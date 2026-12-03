#!/usr/bin/env python3
"""Render Slot 014: Ali Jaber, Al-Baqarah 2:261, with a K-board nature clip."""
from __future__ import annotations

import argparse
from functools import partial
import json
import math
import re
import subprocess

import numpy as np

import build_video_template as card
import build_slot011_v2 as v2
from build_slot011 import ffmpeg, progress
from build_slot013 import prepare_audio

SLUG = '014_al-baqarah_2-261_ali-jaber'
ASSET = card.ROOT / 'assets' / 'quran' / SLUG
JOB = card.ROOT / 'jobs' / SLUG
META = card.ROOT / 'metadata' / SLUG
VIDEO = card.ROOT / 'outputs' / f'quran-{SLUG}_en_1080x1920_v1.mp4'


def grain(center_x, center_y, rx=6, ry=10, angle=0):
    a=np.linspace(0,2*math.pi,24)
    x,y=rx*np.cos(a),ry*np.sin(a)
    return np.column_stack([center_x+x*math.cos(angle)-y*math.sin(angle),
                            center_y+x*math.sin(angle)+y*math.cos(angle)])


def glyph(canvas,node,x,y,tone,u):
    # Giving → seed → grain head → multiplication. The rail does not carry Quran text.
    shapes=[
        [[(-20,7),(-9,11),(-1,10),(7,5),(15,4),(19,-1),(16,-4),(6,-2)],
         [(-19,1),(-10,3),(-4,1),(4,1),(7,4),(5,6),(-2,6)],grain(2,-12,4,6,.5)],
        [[(0,19),(0,4),(-2,-1),(-8,-7),(-17,-9),(-13,-1),(-5,4),(0,4),(7,-5),(18,-9),(13,0),(6,5),(0,6)]],
        [[(0,20),(0,-19)],*[grain(side*7,y0,3.7,6,side*.55) for y0 in (-12,-3,6) for side in (-1,1)]],
        [grain(0,0,4,7),[[1,-18],[1,-11]],[[-3,-14],[5,-14]],
         [[-17,5],[-17,12]],[[-20,8],[-13,8]],[[17,5],[17,12]],[[13,8],[20,8]]],
    ][node]
    for i,path in enumerate(shapes):
        v2.draw_path(canvas,np.array(path)+[x,y],tone,progress(u,min(i*.075,.45),1),2)


def validate(edit):
    verse=json.loads((ASSET/'qf_2-261.json').read_text())['verse']
    beats=edit['beats']
    assert verse['verse_key']=='2:261' and all(b['ref']=='2:261' for b in beats)
    assert [b['stage'] for b in beats]==[0,1,2,3,3]
    assert all(a['end']==b['start'] for a,b in zip(beats,beats[1:]))
    for key,source in [('arabic',re.sub(r'\s+[٠-٩]+\s*$','',verse['text_qpc_hafs'])),
                       ('english',re.sub(r'<sup[^>]*>.*?</sup>','',verse['translations'][0]['text']))]:
        assert ' '.join(b[key].replace(r'\N',' ') for b in beats)==source, key
    start,end=edit['audio']['window_s']
    assert end-start>20 and end-start+edit['lead_s']<=edit['duration_s']


def render(audio_only=False):
    JOB.mkdir(parents=True,exist_ok=True)
    META.mkdir(parents=True,exist_ok=True)
    edit=json.loads((ASSET/'edit.json').read_text())
    validate(edit)
    voice=prepare_audio(edit,job=JOB,asset=ASSET)
    if audio_only:
        return
    v2.config(edit,JOB,partial(v2.motion,icon_draw=glyph))
    card.CROP_CENTER_Y=edit['crop_center_y']
    a,b=edit['clip_window_s']
    ffmpeg('-ss',a,'-i',ASSET/'pinterest'/'board-k.mp4','-t',f'{b-a:.3f}','-map','0:v:0','-an',
           '-vf',r'fps=30,scale=-2:min(1280\,ih),setsar=1', '-c:v','libx264','-preset','fast','-crf',15,
           '-pix_fmt','yuv420p',card.PIN_CLIP)
    pcm=np.frombuffer(subprocess.check_output([card.FFMPEG,'-v','error','-i',voice,'-ac','1','-ar','44100','-f','f32le','-']),dtype='f4')
    n=card.TOTAL_FRAMES*1470
    rms=np.sqrt(np.mean(np.pad(pcm[:n],(0,max(0,n-len(pcm)))).reshape(-1,1470)**2,axis=1))
    for i in range(1,rms.size):
        k=.4 if rms[i]>rms[i-1] else .15
        rms[i]=rms[i-1]+k*(rms[i]-rms[i-1])
    np.save(card.ENV_NPY,np.clip(rms/(np.percentile(rms,95) or 1),0,1))
    v2.captions(edit['beats'])
    card.render_visual_base()
    v2.mux(edit,voice,VIDEO,META/'poster_v1.png')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--audio-only',action='store_true')
    render(parser.parse_args().audio_only)
