#!/usr/bin/env python3
"""Slot 013: the Slot 011 v2 card, with a new verse sequence and Ali Jaber master."""
from __future__ import annotations

import argparse
import json
import math
import re
import subprocess
import sys
from functools import partial

import cv2
import numpy as np

import build_slot011_v2 as v2
import build_video_template as card
from build_slot011 import ffmpeg, progress

sys.path.insert(0, str(card.ROOT / 'clip-desk' / 'scripts'))
from quran_audio_polish import build_hall_ir, measure

SLUG = '013_al-baqarah_2-45-46_ali-jaber'
ASSET = card.ROOT / 'assets' / 'quran' / SLUG
JOB = card.ROOT / 'jobs' / SLUG
META = card.ROOT / 'metadata' / SLUG
VIDEO = card.ROOT / 'outputs' / f'quran-{SLUG}_en_1080x1920_v1.mp4'
PIN = ASSET / 'pinterest' / 'requested.mp4'


def glyph(canvas, node, x, y, tone, amount):
    # A prayer mat, lowering in humility, an opening, and the final return.
    if node == 0:
        paths = [[(-15,19),(-15,-12),(0,-20),(15,-12),(15,19),(-15,19)],
                 [(-8,10),(-8,-5),(0,-10),(8,-5),(8,10),(-8,10)]]
    elif node == 1:
        paths = [[(-15,-12),(0,1),(15,-12)], [(-15,1),(0,14),(15,1)], [(-11,19),(11,19)]]
    elif node == 2:
        a = np.linspace(math.pi, 2*math.pi, 20)
        paths = [list(zip(np.cos(a)*15, np.sin(a)*15)),
                 [(-15,0),(-15,16),(15,16),(15,0)], [(0,2),(0,16)]]
    else:
        a = np.linspace(-.85*math.pi, .88*math.pi, 32)
        paths = [list(zip(np.cos(a)*16,np.sin(a)*16)), [(-18,11),(-16,6),(-10,7)]]
    for i,path in enumerate(paths):
        v2.draw_path(canvas,np.asarray(path)+[x,y],tone,progress(amount,i*.12,1),3)


def prepare_audio(edit, *, job=JOB, asset=ASSET):
    dry = job/'dry.wav'
    ir = job/'hall.wav'
    voice = job/'voice.m4a'
    part=edit['audio']
    a,b=part['window_s']
    chain=(f"atrim=start={a}:end={b},asetpts=PTS-STARTPTS,aresample=44100,"
           f"aformat=channel_layouts=stereo,afade=t=in:d=0.018,"
           f"afade=t=out:st={b-a-.07:.3f}:d=0.07,adelay={round(edit['lead_s']*1000)}:all=1,"
           f"apad=whole_dur={edit['duration_s']}")
    ffmpeg('-i',asset/part['file'],'-map','0:a:0','-af',chain,'-c:a','pcm_f32le',dry)
    build_hall_ir(ir,length_s=1.10,decay_s=.30,predelay_ms=39.,damping_hz=2700.)
    # Keep the direct voice sample-aligned, with a short low-level stereo room only on the send.
    gain=0.
    st=edit['duration_s']-.54
    for _ in range(4):
        mix=('[0:a]highpass=f=68,bass=f=172:t=q:w=.72:g=2.8,equalizer=f=410:t=q:w=1.05:g=-2.6,'
             'equalizer=f=2750:t=q:w=.94:g=2.0,acompressor=threshold=.145:ratio=2.05:knee=3:'
             'attack=18:release=165:detection=rms,asplit[d][send];[send][1:a]afir=gtype=none,volume=.26[room];'
             f'[d][room]amix=inputs=2:normalize=0,volume={gain:.4f}dB,aresample=176400,'
             f'alimiter=limit=0.785:attack=5:release=80:level=0:latency=1,aresample=44100,'
             f'afade=t=out:st={st:.4f}:d=0.50,apad=whole_dur={edit["duration_s"]},atrim=duration={edit["duration_s"]}[a]')
        ffmpeg('-i',dry,'-i',ir,'-filter_complex',mix,'-map','[a]','-c:a','aac','-b:a','256k',voice)
        reading=measure(card.FFMPEG,voice)
        if abs(reading['lufs']+14.5)<=.16:
            break
        gain+=-14.5-reading['lufs']
    if reading['peak_dbtp']>-1.5 or abs(reading['lufs']+14.5)>.25:
        raise RuntimeError(f'Polish missed loudness targets: {reading}')
    print('dry',measure(card.FFMPEG,dry),'master',reading,flush=True)
    return voice


def validate_captions(edit):
    beats=edit['beats']
    if [b['ref'] for b in beats]!=['2:45','2:45','2:46','2:46']:
        raise ValueError('Invalid ayah order in edit')
    for n in (45,46):
        verse=json.loads((ASSET/f'qf_2-{n}.json').read_text())['verse']
        pair=[b for b in beats if b['ref']==f'2:{n}']
        ar=' '.join(b['arabic'].replace(r'\N',' ') for b in pair)
        en=' '.join(b['english'].replace(r'\N',' ') for b in pair)
        if ar!=re.sub(r'\s+[٠-٩]+\s*$','',verse['text_qpc_hafs']):
            raise ValueError(f'Arabic caption text differs from source in 2:{n}')
        if en!=re.sub(r'<sup[^>]*>.*?</sup>','',verse['translations'][0]['text']):
            raise ValueError(f'English caption text differs from source in 2:{n}')


def render(audio_only=False):
    JOB.mkdir(parents=True,exist_ok=True)
    META.mkdir(parents=True,exist_ok=True)
    edit=json.loads((ASSET/'edit.json').read_text())
    validate_captions(edit)
    voice=prepare_audio(edit)
    if audio_only:
        return
    v2.config(edit,JOB,partial(v2.motion,icon_draw=glyph))
    card.CROP_CENTER_Y=edit['crop_center_y']
    card.ARABIC_SIZE=edit.get('arabic_size',84)
    a,b=edit['clip_window_s']
    # Conform the exact supplied video without grading or audio; the card retimes this window to picture length.
    ffmpeg('-ss',a,'-i',PIN,'-t',f'{b-a:.3f}','-map','0:v:0','-an','-vf',r'fps=30,scale=-2:min(1280\,ih),setsar=1',
           '-c:v','libx264','-preset','fast','-crf',15,'-pix_fmt','yuv420p',card.PIN_CLIP)
    pcm=subprocess.check_output([card.FFMPEG,'-v','error','-i',voice,'-ac','1','-ar','44100','-f','f32le','-'])
    count=card.TOTAL_FRAMES*1470
    raw=np.frombuffer(pcm,dtype=np.float32)[:count]
    rms=np.sqrt(np.mean(np.pad(raw,(0,count-raw.size)).reshape(-1,1470)**2,axis=1))
    level=0.
    for i,value in enumerate(rms):
        level+=(.4 if value>level else .15)*(value-level)
        rms[i]=level
    np.save(card.ENV_NPY,np.clip(rms/(np.percentile(rms,95) or 1),0,1))
    v2.captions(edit['beats'])
    card.render_visual_base()
    v2.mux(edit,voice,VIDEO,META/'poster_v1.png')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--audio-only',action='store_true')
    render(parser.parse_args().audio_only)
