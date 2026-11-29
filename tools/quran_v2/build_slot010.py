#!/usr/bin/env python3
"""Render Az-Zumar 39:53, including the standalone mercy-hook cover."""
import json
import subprocess

import numpy as np

import build_video_template as card
from card_atmosphere import atmosphere

SLOT = '010_az-zumar_39-53_minshawi'
ASSETS = card.ROOT / 'assets' / 'quran' / SLOT
JOB = card.ROOT / 'jobs' / SLOT
META = card.ROOT / 'metadata' / SLOT
OUTPUT = card.ROOT / 'outputs' / f'quran-{SLOT}_en_1080x1920_v1.mp4'
FRAMES = 750
SHIFT_Y = 103


def ffmpeg(*args):
    subprocess.run([card.FFMPEG, '-v', 'error', '-y', *map(str, args)], check=True)


def ass_filter(path):
    return (f'ass=filename={card.ff_escape(path)}:fontsdir={card.ff_escape(card.FONT_DIR)}:shaping=1,'
            f'format=yuv444p,pad=1080:{1920 + SHIFT_Y}:0:0:color=black,crop=1080:1920:0:{SHIFT_Y}:exact=1')


def configure(beat_map):
    card.BEATS = beat_map['beats']
    card.BEAT_STARTS = [b['start'] for b in card.BEATS]
    card.REC_START_S, card.REC_END_S = card.BEATS[0]['start'], card.BEATS[-1]['end']
    card.AYAH_SPANS = [('39:53', card.REC_START_S, card.REC_END_S)]
    card.TOTAL_FRAMES = FRAMES
    card.DURATION_S = FRAMES / card.FPS
    card.HEADER_TEXT = 'Surah Az-Zumar'
    card.HEADER_ANCHOR_Y = 228
    card.POP_W, card.POP_H, card.POP_X, card.POP_Y, card.POP_R = 860, 1106, 110, 224, 64
    card.CROP_CENTER_Y = .48
    card.ARABIC_SIZE = 80
    card.ARABIC_Y, card.ENGLISH_Y = (1435, 1390), (1610, 1520)
    card.REF_Y, card.FILAMENT_Y = 1740, 1810
    card.KEN_BURNS_GROWTH = .020
    card.MOTE_SEED = card.GRAIN_SEED = 2026010
    card.BACKGROUND_EFFECTS = atmosphere()
    card.PIN_CLIP = ASSETS / 'pinterest' / 'board-k-010_21p5-42p6.mp4'
    card.VISUAL_BASE = JOB / 'visual_base.mp4'
    card.ASS_PATH = JOB / 'captions.ass'
    card.HEADER_ASS = JOB / 'header.ass'
    card.HEADER_PNG = JOB / 'header.png'
    card.ENV_NPY = JOB / 'env.npy'


def make_cover():
    # Use an uncaptioned frame; the cover is editorial, not spliced into the recitation.
    cover = JOB / 'cover.ass'
    styles = card.ASS_PATH.read_text().split('[Events]', 1)[0]
    styles = styles.replace('Uthmanic Script,80,', 'Uthmanic Script,90,')
    cover.write_text(styles + '''[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
''' + '\n'.join([
        r'Dialogue: 1,0:00:00.00,0:00:01.00,Arabic,,0,0,0,,{\an5\pos(540,1415)}' + card.BEATS[1]['arabic'].rstrip('ۚ'),
        r'Dialogue: 1,0:00:00.00,0:00:01.00,English,,0,0,0,,{\an5\pos(540,1540)\fs68}Do not despair of Allah’s mercy',
        r'Dialogue: 1,0:00:00.00,0:00:01.00,Ref,,0,0,0,,{\an5\pos(540,1715)}[39:53]',
        '',
    ]), encoding='utf-8')
    ffmpeg('-ss', '3.00', '-i', card.VISUAL_BASE, '-vf', ass_filter(cover),
           '-frames:v', '1', '-update', '1', META / 'poster.png')


def render():
    JOB.mkdir(parents=True, exist_ok=True)
    META.mkdir(parents=True, exist_ok=True)
    beat_map = json.loads((ASSETS / 'beats010.json').read_text())
    configure(beat_map)
    voice = JOB / 'voice.m4a'
    # Remove only lead silence and pad the tail; no gain, time stretch, or effects.
    ffmpeg('-ss', beat_map['lead_trim_s'], '-i', ASSETS / '039053.mp3',
           '-af', 'apad=whole_dur=25,atrim=duration=25', '-c:a', 'aac', '-b:a', '192k', voice)
    pcm = subprocess.check_output([card.FFMPEG, '-v', 'error', '-i', str(voice), '-ac', '1',
                                   '-ar', '44100', '-f', 'f32le', '-'])
    samples = np.frombuffer(pcm, dtype=np.float32)[:FRAMES*1470].reshape(FRAMES, 1470)
    rms = np.sqrt(np.mean(samples**2, axis=1))
    smooth = np.empty_like(rms)
    value = 0.0
    for i, level in enumerate(rms):
        value += (.38 if level > value else .14) * (level - value)
        smooth[i] = value
    np.save(card.ENV_NPY, np.clip(smooth/(np.percentile(smooth, 95) or 1), 0, 1))
    card.write_captions_ass()
    card.render_visual_base()
    ffmpeg('-i', card.VISUAL_BASE, '-i', voice, '-map', '0:v:0', '-map', '1:a:0',
           '-vf', ass_filter(card.ASS_PATH), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium',
           '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', OUTPUT)
    make_cover()
    print(OUTPUT, flush=True)


if __name__ == '__main__':
    render()
