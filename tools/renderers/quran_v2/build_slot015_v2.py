#!/usr/bin/env python3
"""Render the Instagram cut of Slot 015 directly from the pin and approved AAC."""
from __future__ import annotations

from bisect import bisect_right
import json
import math
import subprocess

import cv2
import numpy as np

import build_slot015 as slot
from build_slot011 import ffmpeg, perimeter, progress
from build_slot011_v2 import ease

card = slot.card
W, H, FPS = 1080, 1920, 30
X, Y, FW, FH, R = 110, 303, 860, 780, 54
JOB = card.ROOT / 'jobs' / (slot.SLUG + '_v2')
VIDEO = slot.VIDEO.with_name(slot.VIDEO.name.replace('_v1', '_v2'))
COLORS = np.array([[211,224,181],[158,223,255],[226,211,162],
                   [212,196,164],[159,193,239]], dtype=float)


def captions(beats, length, path):
    lines = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1080', 'PlayResY: 1920',
             'ScaledBorderAndShadow: yes', 'WrapStyle: 2', '', '[V4+ Styles]',
             'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
             'Style: Arabic,KFGQPC HAFS Uthmanic Script,86,&H00F0F4F5,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1',
             'Style: English,Cormorant Garamond Light,60,&H00E8ECEF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1',
             'Style: Title,Cormorant Garamond Light,70,&H00EEF2F5,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1',
             'Style: Label,Cormorant Garamond Light,42,&H00BCC4C4,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,1,0,1,0,0,5,0,0,0,1',
             '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']

    def event(start, end, style, body):
        lines.append(f'Dialogue: 0,{card.ass_time(start)},{card.ass_time(end)},{style},,0,0,0,,{body}')

    event(0,length,'Title',r'{\pos(540,245)}Into the light')
    event(0,length,'Label',r'{\pos(540,1514)}Al-Baqarah  2:257')
    wraps = {
        1: r'He brings them out from\Ndarknesses into the light.',
        3: r'They take them out of\Nthe light into darknesses.',
    }
    for i, b in enumerate(beats):
        # Preview the first phrase with the opening image; the remaining phrases follow the recitation.
        start = b['start'] if i else 0.
        en_start = start + (.06 if i else .033)
        fade_out = 145 if i==len(beats)-1 else 70
        event(start,b['end'],'Arabic',fr'{{\move(540,1237,540,1229,0,160)\fad(130,{fade_out})}}'+b['arabic'])
        when = max(0, round((b['emphasis_at']-en_start)*1000))
        color = ''.join(f'{round(c):02X}' for c in COLORS[i])
        highlight = fr'{{\t({when},{when+240},\1c&H{color}&)}}{b["emphasis"]}{{\1c&HE8ECEF&}}'
        english = wraps.get(i,b['english'])
        assert english.replace(r'\N',' ') == b['english'].replace(r'\N',' ')
        body = english.replace(b['emphasis'],highlight,1)
        event(en_start,b['end'],'English',fr'{{\move(540,1391,540,1383,0,190)\fad(150,{fade_out})}}'+body)
    path.write_text('\n'.join(lines)+'\n')


def artist(beats):
    starts = [b['start'] for b in beats]
    end = beats[-1]['end']
    contour = perimeter(X-9,Y-9,X+FW+9,Y+FH+9,R+9)
    mask = card.rounded_mask(FW,FH,R)[...,None]
    # Soft practical lighting outside the footage only; changing intensity doesn't grade the pin.
    xx,yy = np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    wash = np.exp(-(((xx-540)/540)**2+((yy-714)/690)**2)*1.55)[...,None]
    backdrops=[np.clip(wash*(tone*.075)+[8,7,7],0,255).astype(np.uint8) for tone in COLORS]
    track_edges = [286] + [286+round(508*progress(t,starts[0],end)) for t in starts[1:]] + [794]
    loop = None

    def draw(index, frame, envelope, length):
        nonlocal loop
        t = index / FPS
        beat = max(0,bisect_right(starts,t)-1)
        at = starts[beat]
        u = ease(progress(t,at,at+.46)) if beat else 1.
        before = max(0,beat-1)
        hue = COLORS[before]*(1-u)+COLORS[beat]*u
        canvas = cv2.addWeighted(backdrops[before],1-u,backdrops[beat],u,0)

        def ink(strength):
            return tuple(hue*np.clip(strength,0,1))

        sh,sw = frame.shape[:2]
        crop_h = round(sw*FH/FW)
        crop_y = (sh-crop_h)//2
        picture = cv2.resize(frame[crop_y:crop_y+crop_h],(FW,FH),interpolation=cv2.INTER_LANCZOS4)
        roi = canvas[Y:Y+FH,X:X+FW]
        roi[:] = (roi*(1.-mask)+picture*mask).astype(np.uint8)

        cv2.polylines(canvas,[contour],True,ink(.28),1,cv2.LINE_AA)
        # Short, tapered edge reflections, rather than an effect pass over the video.
        for mark,duration,span,reversed_ in [(0.,.88,42,False)] + [
                (b['emphasis_at'],.74,56 if i==1 else 27,i in (2,3)) for i,b in enumerate(beats)]:
            dt=t-mark
            if not 0 <= dt < duration:
                continue
            p=dt/duration
            power=(.40+.60*math.sin(math.pi*p)**.65)*(1-ease(progress(p,.67,1.)))
            head=round(69+132*ease(p))
            for k in range(7):
                ids=np.arange(head-(k+1)*span//7,head-k*span//7+1)
                for side in [0,180]:
                    points=contour[((-ids if reversed_ else ids)+side)%len(contour)]
                    cv2.polylines(canvas,[points],False,ink(power*(1-k*.121)),2 if k<2 else 1,cv2.LINE_AA)

        # One glyph at a time. Paths draw from the cue; a light ring reacts to the voice envelope.
        cx,cy=540,1129
        v = ease(progress(t,at,at+.44)) if beat else ease(progress(t,-.04,.42))
        cv2.circle(canvas,(cx,cy),28,ink(.43+.18*envelope),1,cv2.LINE_AA)
        if v<1 and beat:
            cv2.circle(canvas,(cx,cy),28+round(17*v),ink(.35*(1-v)),1,cv2.LINE_AA)
        slot.glyph(canvas,beats[beat]['stage'],cx,cy,ink(.29),1.)
        slot.glyph(canvas,beats[beat]['stage'],cx,cy,ink(.94),v)
        arm=130+round(22*v)
        for facing in (-1,1):
            cv2.line(canvas,(cx+facing*47,cy),(cx+facing*arm,cy),ink(.26),1,cv2.LINE_AA)
            cv2.circle(canvas,(cx+facing*arm,cy),2,ink(.49),-1,cv2.LINE_AA)

        # Retention cue: five time-weighted segments, with no count or large overlay.
        tip = 286+round(508*progress(t,starts[0],end))
        for i,(a,b) in enumerate(zip(track_edges,track_edges[1:])):
            a+=4; b-=4
            cv2.line(canvas,(a,1469),(b,1469),ink(.37 if i==beat else .22),2,cv2.LINE_AA)
            if tip>a:
                cv2.line(canvas,(a,1469),(min(tip,b),1469),ink(.85 if i==beat else .56),2,cv2.LINE_AA)
            if a<=tip<=b and i==beat:
                cv2.circle(canvas,(tip,1469),3,ink(.94),-1,cv2.LINE_AA)

        # Blend to the same frame after the last word. Persistent typography is composited later.
        if index==0:
            loop=canvas.copy()
        weight=ease(progress(t,length-.55,length-1/FPS))
        if weight>0:
            canvas=cv2.addWeighted(canvas,1-weight,loop,weight,0)
        return canvas

    return draw


def render(*, job=JOB, video=VIDEO, poster=None, draw_factory=artist, caption_builder=captions,
           source_window=(.72, 12.60), cover_time=5.98):
    job.mkdir(parents=True,exist_ok=True)
    edit=json.loads((slot.ASSET/'edit.json').read_text())
    slot.validate(edit)
    length=edit['duration_s']
    total=round(length*FPS)
    # The retained v2 contains the original AAC; a fresh rebuild can master the source instead.
    donor = VIDEO if VIDEO.is_file() else slot.VIDEO
    if not donor.is_file():
        slot.JOB.mkdir(parents=True,exist_ok=True)
        donor = slot.master(edit,edit['master_profile'],slot.prepare_dry(edit))
    pcm=subprocess.check_output([card.FFMPEG,'-v','error','-i',donor,'-map','0:a:0',
                                 '-ac','1','-ar','9000','-f','f32le','-'])
    samples=np.frombuffer(pcm,dtype='f4')
    rms=np.sqrt(np.mean(np.pad(samples[:total*300],(0,max(0,total*300-len(samples)))).reshape(total,300)**2,axis=1))
    rms=np.convolve(rms,np.ones(5)/5,mode='same')
    env=np.clip(rms/(np.percentile(rms,95) or 1),0,1)
    ass=job/'captions.ass'
    caption_builder(edit['beats'],length,ass)
    overlay=f'ass=filename={card.ff_escape(ass)}:fontsdir={card.ff_escape(card.FONT_DIR)}:shaping=1'
    cv2.setNumThreads(2)
    cap=cv2.VideoCapture(str(slot.ASSET/'pinterest'/'requested.mp4'))
    fps=cap.get(cv2.CAP_PROP_FPS)
    if not cap.isOpened() or fps<=0:
        raise RuntimeError('Unable to decode native pin')
    # Get to the landscape earlier, then play the single shot continuously.
    # Nearest real frame preserves textures without interpolated ghosting.
    first,last=(round(t*fps) for t in source_window)
    cap.set(cv2.CAP_PROP_POS_FRAMES,first)
    decoded=first-1
    draw=draw_factory(edit['beats'])
    temp=job/video.name
    cmd=[card.FFMPEG,'-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-video_size',f'{W}x{H}',
         '-framerate',str(FPS),'-i','pipe:0','-i',str(donor),'-map','0:v:0','-map','1:a:0',
         '-vf',overlay,'-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p',
         '-c:a','copy','-movflags','+faststart',str(temp)]
    try:
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
            try:
                for i in range(total):
                    t=i/FPS
                    u=progress(t,0,length-.57)
                    src=first+round((last-first)*(.86*u+.14*(1-math.exp(-5*u))/(1-math.exp(-5))))
                    while decoded<src:
                        ok, frame=cap.read()
                        if not ok:
                            raise RuntimeError(f'Unable to read pin frame {decoded+1}')
                        decoded+=1
                    proc.stdin.write(draw(i,frame,env[i],length).tobytes())
                    if i%240==0:
                        print(f'Frame {i}/{total}',flush=True)
            finally:
                proc.stdin.close()
            if proc.wait():
                raise RuntimeError('V2 encode failed')
    finally:
        cap.release()
    temp.replace(video)
    ffmpeg('-ss',cover_time,'-i',video,'-frames:v',1,'-update',1,poster or slot.META/'poster_v2.png')
    print(video,flush=True)


if __name__=='__main__':
    render()
