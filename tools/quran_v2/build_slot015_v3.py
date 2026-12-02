#!/usr/bin/env python3
"""Slot 015 v3: independent adaptations of the MotionSmith effect references."""
from bisect import bisect_right
import json
import math

import cv2
import numpy as np

import build_slot015_v2 as base
from build_slot011 import progress

SLOT = base.slot
JOB = base.JOB.with_name(base.JOB.name.replace('_v2', '_v3'))
VIDEO = base.VIDEO.with_name(base.VIDEO.name.replace('_v2', '_v3'))
COOL = np.array([217, 202, 160], dtype=float)
GOLD = np.array([158, 221, 255], dtype=float)


def bezier(t, x1, y1, x2, y2):
    """CSS-style cubic Bezier for a normalized frame time (solve x, then sample y)."""
    lo, hi = 0., 1.
    for _ in range(15):
        u = (lo+hi)/2
        x = 3*(1-u)**2*u*x1 + 3*(1-u)*u*u*x2 + u**3
        if x<t:
            lo=u
        else:
            hi=u
    u=(lo+hi)/2
    return 3*(1-u)**2*u*y1+3*(1-u)*u*u*y2+u**3 if 0<t<1 else t


def travel(t):
    return bezier(t,.65,0,.35,1)


def decel(t):
    return bezier(t,.2,0,0,1)


def captions(beats,length,path):
    base.captions(beats,length,path)
    title = r'Into the {\i1\1c&H9EDDFF&\t(5880,6150,\1c&HC9F4FF&)\t(6690,7400,\1c&H9EDDFF&)}light'
    path.write_text(path.read_text().replace(r'{\pos(540,245)}Into the light',r'{\pos(540,245)}'+title))


def artist(beats):
    W,H=base.W,base.H
    x,y,w,h,r=base.X,base.Y,base.FW,base.FH,base.R
    timings=json.loads((SLOT.ASSET/'timing.json').read_text())
    starts=np.array([(ms-timings['timestamp_from'])/1000+.25 for _,ms,_ in timings['segments']])
    cue=beats[1]['emphasis_at']
    reverse=beats[3]['emphasis_at']
    end=beats[-1]['end']
    boundaries=[b['start'] for b in beats]+[end]
    mask=base.card.rounded_mask(w,h,r)[...,None]
    rim=base.perimeter(x-8,y-8,x+w+8,y+h+8,r+8)
    yy,xx=np.ogrid[:H,:W]
    radial=np.exp(-(((xx-540)/580)**2+((yy-641)/565)**2)*1.8)[...,None]
    bg=[(radial*(c*.093)+[8,8,8]).astype('u1') for c in (COOL,GOLD)]
    px=np.arange(w,dtype='f4')[None,:]
    py=np.arange(h,dtype='f4')[:,None]
    waveform_x=np.arange(295,786,3)
    norm=(waveform_x-295)/490
    scope_window=np.sin(np.pi*norm)**1.5
    opening=None

    def draw(index, frame, envelope, length):
        nonlocal opening
        t=index/base.FPS
        warm=decel(progress(t,cue,cue+.82))*(1-travel(progress(t,reverse-.12,reverse+.73)))
        color=COOL+(GOLD-COOL)*warm
        canvas=cv2.addWeighted(bg[0],1-warm,bg[1],warm,0)
        sh,sw=frame.shape[:2]
        crop_h=round(sw*h/w); crop_y=(sh-crop_h)//2
        image=cv2.resize(frame[crop_y:crop_y+crop_h],(w,h),interpolation=cv2.INTER_LANCZOS4)
        # The original source stays untouched except for this localized, low-amplitude reveal.
        if cue <= t < cue+1.04:
            u=progress(t,cue,cue+1.04)
            pos=-180+(w+380)*travel(u)
            beam=np.exp(-((px+.28*(py-h/2)-pos)/147)**2)
            gain=8.5*math.sin(math.pi*u)**1.25
            image=np.clip(image.astype('f4')+beam[...,None]*np.array([.45,.8,1.],dtype='f4')*gain,0,255).astype('u1')
        roi=canvas[y:y+h,x:x+w]
        roi[:]=(roi*(1-mask)+image*mask).astype('u1')

        def ink(a):
            return tuple(color*np.clip(a,0,1))

        cv2.polylines(canvas,[rim],True,ink(.25),1,cv2.LINE_AA)
        for trigger, span, direction in [(-.16,.96,1),(cue,1.04,1),(reverse,.84,-1)]:
            if not trigger<=t<trigger+span:
                continue
            u=progress(t,trigger,trigger+span)
            head=round(280*travel(u))
            strength=(1-u)**.5*(.36+.62*math.sin(math.pi*u))
            for k in range(7):
                segment=np.arange(head-(k+1)*6,head-k*6+1)*direction
                for offset in (18,198):
                    cv2.polylines(canvas,[rim[(segment+offset)%len(rim)]],False,ink(strength*(1-.12*k)),2 if k<3 else 1,cv2.LINE_AA)

        # Word Scope adapted to the exact reciter timing: no CRT layer or competing karaoke captions.
        cy=1128
        spoken=bisect_right(starts,t)-1
        age=t-starts[spoken] if spoken>=0 else 1.
        center=decel(progress(age,0,.43))
        active=max(0,1-age/.51)**1.15
        carrier=np.sin(2*math.pi*(2.6*norm-1.65*t))*(1.1+2.5*envelope)*scope_window
        packet=np.exp(-((norm-center)/.13)**2)*12*active*(.38+.62*envelope)
        carrier+=packet*np.sin(2*math.pi*(5*norm-2.2*t))*scope_window
        pts=np.column_stack((waveform_x, np.rint(cy+carrier).astype('i4'))).astype('i4')
        cv2.polylines(canvas,[pts],False,ink(.32+.27*envelope),1,cv2.LINE_AA)
        for sx in (274,806):
            cv2.circle(canvas,(sx,cy),2,ink(.42),-1,cv2.LINE_AA)
        if active>.06:
            j=round(center*(len(pts)-1))
            cv2.circle(canvas,tuple(pts[j]),2,ink(.58+.37*active),-1,cv2.LINE_AA)

        for a,b in zip(boundaries,boundaries[1:]):
            start=286+round(508*progress(a,boundaries[0],end))+4
            stop=286+round(508*progress(b,boundaries[0],end))-4
            cv2.line(canvas,(start,1469),(stop,1469),ink(.24),2,cv2.LINE_AA)
            if t>=a:
                done=start+round((stop-start)*progress(t,a,b))
                cv2.line(canvas,(start,1469),(done,1469),ink(.62 if t>=b else .94),2,cv2.LINE_AA)

        if index==0:
            opening=canvas.copy()
        fade=travel(progress(t,length-.55,length-1/base.FPS))
        return cv2.addWeighted(canvas,1-fade,opening,fade,0) if fade else canvas

    return draw


if __name__=='__main__':
    base.render(job=JOB,video=VIDEO,poster=SLOT.META/'poster_v3.png',draw_factory=artist,caption_builder=captions,
                source_window=(.72,12.60),cover_time=6.22)
