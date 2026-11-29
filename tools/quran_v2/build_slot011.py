#!/usr/bin/env python3
"""Render the Ad-Duha scene on a kinetic verse card with an immediate scenery opener."""
import json
import math
import subprocess

import cv2
import numpy as np

import build_video_template as card
from card_atmosphere import atmosphere

SLOT = '011_ad-duha_93-4-5_ad-dussary'
ASSETS = card.ROOT / 'assets' / 'quran' / SLOT
JOB = card.ROOT / 'jobs' / SLOT
META = card.ROOT / 'metadata' / SLOT
VIDEO = card.ROOT / 'outputs' / f'quran-{SLOT}_en_1080x1920_v1.mp4'
SHIFT = 64


def ffmpeg(*args):
    subprocess.run([card.FFMPEG, '-v', 'error', '-y', *map(str, args)], check=True)


def progress(t, a, b):
    return min(1., max(0., (t-a)/(b-a)))


def perimeter(x0, y0, x1, y1, radius):
    """Sample a clockwise rounded rectangle, with the top left corner last."""
    arcs = [(x1-radius,y0+radius,-90), (x1-radius,y1-radius,0),
            (x0+radius,y1-radius,90), (x0+radius,y0+radius,180)]
    points = []
    for x,y,a in arcs:
        for u in np.linspace(a,a+90,34):
            angle = math.radians(u)
            points.append((x+radius*math.cos(angle),y+radius*math.sin(angle)))
    path = np.array(points+[points[0]])
    d = np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]
    q = np.linspace(0,d[-1],360,endpoint=False)
    return np.rint(np.column_stack([np.interp(q,d,path[:,k]) for k in range(2)])).astype(np.int32)


def motion(beats):
    ambient = atmosphere()
    p = perimeter(92, 206, 988, 1332, 76)
    warm = np.array([119, 193, 250])  # BGR gold
    cool = np.array([252, 213, 150])  # blue from the rug
    reveal, final = beats[1]['start'], beats[2]['start']
    start, end = beats[0]['start'], beats[-1]['end']

    def draw(canvas,t,voice):
        ambient(canvas,t,voice)
        blend = progress(t,reveal-.06,reveal+.36)
        ink = cool*(1-blend)+warm*blend
        def tint(value):
            return tuple(float(x) for x in ink*min(1.,max(0.,value)))

        # Fine outer frame, with traveling light segments at the opening and phrase changes.
        cv2.polylines(canvas,[p],True,tint(.22),1,cv2.LINE_AA)
        for when,duration,length in [(0.,.84,35),(reveal,.90,44),(final,.64,31)]:
            u = progress(t,when,when+duration)
            if 0. <= t-when < duration:
                peak = math.sin(math.pi*u)**.65
                head = 30+int(280*(u*u*(3-2*u)))
                for j in range(5):
                    k = np.arange(head-(j+1)*length//5,head-j*length//5+1)%len(p)
                    cv2.polylines(canvas,[p[k]],False,tint(peak*(.94-j*.14)),2 if j<3 else 1,cv2.LINE_AA)

        # The first edge blooms into four expanding corner brackets on the promise.
        pulse_u = progress(t,reveal,reveal+.67)
        pulse = math.sin(math.pi*pulse_u)**1.3
        spread = 5+round(13*pulse_u)
        for x,y,dx,dy in [(110,224,1,1),(970,224,-1,1),(110,1314,1,-1),(970,1314,-1,-1)]:
            if pulse > .015:
                x-=dx*spread; y-=dy*spread
                corner=np.array([(x+dx*33,y),(x,y),(x,y+dy*33)],dtype=np.int32)
                cv2.polylines(canvas,[corner],False,tint(.76*pulse),2,cv2.LINE_AA)

        # Two-part progress rail, aligned with the actual ayah lengths, with voice-linked tip.
        y, left, width = 1775, 378, 324
        split = left+round(width*progress(reveal,start,end))
        pos = left+round(width*progress(t,start,end))
        for a,b in [(left,split-6),(split+6,left+width)]:
            cv2.line(canvas,(a,y),(b,y),tint(.23),2,cv2.LINE_AA)
            if pos>a:
                cv2.line(canvas,(a,y),(min(b,pos),y),tint(.78),2,cv2.LINE_AA)
        cv2.circle(canvas,(split,y),2,tint(.56+.33*pulse),-1,cv2.LINE_AA)
        if t>=start:
            cv2.circle(canvas,(pos,y),round(3+1.3*voice),tint(.49+.43*voice),-1,cv2.LINE_AA)
    return draw


def configure(edit):
    card.BEATS = b = edit['beats']
    card.BEAT_STARTS = [x['start'] for x in b]
    card.REC_START_S, card.REC_END_S = b[0]['start'], b[-1]['end']
    card.AYAH_SPANS = [('93:4',b[0]['start'],b[0]['end']),('93:5',b[1]['start'],b[-1]['end'])]
    card.DURATION_S = edit['duration_s']
    card.TOTAL_FRAMES = round(card.DURATION_S*card.FPS)
    card.SCROLL_END_S = 0  # opens with the scenery, not a fake-scroll transition
    card.LOOP_MATCH_S = .52
    card.HEADER_TEXT = 'Surah Ad-Duha'
    card.HEADER_ANCHOR_Y = 211
    card.POP_W, card.POP_H, card.POP_X, card.POP_Y, card.POP_R = 860,1090,110,224,64
    card.CROP_CENTER_Y = .535
    card.KEN_BURNS_GROWTH = .025
    card.ARABIC_SIZE = 91
    card.ARABIC_Y,card.ENGLISH_Y=(1413,1413),(1545,1545)
    card.REF_Y=1675
    card.SHOW_FILAMENT = False  # Slot 011 draws its own verse-segmented rail.
    card.BACKGROUND_EFFECTS = motion(b)
    card.MOTE_SEED=card.GRAIN_SEED=2026011
    card.PIN_CLIP=JOB/'framed_pin.mp4'
    card.VISUAL_BASE=JOB/'visual_base.mp4'
    card.HEADER_ASS=JOB/'header.ass'
    card.HEADER_PNG=JOB/'header.png'
    card.ASS_PATH=JOB/'captions.ass'
    card.ENV_NPY=JOB/'env.npy'


def captions():
    card.write_captions_ass()
    s=card.ASS_PATH.read_text()
    s=s.replace('Cormorant Garamond Light,58,','Cormorant Garamond Light,64,')
    s=s.replace(r'\fad(250,220)\blur6\t(0,300,\blur0)',r'\fad(110,110)\blur2\t(0,120,\blur0)')
    s=s.replace(r'\fad(270,220)\blur6\t(0,360,\blur0)',r'\fad(120,105)\blur2\t(0,130,\blur0)')
    lines=s.splitlines()
    for i,line in enumerate(lines):
        if line.endswith((card.BEATS[-1]['arabic'],card.BEATS[-1]['english'])):
            # Give the final phrase one warmer, larger landing without changing its wording.
            tag=r'{\1c&H9DE0FF&\fs108}' if ',Arabic,' in line else r'{\1c&HB6E2FF&\fs69}'
            phrase=card.BEATS[-1]['arabic'] if ',Arabic,' in line else card.BEATS[-1]['english']
            lines[i]=line[:-len(phrase)]+tag+phrase
    card.ASS_PATH.write_text('\n'.join(lines)+'\n')


def overlay(path):
    return (f'ass=filename={card.ff_escape(path)}:fontsdir={card.ff_escape(card.FONT_DIR)}:shaping=1,'
            f'format=yuv444p,pad=1080:{1920+SHIFT}:0:0:color=black,crop=1080:1920:0:{SHIFT}:exact=1')


def cover():
    style=card.ASS_PATH.read_text().split('[Events]',1)[0]
    path=JOB/'cover.ass'
    path.write_text(style+'[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'+
                    r'Dialogue: 1,0:00:00.00,0:00:01.00,Arabic,,0,0,0,,{\an5\pos(540,1413)}'+
                    ' '.join(x['arabic'] for x in card.BEATS[1:])+'\n'+
                    r'Dialogue: 1,0:00:00.00,0:00:01.00,English,,0,0,0,,{\an5\pos(540,1545)}And your Lord is going to give you,\Nand you will be satisfied.'+'\n'+
                    r'Dialogue: 1,0:00:00.00,0:00:01.00,Ref,,0,0,0,,{\an5\pos(540,1675)}[93:5]'+'\n')
    ffmpeg('-ss','0.34','-i',card.VISUAL_BASE,'-vf',overlay(path),'-frames:v',1,'-update',1,META/'poster.png')


def render():
    JOB.mkdir(parents=True,exist_ok=True)
    META.mkdir(parents=True,exist_ok=True)
    edit=json.loads((ASSETS/'edit.json').read_text())
    configure(edit)
    source=ASSETS/'pinterest'/'011_pin_1119214944936119730.mp4'
    ss, stop=edit['clip_window_s']
    ffmpeg('-ss',ss,'-i',source,'-t',f'{stop-ss:.3f}','-an','-vf','fps=30,setsar=1',
           '-c:v','libx264','-crf','16','-pix_fmt','yuv420p',card.PIN_CLIP)
    voice=JOB/'voice.m4a'
    ffmpeg('-ss',edit['audio_start_s'],'-i',ASSETS/'093.mp3','-map','0:a:0',
           '-af',f"atrim=duration={edit['audio_stop_s']-edit['audio_start_s']:.3f},apad=whole_dur={card.DURATION_S}",
           '-t',card.DURATION_S,'-c:a','aac','-b:a','192k',voice)
    pcm=subprocess.check_output([card.FFMPEG,'-v','error','-i',str(voice),'-ac','1','-ar','44100','-f','f32le','-'])
    samples=np.frombuffer(pcm,dtype=np.float32)[:card.TOTAL_FRAMES*1470].reshape(card.TOTAL_FRAMES,1470)
    rms=np.sqrt(np.mean(samples**2,axis=1))
    env=np.empty_like(rms); value=0.
    for i,level in enumerate(rms):
        value+=(.40 if level>value else .17)*(level-value)
        env[i]=value
    np.save(card.ENV_NPY,np.clip(env/(np.percentile(env,95) or 1),0,1))
    captions()
    card.render_visual_base()
    ffmpeg('-i',card.VISUAL_BASE,'-i',voice,'-map','0:v:0','-map','1:a:0','-vf',overlay(card.ASS_PATH),
           '-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',VIDEO)
    cover()
    print(VIDEO,flush=True)


if __name__=='__main__':
    render()
