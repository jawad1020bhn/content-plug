#!/usr/bin/env python3
"""Build the Ash-Shuraim 2:257 card with a measured, latency-compensated audio master."""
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
from build_slot013 import build_hall_ir, measure

SLUG = '015_al-baqarah_2-257_shuraim'
ASSET = card.ROOT / 'assets' / 'quran' / SLUG
JOB = card.ROOT / 'jobs' / SLUG
META = card.ROOT / 'metadata' / SLUG
VIDEO = card.ROOT / 'outputs' / f'quran-{SLUG}_en_1080x1920_v1.mp4'
# Broadband reduction (dB), warmth (dB), clarity (dB), compression ratio, room send.
PROFILES = {'warm': (4, 1.7, 1.5, 1.75, .16), 'deep': (7, 2.8, 2.3, 2.35, .23)}
TARGET = -14.3


def glyph(canvas, node, x, y, tone, amount):
    a=np.linspace(0,2*math.pi,34)
    rays=[[(13*math.cos(t),13*math.sin(t)),(21*math.cos(t),21*math.sin(t))]
          for t in np.arange(8)*math.pi/4]
    shapes=[
        [[(0,-19),(16,-11),(14,8),(9,15),(0,21),(-9,15),(-14,8),(-16,-11),(0,-19)],
         [(-7,0),(-1,6),(8,-6)]],
        [list(zip(8*np.cos(a),8*np.sin(a))),*rays],
        [[(-21,10),(-9,-4),(1,2),(11,-11),(21,0)],[(8,-10),(11,-11),(14,-1)],
         [(-21,17),(-9,7),(1,13),(11,2),(21,10)]],
        [[(0,-20),(17,0),(0,19),(-17,0),(0,-20)],[(0,-10),(0,4)],[(0,9),(0,11)]],
    ][node]
    for i,path in enumerate(shapes):
        v2.draw_path(canvas,np.asarray(path)+[x,y],tone,progress(amount,min(i*.06,.44),1),2)


def prepare_dry(edit):
    p=edit['audio']; a,b=p['window_s']; length=edit['duration_s']; dry=JOB/'dry.wav'
    # Only sub-phrase-free boundary handles are faded; all words retain their source clock.
    chain=(f'atrim=start={a}:end={b},asetpts=PTS-STARTPTS,aresample=44100,'
           f'aformat=channel_layouts=stereo,afade=t=in:d=0.018,'
           f'afade=t=out:st={b-a-.06:.3f}:d=0.06,adelay={round(edit["lead_s"]*1000)}:all=1,'
           f'apad=whole_dur={length},atrim=duration={length}')
    ffmpeg('-i',ASSET/p['file'],'-map','0:a:0','-af',chain,'-c:a','pcm_f32le',dry)
    return dry


def master(edit, profile, dry):
    noise,warm,presence,ratio,wet=PROFILES[profile]
    ir=JOB/'room.wav'; voice=JOB/f'{profile}.m4a'; duration=edit['duration_s']
    build_hall_ir(ir,length_s=1.26,decay_s=.34,predelay_ms=37,damping_hz=2600)
    gain=0.
    for _ in range(5):
        # afftdn adds 1100 samples at 44.1 kHz. The subsequent limiter also compensates its own latency.
        chain=(f'[0:a]highpass=f=63,afftdn=nr={noise}:nf=-47:gs=6,'
               f'bass=f=160:t=q:w=.75:g={warm},equalizer=f=380:t=q:w=1:g=-2.4,'
               f'equalizer=f=2600:t=q:w=1:g={presence},equalizer=f=6200:t=q:w=1.4:g=-1.4,'
               f'acompressor=threshold=.143:ratio={ratio}:attack=18:release=155:knee=3:detection=rms,'
               f'asplit[d][send];[send][1:a]afir=gtype=none,volume={wet}[room];'
               f'[d][room]amix=inputs=2:normalize=0,volume={gain:.4f}dB,aresample=176400,'
               f'alimiter=limit=0.77:attack=5:release=75:level=0:latency=1,aresample=44100,'
               f'atrim=start_sample=1100,asetpts=PTS-STARTPTS,apad=whole_dur={duration},'
               f'afade=t=out:st={duration-.56:.5f}:d=0.53,atrim=duration={duration}[a]')
        ffmpeg('-i',dry,'-i',ir,'-filter_complex',chain,'-map','[a]','-c:a','aac','-b:a','256k',voice)
        stats=measure(card.FFMPEG,voice)
        if abs(stats['lufs']-TARGET)<.14:
            break
        gain+=TARGET-stats['lufs']
    if stats['peak_dbtp']>-1.5 or abs(stats['lufs']-TARGET)>.25:
        raise RuntimeError(f'{profile}: failed loudness/peak target: {stats}')
    print(profile,stats,flush=True)
    return voice


def validate(edit):
    verse=json.loads((ASSET/'qf_2-257.json').read_text())['verse']
    beats=edit['beats']
    assert verse['verse_key']=='2:257' and all(b['ref']=='2:257' for b in beats)
    assert all(a['end']==b['start'] for a,b in zip(beats,beats[1:]))
    canonical_ar=re.sub(r'\s+[٠-٩]+\s*$','',verse['text_qpc_hafs'])
    canonical_en=re.sub(r'(?:<sup[^>]*>.*?</sup>|(?<=[A-Za-zā.])\d+)', '', verse['translations'][0]['text'])
    for key,text in [('arabic',canonical_ar),('english',canonical_en)]:
        assert ' '.join(b[key].replace(r'\N',' ') for b in beats)==text,key


def render(audio_only):
    JOB.mkdir(parents=True,exist_ok=True)
    META.mkdir(parents=True,exist_ok=True)
    edit=json.loads((ASSET/'edit.json').read_text())
    validate(edit)
    dry=prepare_dry(edit)
    print('dry',measure(card.FFMPEG,dry),flush=True)
    if audio_only:
        for p in PROFILES:
            master(edit,p,dry)
        return
    voice=master(edit,edit['master_profile'],dry)
    v2.config(edit,JOB,partial(v2.motion,icon_draw=glyph))
    card.CROP_CENTER_Y=edit['crop_center_y']
    card.KEN_BURNS_GROWTH=0
    a,b=edit['clip_window_s']
    ffmpeg('-ss',a,'-i',ASSET/'pinterest'/'requested.mp4','-t',f'{b-a:.3f}','-map','0:v:0','-an',
           '-vf','fps=30,setsar=1','-c:v','libx264','-preset','fast','-crf',13,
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
    parser.add_argument('--audio-only',action='store_true',help='Prepare and compare both masters without rendering video')
    render(parser.parse_args().audio_only)
