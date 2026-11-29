#!/usr/bin/env python3
"""Slot 011 v3: a warm voice master and one continuous, phrase-led line."""
import math

import cv2
import numpy as np

from build_slot011_v2 import JOB, META, VIDEO, draw_path, ease, render
from build_slot011 import progress

# No pitch, tempo, spatial widening, or music. Reflections stay below the dry voice.
AUDIO_FX = (',highpass=f=64,bass=f=156:g=2.4:t=q:w=0.72,equalizer=f=315:t=q:w=1.15:g=-0.9'
            ',equalizer=f=2450:t=q:w=0.85:g=0.8,treble=f=7100:g=-1.2'
            ',acompressor=threshold=0.15:ratio=1.55:attack=20:release=170'
            ',aecho=1:1:29|53|89:0.047|0.031|0.019,volume=2.7dB'
            ',alimiter=limit=0.832:attack=5:release=60:level=0:latency=1')


def resample(points, n=181):
    """Equal-distance sampling lets the same pen stroke smoothly change shape."""
    p=np.asarray(points,dtype=float)
    d=np.r_[0.,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
    x=np.linspace(0,d[-1],n)
    return np.column_stack([np.interp(x,d,p[:,axis]) for axis in (0,1)])


def bezier(a,b,c,d):
    t=np.linspace(0,1,25)[1:,None]
    return ((1-t)**3*np.array(a)+3*(1-t)**2*t*np.array(b)+3*(1-t)*t*t*np.array(c)+t**3*np.array(d)).tolist()


def glyphs():
    # Every drawing shares endpoints, so the center mark never detaches from the line.
    land=[(-53,8),(-33,8),(-17,-8),(-8,-1),(8,-20),(35,8),(53,8)]
    rain=[(-53,8),(-25,8),(-14,8)]
    rain+=bezier((-14,8),(-31,2),(-12,-12),(0,-26))
    rain+=bezier((0,-26),(13,-11),(30,3),(14,10))
    rain+=bezier((14,10),(7,17),(-7,17),(-14,8))
    rain += [(25,8),(53,8)]
    growth=[(-53,8),(-23,8),(0,8),(0,-5)]
    growth+=bezier((0,-5),(-23,-8),(-23,-23),(-23,-24))
    growth+=bezier((-23,-24),(-11,-24),(-2,-19),(0,-5))
    growth+=bezier((0,-5),(3,-20),(16,-28),(26,-27))
    growth+=bezier((26,-27),(24,-14),(14,-4),(0,-5))
    growth += [(0,8),(26,8),(53,8)]
    close=[(-53,8),(-24,8),(-18,2),(0,-16),(18,2),(0,20),(-18,2),(-8,2),(24,8),(53,8)]
    return np.array([resample(p) for p in (land,rain,growth,close)])


def line_motion(beats):
    forms=glyphs()
    starts=np.array([b['start'] for b in beats])
    last=beats[-1]['end']
    ink=np.array([167.,207.,236.])  # one warm ivory tone (BGR)
    # Four small time-weighted meters flanking the single morph, no separate progress bar.
    slots=((288,373),(383,477),(603,690),(700,792))
    cy=1232

    def draw(canvas,t,voice):
        i=max(0,int(np.searchsorted(starts,t,side='right')-1))
        swap=ease(progress(t,starts[i],starts[i]+.52))
        shape=forms[0] if i==0 else forms[i-1]*(1-swap)+forms[i]*swap
        at=beats[i]['emphasis_at']; emphasis=progress(t,at,at+.70)
        pulse=math.sin(math.pi*emphasis)**2
        age=ease(progress(t,0,.48))
        def color(alpha):
            return tuple(map(float,ink*np.clip(alpha,0,1)))

        for j,(x0,x1) in enumerate(slots):
            end=beats[j]['end'] if j<3 else last
            part=progress(t,starts[j],end)
            cv2.line(canvas,(x0,cy+8),(x1,cy+8),color(.23),1,cv2.LINE_AA)
            if part>0:
                cv2.line(canvas,(x0,cy+8),(x0+round((x1-x0)*part),cy+8),color(.60 if j==i else .36),2,cv2.LINE_AA)

        # Morph in place; the recited keyword sends a single shimmer along the stroke.
        points=shape+[540,cy]
        draw_path(canvas,points,color(.42+.34*age+.07*voice),1.,2)
        if 0<emphasis<1:
            tip=math.floor((len(points)+21)*ease(emphasis))
            tail=max(0,tip-23)
            segment=points[tail:min(tip,len(points))]
            if len(segment)>1:
                cv2.polylines(canvas,[np.rint(segment).astype(np.int32)],False,color(.79+.21*pulse),3,cv2.LINE_AA)

    return draw


if __name__=='__main__':
    render(job=JOB.with_name(JOB.name+'_v3'),motion_factory=line_motion,audio_fx=AUDIO_FX,
           minimal=True,video=VIDEO.with_name(VIDEO.name.replace('_v2.mp4','_v3.mp4')),
           poster=META/'poster_v3.png')
