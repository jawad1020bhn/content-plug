#!/usr/bin/env python3
"""Render Az-Zumar 39:53, including the standalone mercy-hook cover."""
import argparse
import json
import subprocess

import numpy as np

import build_video_template as card
from card_atmosphere import atmosphere

SLOT = '010_az-zumar_39-53_minshawi'
ASSETS = card.ROOT / 'assets' / 'quran' / SLOT
META = card.ROOT / 'metadata' / SLOT
FRAMES = 750
SHIFT_Y = 103


def output(version):
    return card.ROOT / 'outputs' / f'quran-{SLOT}_en_1080x1920_v{version}.mp4'


def ffmpeg(*args):
    subprocess.run([card.FFMPEG, '-v', 'error', '-y', *map(str, args)], check=True)


def ass_filter(path):
    return (f'ass=filename={card.ff_escape(path)}:fontsdir={card.ff_escape(card.FONT_DIR)}:shaping=1,'
            f'format=yuv444p,pad=1080:{1920 + SHIFT_Y}:0:0:color=black,crop=1080:1920:0:{SHIFT_Y}:exact=1')


def prepare_v2_clip(source, job):
    """Fill the audio runtime with the single replacement source, without a hard loop cut."""
    normalized = job / 'normalized_pin.mp4'
    ffmpeg('-i', source, '-map', '0:v:0', '-an', '-t', '25', '-vf', 'fps=30,setsar=1',
           '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', normalized)
    probe = json.loads(subprocess.check_output([card.FFPROBE, '-v', 'error', '-select_streams', 'v:0',
                                                '-show_entries', 'stream=nb_frames', '-of', 'json', str(normalized)]))
    n = int(probe['streams'][0]['nb_frames'])
    if n < 30:
        raise ValueError('Expected at least one second of replacement footage')
    fade = 12
    repeats = max(1, round((FRAMES-fade)/(n-fade)))
    if repeats == 1:
        return normalized
    clip = job / 'looped_pin.mp4'
    links = []
    left = '0:v'
    for i in range(1, repeats):
        right = f'v{i}'
        links.append(f'[{left}][{i}:v]xfade=duration=0.4:offset={i*(n-fade)/30:.6f}[{right}]')
        left = right
    ffmpeg(*(['-i', normalized]*repeats), '-filter_complex_threads', '2', '-filter_complex', ';'.join(links),
           '-map', f'[{left}]', '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', clip)
    print(f'Popup source: {n/30:.2f}s, {repeats} passes with 0.4s dissolves', flush=True)
    return clip


def configure(beat_map, job, clip, crop_center):
    card.BEATS = beat_map['beats']
    card.BEAT_STARTS = [b['start'] for b in card.BEATS]
    card.REC_START_S, card.REC_END_S = card.BEATS[0]['start'], card.BEATS[-1]['end']
    card.AYAH_SPANS = [('39:53', card.REC_START_S, card.REC_END_S)]
    card.TOTAL_FRAMES = FRAMES
    card.DURATION_S = FRAMES / card.FPS
    card.HEADER_TEXT = 'Surah Az-Zumar'
    card.HEADER_ANCHOR_Y = 228
    card.POP_W, card.POP_H, card.POP_X, card.POP_Y, card.POP_R = 860, 1106, 110, 224, 64
    card.CROP_CENTER_Y = crop_center
    card.ARABIC_SIZE = 80
    card.ARABIC_Y, card.ENGLISH_Y = (1435, 1390), (1610, 1520)
    card.REF_Y, card.FILAMENT_Y = 1740, 1810
    card.KEN_BURNS_GROWTH = .020
    card.MOTE_SEED = card.GRAIN_SEED = 2026010
    card.BACKGROUND_EFFECTS = atmosphere()
    card.PIN_CLIP = clip
    card.VISUAL_BASE = job / 'visual_base.mp4'
    card.ASS_PATH = job / 'captions.ass'
    card.HEADER_ASS = job / 'header.ass'
    card.HEADER_PNG = job / 'header.png'
    card.ENV_NPY = job / 'env.npy'


def make_cover(job, version):
    # Use an uncaptioned frame; the cover is editorial, not spliced into the recitation.
    cover = job / 'cover.ass'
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
           '-frames:v', '1', '-update', '1', META / ('poster.png' if version == 1 else 'poster_v2.png'))


def render(version):
    job = card.ROOT / 'jobs' / (SLOT if version == 1 else f'{SLOT}_v2')
    job.mkdir(parents=True, exist_ok=True)
    META.mkdir(parents=True, exist_ok=True)
    beat_map = json.loads((ASSETS / 'beats010.json').read_text())
    if version == 1:
        clip = ASSETS / 'pinterest' / 'board-k-010_21p5-42p6.mp4'
        if not clip.is_file():
            raise FileNotFoundError('Slot 010 v1 footage is archived in Git history; use --version 2 or restore the original clip.')
        crop_center = .48
        voice = job / 'voice.m4a'
        # Remove only lead silence and pad the tail; no gain, time stretch, or effects.
        ffmpeg('-ss', beat_map['lead_trim_s'], '-i', ASSETS / '039053.mp3',
               '-af', 'apad=whole_dur=25,atrim=duration=25', '-c:a', 'aac', '-b:a', '192k', voice)
    else:
        (source,) = (ASSETS / 'pinterest').glob('010_v2_pin_*.mp4')
        clip = prepare_v2_clip(source, job)
        crop_center = .375
        # Stream-copy the approved recitation including its packet timing.
        voice = output(2) if output(2).is_file() else output(1)
    configure(beat_map, job, clip, crop_center)
    pcm = subprocess.check_output([card.FFMPEG, '-v', 'error', '-i', str(voice), '-map', '0:a:0', '-ac', '1',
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
    destination = output(version)
    temp = job / destination.name
    ffmpeg('-i', card.VISUAL_BASE, '-i', voice, '-map', '0:v:0', '-map', '1:a:0',
           '-vf', ass_filter(card.ASS_PATH), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium',
           '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', temp)
    temp.replace(destination)
    make_cover(job, version)
    print(output(version), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--version', type=int, choices=(1, 2), default=2)
    render(parser.parse_args().version)
