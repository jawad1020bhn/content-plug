#!/usr/bin/env python3
"""Build Slot 018 v1: Aal-e-Imran 3:195 · Minshawi · Slot 009 v4 card style.

The recitation and word boundaries come from the staged Quran Foundation ayah file and
QF word segments. The Pinterest clip is picture-only, center-cropped into the familiar
rounded popup, and crossfaded on repeat. Nothing is published by this script.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import subprocess
import time
from pathlib import Path

import cv2
import numpy as np

import build_video_template as card

SLOT = "018_aal-e-imran_3-195_minshawi"
ROOT = card.ROOT
ASSETS = ROOT / "assets" / "quran" / SLOT
JOB = ROOT / "jobs" / SLOT
META = ROOT / "metadata" / SLOT
OUT = ROOT / "outputs" / "quran-018_aal-e-imran_3-195_minshawi_en_1080x1920_v1.mp4"
AUDIO_SOURCE = ASSETS / "recitation_source.mp3"
AUDIO_MASTER = JOB / "recitation_master.m4a"
PIN_SOURCE = ASSETS / "pinterest" / "003_e1_AfqPShwjWVSKSDgINJT68beHzigf6avEykFzAENj4DueWsoVLy8ncw.mp4"
EXPECTED_AUDIO_SHA256 = "3c1b10a6272fb107e217a991d6b515e987f3a5f8b8edff5a03d089f8a3e29bbc"
EXPECTED_PIN_SHA256 = "11a9cd15b4bab817a5ba449108a677babb2ae5f975b8ae48ced9d129617d6263"

# QF source-file duration and whole-ayah word landmarks, seconds on the source clock.
DURATION_S = 64.452063
FPS = 30
TOTAL_FRAMES = int(round(DURATION_S * FPS))
REC_START_S = 0.850
REC_END_S = 63.810
LOOP_MATCH_S = 0.55
BEAT_WORD_RANGES = [(1, 3), (4, 9), (10, 16), (17, 21), (22, 26), (27, 29), (30, 35), (36, 43)]
BEAT_BREAK_AFTER = [None, 3, 4, 2, 3, 2, 2, 3]
BEAT_ENGLISH = [
    "Their Lord responded to them:",
    "“I will never waste the deeds\\Nof any doer among you,",
    "male or female; you are of one\\Nanother [and equal in reward].",
    "Those who migrated and were\\Ndriven out of their homes",
    "and suffered for My sake, and\\Nfought and were killed –",
    "I will surely expiate\\Ntheir sins",
    "and admit them into gardens\\Nunder which rivers flow,",
    "a reward from Allah; with Allah\\Nis the best reward.”",
]

# Render through the same rounded popup, title, captions and progress treatment as Slot 009 v4.
def setup_card() -> None:
    verse = json.loads((ASSETS / "qf_3-195.json").read_text(encoding="utf-8"))["verse"]
    words = [w["text_qpc_hafs"] for w in verse["words"] if w.get("char_type_name") == "word"]
    segments = verse["audio"]["segments"]
    assert verse["audio"]["url"] == "Minshawi/Murattal/mp3/003195.mp3"
    assert len(words) == 43 and len(segments) == 43
    assert segments[0][2] == 850 and segments[-1][3] == 63810

    beats = []
    for i, ((first, last), break_after, english) in enumerate(
        zip(BEAT_WORD_RANGES, BEAT_BREAK_AFTER, BEAT_ENGLISH), start=1
    ):
        start = segments[first - 1][2] / 1000.0
        end = segments[last - 1][3] / 1000.0
        selected = words[first - 1:last]
        if break_after is None:
            arabic = " ".join(selected)
        else:
            arabic = " ".join(selected[:break_after]) + r"\N" + " ".join(selected[break_after:])
        # Keep the QF pause after a phrase with its outgoing caption, then switch on the next word.
        if last < len(segments):
            end = segments[last][2] / 1000.0
        beats.append({"id": i, "ref": "3:195", "start": start, "end": end,
                      "arabic": arabic, "english": english})

    card.BEATS = beats
    card.BEAT_STARTS = [b["start"] for b in beats]
    card.AYAH_SPANS = [("3:195", REC_START_S, REC_END_S)]
    card.DURATION_S = DURATION_S
    card.TOTAL_FRAMES = TOTAL_FRAMES
    card.FPS = FPS
    card.REC_START_S = REC_START_S
    card.REC_END_S = REC_END_S
    card.LOOP_MATCH_S = LOOP_MATCH_S

    card.W, card.H = 1080, 1920
    card.POP_W, card.POP_H, card.POP_X, card.POP_Y, card.POP_R = 860, 1086, 110, 224, 64
    card.CROP_CENTER_Y = 0.50
    card.KEN_BURNS_GROWTH = 0.020
    card.HEADER_TEXT = "Surah Aal-e-Imran"
    card.HEADER_ANCHOR_Y = 250
    card.ARABIC_SIZE = 74
    card.ARABIC_Y, card.ENGLISH_Y = (1395, 1350), (1570, 1480)
    card.REF_Y, card.FILAMENT_Y = 1700, 1770
    card.SHOW_FILAMENT = True
    card.SHOW_MOTES = True
    card.SHOW_OPENING_SWEEP = True
    card.MOTE_SEED = card.GRAIN_SEED = 2026018
    card.BACKGROUND_EFFECTS = None
    card.FOREGROUND_EFFECTS = None

    card.JOB_DIR = JOB
    card.PIN_CLIP = JOB / "looped_pin.mp4"
    card.AUDIO_MASTER = AUDIO_MASTER
    card.ENV_NPY = JOB / "voice_env_30fps.npy"
    card.VISUAL_BASE = JOB / "visual_base.mp4"
    card.ASS_PATH = JOB / "captions.ass"
    card.HEADER_ASS = JOB / "header.ass"
    card.HEADER_PNG = JOB / "header.png"
    card.OUT_MP4 = OUT
    card.FONT_DIR = ROOT / "clip-desk" / "skills" / "quran-subtitles" / "fonts"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def probe(path: Path) -> dict:
    data = subprocess.check_output([
        card.FFPROBE, "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)
    ], text=True)
    return json.loads(data)


def loudnorm_master() -> None:
    """Two-pass EBU R128 master, preserving native duration, pitch and stereo."""
    if sha256(AUDIO_SOURCE) != EXPECTED_AUDIO_SHA256:
        raise RuntimeError("The staged recitation hash changed; refusing to render an unverified source.")
    src_probe = probe(AUDIO_SOURCE)
    src_duration = float(src_probe["format"]["duration"])
    if abs(src_duration - DURATION_S) > 0.002:
        raise RuntimeError(f"Unexpected source duration {src_duration:.6f} s")

    measure = subprocess.run([
        card.FFMPEG, "-hide_banner", "-nostats", "-i", str(AUDIO_SOURCE),
        "-af", "loudnorm=I=-14.3:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"
    ], check=True, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    (JOB / "loudnorm-pass1.log").write_text(measure.stderr, encoding="utf-8")
    matches = re.findall(r'\{\s*"input_i".*?\}', measure.stderr, flags=re.DOTALL)
    if not matches:
        raise RuntimeError("Could not parse first-pass loudnorm measurements")
    stats = json.loads(matches[-1])
    filt = (
        "loudnorm=I=-14.3:TP=-1.5:LRA=11:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true:print_format=summary"
    )
    master = subprocess.run([
        card.FFMPEG, "-hide_banner", "-nostats", "-y", "-i", str(AUDIO_SOURCE),
        "-map", "0:a:0", "-af", filt, "-ar", "44100", "-ac", "2",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", f"{DURATION_S:.6f}", str(AUDIO_MASTER)
    ], check=True, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    (JOB / "loudnorm-pass2.log").write_text(master.stderr, encoding="utf-8")
    out_duration = float(probe(AUDIO_MASTER)["format"]["duration"])
    if abs(out_duration - src_duration) > 0.04:
        raise RuntimeError(f"Loudness master duration drifted: {src_duration:.6f} -> {out_duration:.6f} s")


def prepare_looped_popup() -> None:
    if sha256(PIN_SOURCE) != EXPECTED_PIN_SHA256:
        raise RuntimeError("The selected Pinterest candidate hash changed; refusing to render an unverified source.")
    normalized = JOB / "normalized_pin.mp4"
    reversed_clip = JOB / "reversed_pin.mp4"
    cycle = JOB / "pingpong_cycle.mp4"
    subprocess.run([
        card.FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", str(PIN_SOURCE),
        "-map", "0:v:0", "-an", "-vf", "fps=30,setsar=1", "-c:v", "libx264", "-crf", "16",
        "-pix_fmt", "yuv420p", str(normalized)
    ], check=True)
    cap = cv2.VideoCapture(str(normalized))
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cap.release()
    if n < 30:
        raise RuntimeError(f"Popup source is unexpectedly short ({n} frames)")
    subprocess.run([
        card.FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", str(normalized),
        "-an", "-vf", "reverse", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
        str(reversed_clip)
    ], check=True)
    # Forward + reverse returns to identical endpoint frames, avoiding a ghosted person at each loop.
    subprocess.run([
        card.FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", str(normalized), "-i", str(reversed_clip),
        "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[cycle]", "-map", "[cycle]", "-an",
        "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(cycle)
    ], check=True)
    cycle_frames = int(probe(cycle)["streams"][0].get("nb_frames", "0") or 0)
    if cycle_frames <= 0:
        c = cv2.VideoCapture(str(cycle))
        cycle_frames = int(c.get(cv2.CAP_PROP_FRAME_COUNT))
        c.release()
    repeats = max(1, math.ceil(TOTAL_FRAMES / cycle_frames))
    inputs = ["-i", str(cycle)] * repeats
    labels = "".join(f"[{i}:v]" for i in range(repeats))
    graph = f"{labels}concat=n={repeats}:v=1:a=0[loop]"
    subprocess.run([
        card.FFMPEG, "-hide_banner", "-loglevel", "error", "-y", *inputs,
        "-filter_complex_threads", "2", "-filter_complex", graph,
        "-map", "[loop]", "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
        str(card.PIN_CLIP)
    ], check=True)
    (JOB / "popup-build.txt").write_text(
        f"Normalized frames: {n}\nPing-pong cycle frames: {cycle_frames}\n"
        f"Forward/reverse cycles: {repeats}\n"
        f"Prepared duration: {float(probe(card.PIN_CLIP)['format']['duration']):.6f} s\n"
        "Loop transitions: exact endpoint reversal/return; no crossfade ghosting\n"
        "Source audio: discarded\nColor treatment: none\n", encoding="utf-8")


def make_voice_envelope() -> None:
    target_samples = TOTAL_FRAMES * 1470  # 44.1 kHz / 30 fps
    raw = subprocess.check_output([
        card.FFMPEG, "-hide_banner", "-loglevel", "error", "-i", str(AUDIO_MASTER),
        "-map", "0:a:0", "-ac", "1", "-ar", "44100", "-f", "f32le", "-"
    ])
    pcm = np.frombuffer(raw, dtype=np.float32)
    if len(pcm) < target_samples:
        pcm = np.pad(pcm, (0, target_samples - len(pcm)))
    pcm = pcm[:target_samples].reshape(-1, 1470)
    rms = np.sqrt(np.mean(pcm ** 2, axis=1))
    smoothed = np.zeros_like(rms)
    value = 0.0
    for i, sample in enumerate(rms):
        value += (0.38 if sample > value else 0.14) * (sample - value)
        smoothed[i] = value
    np.save(card.ENV_NPY, np.clip(smoothed / (np.percentile(smoothed, 95) or 1), 0, 1))


def final_video_filter() -> str:
    ass = f"ass=filename={card.ff_escape(card.ASS_PATH)}:fontsdir={card.ff_escape(card.FONT_DIR)}:shaping=1"
    # Exact Slot 009 v4 layout lift: shift the completed 1080x1920 card 80 px upward.
    return f"{ass},format=yuv444p,pad=1080:2000:0:0:color=black,crop=1080:1920:0:80:exact=1"


def render_preview() -> None:
    """Render all eight caption beats + opener to preview PNGs before the full export."""
    JOB.mkdir(parents=True, exist_ok=True)
    card.write_captions_ass()
    scroll_frames = [2, 7, 13, 19, 25]
    beat_frames = [int(round((b["start"] + b["end"]) * 0.5 * FPS)) for b in card.BEATS]
    samples = card.render_visual_base(only_frames=scroll_frames + beat_frames)
    ass_filter = final_video_filter()

    def burn_frame(frame_index: int, label: str) -> np.ndarray:
        t = frame_index / FPS
        raw_png = JOB / f"{label}_raw.png"
        rendered_png = JOB / f"{label}_sub.png"
        cv2.imwrite(str(raw_png), samples[frame_index])
        subprocess.run([
            card.FFMPEG, "-hide_banner", "-loglevel", "error", "-y",
            "-loop", "1", "-framerate", str(FPS), "-i", str(raw_png),
            "-vf", f"setpts=PTS+{t:.6f}/TB,{ass_filter}", "-frames:v", "1", "-update", "1", str(rendered_png)
        ], check=True)
        return cv2.imread(str(rendered_png))

    scroll_images = [burn_frame(f, f"opener_{i}") for i, f in enumerate(scroll_frames)]
    cv2.imwrite(str(JOB / "preview_scroll_strip.png"), np.hstack([
        cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA) for im in scroll_images
    ]))
    beat_images = [burn_frame(f, f"beat_{b['id']}") for b, f in zip(card.BEATS, beat_frames)]
    cv2.imwrite(str(JOB / "preview_reels_20x9_crop.png"), beat_images[-1][:, 62:1018].copy())
    panels = [cv2.resize(im, (360, 640), interpolation=cv2.INTER_AREA) for im in beat_images]
    while len(panels) < 8:
        panels.append(np.zeros((640, 360, 3), dtype=np.uint8))
    grid = np.vstack([np.hstack(panels[i:i + 4]) for i in range(0, len(panels), 4)])
    cv2.imwrite(str(JOB / "preview_beats_grid.png"), grid)
    print("Preflight preview written: preview_scroll_strip.png, preview_beats_grid.png, preview_reels_20x9_crop.png")


def render_final(*, render_visual: bool = True) -> None:
    card.write_captions_ass()
    started = time.time()
    if render_visual:
        card.render_visual_base(only_frames=None)
    elif not card.VISUAL_BASE.is_file():
        raise FileNotFoundError(f"Missing reusable visual base: {card.VISUAL_BASE}")
    subprocess.run([
        card.FFMPEG, "-hide_banner", "-loglevel", "error", "-y",
        "-i", str(card.VISUAL_BASE), "-i", str(AUDIO_MASTER),
        "-map", "0:v:0", "-map", "1:a:0", "-vf", final_video_filter(),
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "copy", "-movflags", "+faststart", str(OUT)
    ], check=True)
    print(f"Rendered {OUT} ({OUT.stat().st_size:,} bytes) in {time.time() - started:.1f} s")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--test-preview", action="store_true", help="create preflight stills only")
    parser.add_argument("--mux-only", action="store_true", help="reuse existing audio and visual intermediates")
    args = parser.parse_args()
    JOB.mkdir(parents=True, exist_ok=True)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    setup_card()
    if args.mux_only:
        if not AUDIO_MASTER.is_file():
            raise FileNotFoundError(f"Missing reusable audio master: {AUDIO_MASTER}")
        render_final(render_visual=False)
        return
    loudnorm_master()
    prepare_looped_popup()
    make_voice_envelope()
    if args.test_preview:
        render_preview()
        return
    render_final()


if __name__ == "__main__":
    main()
