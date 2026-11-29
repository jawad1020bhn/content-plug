#!/usr/bin/env python3
"""Slot 011 v4: Ali Jaber, with an editorial phrase deck and photo-integrated reveals."""

import math
import cv2
import numpy as np

import build_video_template as card
from build_slot011 import progress
from build_slot011_v2 import captions, ease, render

SLUG='011_al-baqarah_2-22_ali-jaber'
ASSETS=card.ROOT/'assets'/'quran'/SLUG
JOB=card.ROOT/'jobs'/(SLUG+'_v4')
META=card.ROOT/'metadata'/SLUG
VIDEO=card.ROOT/'outputs'/f'quran-{SLUG}_en_1080x1920_v4.mp4'
LABELS=['EARTH & SKY','RAIN','PROVISION','THE REMINDER']
# Accents come from the footage: chalk, ice blue, alpine green, rug gold.
INK=np.array([[221,221,207],[241,204,146],[156,222,188],[154,211,244]],dtype=float)
AUDIO_FX=(',highpass=f=64,bass=f=176:g=1.7:t=q:w=0.78,equalizer=f=315:t=q:w=1.08:g=-1.0'
          ',acompressor=threshold=0.16:ratio=1.40:attack=20:release=145,volume=-1.2dB,alimiter=limit=0.832:attack=5:release=60:level=0:latency=1')


def stage(beats,t):
    for i in range(len(beats)-1,0,-1):
        if t>=beats[i]['start']:
            return i
    return 0


def photo_reveal(beats):
    # Only the lower photo edge is shaded, creating space for the transition cue.
    x0,y0=card.POP_X,card.POP_Y
    x1,y1=x0+card.POP_W,y0+card.POP_H
    fade=np.linspace(1.,.65,115,dtype=np.float32)[:,None,None]
    yy,xx=np.mgrid[y1-115:y1,x0:x1]
    corner_dx=np.maximum(np.maximum(x0+card.POP_R-xx,xx-(x1-card.POP_R-1)),0)
    corner_dy=np.maximum(yy-(y1-card.POP_R-1),0)
    inside=corner_dx**2+corner_dy**2<=card.POP_R**2
    shade=np.where(inside[...,None],fade,1.)

    def draw(canvas,t,_voice):
        roi=canvas[y1-115:y1,x0:x1]
        roi[:]=(roi*shade).astype(np.uint8)
        i=stage(beats,t)
        now=0. if i==0 else beats[i]['start']
        u=progress(t,now,now+.87)
        if 0.<u<1.:
            # A lower-edge reveal crosses the photograph, then clears the view again.
            # A small luminance floor keeps the wipe visible over the dark window ledge.
            edge=x0+int(card.POP_W*ease(u))
            left=max(x0+42,edge-135); right=min(x1-42,edge+1)
            if left<right:
                sw=np.linspace(.1,1.,right-left,dtype=np.float32)[None,:,None]
                sy=np.linspace(0.,1.,44,dtype=np.float32)[:,None,None]
                amount=sw*sy*(.31*math.sin(math.pi*u))
                spot=canvas[y1-55:y1-11,left:right]
                region=inside[-55:-11,left-x0:right-x0,None]
                spot[:]=np.clip(spot+INK[i][None,None,:]*amount*region,0,255).astype(np.uint8)
    return draw


def motion(beats):
    # Called by config after it has set the shared popup geometry.
    card.FOREGROUND_EFFECTS=photo_reveal(beats)
    start,end=beats[0]['start'],beats[-1]['end']

    def draw(canvas,t,_voice):
        i=stage(beats,t)
        current=beats[i]
        u=ease(progress(t,current['start'],current['start']+.32))
        ink=INK[max(0,i-1)]*(1-u)+INK[i]*u
        def tint(amount):
            return tuple(map(float,ink*amount))

        # Four time-proportional segments, aligned to the new phrase title, not a second icon row.
        x0,width,y=155,770,1281
        for b in beats:
            l=x0+round(width*progress(b['start'],start,end)); r=x0+round(width*progress(b['end'],start,end))
            r-=8
            cv2.line(canvas,(l,y),(r,y),tint(.23),1,cv2.LINE_AA)
            part=progress(t,b['start'],b['end'])
            if part>0:
                cv2.line(canvas,(l,y),(l+round((r-l)*part),y),tint(.83 if b is current else .47),2,cv2.LINE_AA)
        # Chapter change: the left-side accent grows *into* the label's baseline.
        t0=0. if i==0 else current['start']
        a=ease(progress(t,t0,t0+.42))
        h=round(30*a)
        if h:
            cv2.line(canvas,(155,1227-h//2),(155,1227+h//2),tint(.80),3,cv2.LINE_AA)

    return draw


def editorial_captions(beats,minimal):
    captions(beats,minimal)
    text=card.ASS_PATH.read_text()
    for i,b in enumerate(beats):
        # Clip the editorial title into a slim content band. Quran text itself does not wipe or scale.
        color=''.join(f'{int(c):02X}' for c in INK[i])
        label=fr'{{\an4\move(181,1245,181,1227,0,420)\clip(174,1199,840,1248)\fad(135,100)\fs49\fsp3\b1\1c&H{color}&}}{LABELS[i]}'
        count=fr'{{\an6\pos(918,1227)\fad(170,100)\fs38\fsp3}}{i+1:02d} / {len(beats):02d}'
        start,end=card.ass_time(b['start']),card.ass_time(b['end'])
        text+=f'Dialogue: 1,{start},{end},English,,0,0,0,,{label}\nDialogue: 1,{start},{end},English,,0,0,0,,{count}\n'
    card.ASS_PATH.write_text(text)


if __name__=='__main__':
    render(job=JOB,motion_factory=motion,audio_fx=AUDIO_FX,minimal=True,video=VIDEO,
           poster=META/'poster_v4.png',edit_path=ASSETS/'edit.json',
           audio_source=ASSETS/'recitation_source.mp3',caption_builder=editorial_captions)
