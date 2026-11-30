#!/usr/bin/env python3
"""Slot 011 v2: follow the imagery of Al-Baqarah with a phrase-timed visual rail."""
import json
import math
import re
import subprocess

import cv2
import numpy as np

import build_video_template as card
from build_slot011 import ffmpeg, perimeter, progress

SLUG = '011_al-baqarah_2-22_shuraim'
ASSETS = card.ROOT / 'assets/quran' / SLUG
JOB = card.ROOT / 'jobs' / SLUG
META = card.ROOT / 'metadata' / SLUG
VIDEO = card.ROOT / 'outputs' / f'quran-{SLUG}_en_1080x1920_v2.mp4'
PIN = card.ROOT / 'assets/quran/011_ad-duha_93-4-5_ad-dussary/pinterest/011_pin_1119214944936119730.mp4'
# BGR: sky, rain, new growth and closing gold.
INK = np.array([[224,205,146], [250,190,129], [163,219,152], [140,204,250]], dtype=float)


def ease(u):
    return u*u*(3-2*u)


def draw_path(canvas, points, tone, fraction=1., width=3):
    points = np.asarray(points, dtype=float)
    dist = np.r_[0.,np.cumsum(np.linalg.norm(np.diff(points,axis=0),axis=1))]
    if fraction <= 0:
        return
    length = dist[-1]*fraction
    tail = [np.interp(length,dist,points[:,k]) for k in (0,1)]
    partial = np.vstack((points[dist<length],tail))
    cv2.polylines(canvas,[np.rint(partial).astype(np.int32)],False,tone,width,cv2.LINE_AA)


def icon(canvas, node, x, y, tone, u):
    arc = lambda a,b,r: [(r*math.cos(t),r*math.sin(t)) for t in np.linspace(a,b,28)]
    if node == 0:
        paths = [arc(math.pi,2*math.pi,16), [(-21,13),(-11,4),(-3,10),(7,0),(21,13),(-21,13)]]
    elif node == 1:
        paths = [[(0,-19),(-11,-3),(-13,4),(-10,11),(0,15),(10,11),(13,4),(11,-3),(0,-19)],
                 [(-21,1),(-21,12)],[(21,1),(21,12)]]
    elif node == 2:
        paths = [[(0,18),(0,-3),(6,-12),(17,-15),(15,-6),(6,1),(0,3)],
                 [(0,8),(-8,5),(-16,-4),(-17,-10),(-8,-9),(0,-2)]]
    else:
        paths = [[(0,-17),(16,0),(0,17),(-16,0),(0,-17)], [(-6,0),(6,0)],[(0,-6),(0,6)]]
    for i,path in enumerate(paths):
        draw_path(canvas,np.array(path)+[x,y],tone,progress(u,.11*i,1.),3)


def motion(beats, icon_draw=icon):
    outline = perimeter(92,152,988,1180,74)
    t0, end = beats[0]['start'], beats[-1]['end']
    nodes = [306,462,618,774]
    draw_stage = [next(b['start'] for b in beats if b['stage']==i) for i in range(4)]

    def draw(canvas,t,voice):
        stage = max(i for i,start in enumerate([min(0.,t0)]+draw_stage[1:]) if start <= t)
        dt = t-draw_stage[stage]
        mix=ease(progress(dt,0,.44)) if stage else 1.
        hue=INK[max(0,stage-1)]*(1-mix)+INK[stage]*mix
        def tone(bright, color=hue):
            return tuple(map(float,color*np.clip(bright,0,1)))

        cv2.polylines(canvas,[outline],True,tone(.26),1,cv2.LINE_AA)
        entry=progress(t,0,.9)
        entry = entry if stage==0 else progress(dt,0,.85)
        if 0<entry<1:
            center=90+round(ease(entry)*180)
            for part in range(5):
                ids=(np.arange(center-7*(part+1),center-7*part+1))%len(outline)
                cv2.polylines(canvas,[outline[ids]],False,tone(math.sin(math.pi*entry)*(.95-.13*part)),2,cv2.LINE_AA)

        # Persistent sequence: already heard / current / coming next. Icons draw on when reached.
        y=1233
        for i,(x,other) in enumerate(zip(nodes,nodes[1:])):
            cv2.line(canvas,(x+31,y),(other-31,y),tone(.23),2,cv2.LINE_AA)
            next_t=draw_stage[i+1]
            travel=progress(t,max(draw_stage[i],next_t-.50),next_t)
            if travel>0:
                cv2.line(canvas,(x+31,y),(x+31+round((other-x-62)*ease(travel)),y),tone(.56,INK[i]),2,cv2.LINE_AA)
        for i,x in enumerate(nodes):
            active=i==stage
            u=progress(t,draw_stage[i],draw_stage[i]+.65)
            # Inactive silhouettes keep the sequence readable before the corresponding sound arrives.
            icon_draw(canvas,i,x,y,tone(.24 if i>stage else .55,INK[i]),1.)
            if active:
                pulse=math.sin(math.pi*progress(dt,0,.75))
                cv2.circle(canvas,(x,y),28,tone(.54+.18*voice),1,cv2.LINE_AA)
                if pulse>.02:
                    cv2.circle(canvas,(x,y),28+round(14*u),tone(.38*pulse),1,cv2.LINE_AA)
                icon_draw(canvas,i,x,y,tone(.90),u)

        # Time-weighted progress: a tick for every caption boundary, not just equal steps.
        left,width,ry=282,516,1762
        cv2.line(canvas,(left,ry),(left+width,ry),tone(.27),2,cv2.LINE_AA)
        tip=left+round(width*progress(t,t0,end))
        if tip>left:
            cv2.line(canvas,(left,ry),(tip,ry),tone(.74),2,cv2.LINE_AA)
            cv2.circle(canvas,(tip,ry),3,tone(.95),-1,cv2.LINE_AA)
        for b in beats[1:]:
            x=left+round(width*progress(b['start'],t0,end))
            cv2.line(canvas,(x,ry-4),(x,ry+4),tone(.65),1,cv2.LINE_AA)

    return draw


def config(edit, job=JOB, motion_factory=motion, minimal=False):
    b = edit['beats']
    card.BEATS = b
    card.BEAT_STARTS = [x['start'] for x in b]
    card.REC_START_S,card.REC_END_S = b[0]['start'],b[-1]['end']
    card.AYAH_SPANS = [(ref,min(x['start'] for x in b if x['ref']==ref),max(x['end'] for x in b if x['ref']==ref))
                       for ref in dict.fromkeys(x['ref'] for x in b)]
    card.DURATION_S=edit['duration_s']
    card.TOTAL_FRAMES=round(card.DURATION_S*card.FPS)
    card.SCROLL_END_S=0
    card.LOOP_MATCH_S=.57
    card.HEADER_TEXT='Surah Al-Baqarah'
    card.HEADER_ANCHOR_Y=150
    card.POP_W,card.POP_H,card.POP_X,card.POP_Y,card.POP_R=860,992,110,170,62
    card.CROP_CENTER_Y=.56
    card.KEN_BURNS_GROWTH=.018
    card.ARABIC_SIZE=84
    card.ARABIC_Y=(1387,1387)
    card.ENGLISH_Y=(1559,1559)
    card.REF_Y=1694
    card.SHOW_FILAMENT=False
    card.FOREGROUND_EFFECTS=None
    card.BACKGROUND_EFFECTS=motion_factory(b)
    card.SHOW_MOTES=card.SHOW_OPENING_SWEEP=not minimal
    card.MOTE_SEED=2026211
    card.GRAIN_SEED=2026212
    card.PIN_CLIP=job/'pin.mp4'
    card.VISUAL_BASE=job/'visual.mp4'
    card.HEADER_ASS=job/'header.ass'
    card.HEADER_PNG=job/'header.png'
    card.ASS_PATH=job/'captions.ass'
    card.ENV_NPY=job/'env.npy'


def captions(beats, minimal=False):
    card.write_captions_ass()
    text=card.ASS_PATH.read_text().replace('Cormorant Garamond Light,58,','Cormorant Garamond Light,63,')
    text=text.replace(r'\fad(250,220)\blur6\t(0,300,\blur0)',r'\fad(125,95)\blur2\t(0,120,\blur0)')
    text=text.replace(r'\fad(270,220)\blur6\t(0,360,\blur0)',r'\fad(145,95)\blur2\t(0,140,\blur0)')
    lines=text.splitlines()
    arabic_events=[i for i,s in enumerate(lines) if s.startswith('Dialogue: 2,') and ',Arabic,' in s]
    # The closing English beat needs three lines. Lift only its Arabic block for clearance.
    i=arabic_events[-1]
    lines[i]=lines[i].replace(r'\move(540,1402,540,1387',r'\move(540,1380,540,1365',1)
    english_events=[i for i,s in enumerate(lines) if s.startswith('Dialogue: 2,') and ',English,' in s]
    for i,b in zip(english_events,beats,strict=True):
        if not b.get('emphasis'):
            continue
        phrase=b['emphasis']
        assert phrase in b['english']
        # Inline color transition keeps words stationary. The highlight follows the source word time.
        at=max(0,round((b['emphasis_at']-b['start']-.10)*1000))
        color='BDE2F3' if minimal else ['D8EBFF','FFE1A8','C1F5CB','AEE5FF'][b['stage']]
        emphasis=fr'{{\t({at},{at+200},\1c&H{color}&)}}{phrase}{{\1c&HD8D2C6&}}'
        lines[i]=lines[i][:-len(b['english'])]+b['english'].replace(phrase,emphasis,1)
    if minimal:
        for i in arabic_events+english_events:
            # Lock type to its baseline; the single glyph carries the physical motion.
            lines[i]=re.sub(r'\\move\(540,\d+,540,(\d+),0,\d+\)',
                            lambda m: fr'\pos(540,{m[1]})',lines[i])
            lines[i]=re.sub(r'\\fscx96\\fscy96\\t\(0,\d+,\\fscx100\\fscy100\)','',lines[i])
    card.ASS_PATH.write_text('\n'.join(lines)+'\n')


def render(*, job=JOB, motion_factory=motion, audio_fx='', minimal=False,
           video=VIDEO, poster=META/'poster_v2.png', edit_path=ASSETS/'edit.json',
           audio_source=ASSETS/'recitation_source.mp3', caption_builder=captions):
    job.mkdir(parents=True,exist_ok=True)
    poster.parent.mkdir(parents=True,exist_ok=True)
    edit=json.loads(edit_path.read_text())
    config(edit,job,motion_factory,minimal)
    ss,stop=edit['clip_window_s']
    ffmpeg('-i',PIN,'-ss',ss,'-t',f'{stop-ss:.3f}','-map','0:v:0','-an','-vf','setsar=1',
           '-c:v','libx264','-crf',16,'-pix_fmt','yuv420p',card.PIN_CLIP)
    voice=job/'voice.m4a'
    ss,stop=edit['source_audio_window_s']
    # Trim on the source timeline before adding padding; output -ss would discard padding
    # and shorten an already-trimmed tail when the source window starts after zero.
    trim=f'atrim=start={ss:.3f}:end={stop:.3f},asetpts=PTS-STARTPTS' if ss else f'atrim=duration={stop:.3f}'
    ffmpeg('-i',audio_source,'-map','0:a:0',
           '-af',f"{trim},adelay={round(edit['lead_s']*1000)}:all=1,apad=whole_dur={card.DURATION_S}{audio_fx}",
           '-t',card.DURATION_S,'-c:a','aac','-b:a','192k',voice)
    pcm=subprocess.check_output([card.FFMPEG,'-v','error','-i',str(voice),'-ac','1','-ar','44100','-f','f32le','-'])
    count=card.TOTAL_FRAMES*1470
    raw=np.frombuffer(pcm,dtype=np.float32)[:count]
    raw=np.pad(raw,(0,count-raw.size)).reshape(card.TOTAL_FRAMES,1470)
    rms=np.sqrt(np.mean(raw**2,axis=1))
    level=0.
    for i,value in enumerate(rms):
        level+=(.4 if value>level else .15)*(value-level)
        rms[i]=level
    np.save(card.ENV_NPY,np.clip(rms/(np.percentile(rms,95) or 1),0,1))
    caption_builder(edit['beats'],minimal)
    card.render_visual_base()
    mux(edit,voice,video,poster)


def mux(edit,voice,video=VIDEO,poster=META/'poster_v2.png'):
    overlay=f'ass=filename={card.ff_escape(card.ASS_PATH)}:fontsdir={card.ff_escape(card.FONT_DIR)}:shaping=1'
    ffmpeg('-i',card.VISUAL_BASE,'-i',voice,'-map','0:v:0','-map','1:a:0','-vf',overlay,
           '-c:v','libx264','-crf',18,'-preset','medium','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',video)
    ffmpeg('-ss',edit['cover_time_s'],'-i',video,'-frames:v',1,'-update',1,poster)
    print(video,flush=True)


if __name__=='__main__':
    render()
