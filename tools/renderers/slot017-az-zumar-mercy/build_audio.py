#!/usr/bin/env python3
"""Assemble Arena VO chunks, original shamisen/koto score, rain, and paper/wood foley."""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

ROOT = Path(__file__).resolve().parents[3]
PROJECT = Path(__file__).resolve().parent
FILM = PROJECT / "film"
AUDIO = FILM / "audio"
JOB = ROOT / "jobs" / "017_az-zumar-mercy"
VOICE_DIR = JOB / "voice"
LIB = ROOT / "plug-ins" / "lemo-opuscar"
sys.path.insert(0, str(LIB / "core" / "audio"))
import sfx  # noqa: E402
import pluck  # noqa: E402

SR = sfx.SR
BPM = 72
BAR = 4 * 60 / BPM
DUR = 16 * BAR
LEAD = 0.18
CAPTION_TAIL = 0.60
TRANSITION_GAP = 0.08
MA_AFTER = {"02-address", "08-interpretations"}
READING_HOLD_AFTER = {"04-forgiveness": 3.4}  # unhurried verse-card hold; score and ambience continue


def smooth_edge(x: np.ndarray, n: int) -> np.ndarray:
    if len(x) < 2 * n or n <= 0:
        return x
    y = x.copy()
    y[:n] *= np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    y[-n:] *= np.linspace(1.0, 0.0, n, endpoint=True, dtype=np.float32)
    return y


def load_voice(path: Path) -> tuple[np.ndarray, dict]:
    if not path.exists():
        raise FileNotFoundError(f"Missing Arena speech clip: {path}\nRe-run the matching generate_speech line from film/script.json.")
    x, rate = sf.read(path, dtype="float32", always_2d=False)
    if x.ndim == 2:
        x = x.mean(axis=1)
    if rate != SR:
        from math import gcd
        g = gcd(SR, rate)
        x = resample_poly(x, SR // g, rate // g).astype(np.float32)
    # Trim only low-level edge silence while keeping natural consonant/breath tails.
    window = max(1, int(SR * 0.01))
    power = x.astype(np.float64) ** 2
    rms = np.sqrt(np.convolve(power, np.ones(window) / window, mode="valid"))
    threshold = max(float(rms.max()) * 0.008, 0.00035)
    active = np.flatnonzero(rms > threshold)
    if len(active):
        left = max(0, int(active[0]) - int(0.055 * SR))
        right = min(len(x), int(active[-1]) + window + int(0.12 * SR))
        x = x[left:right]
    # Match phrase-to-phrase level, then retain a generous peak margin.
    rms_level = float(np.sqrt(np.mean(x.astype(np.float64) ** 2)))
    peak = float(np.max(np.abs(x)))
    target = 10 ** (-19.5 / 20)
    gain = min(target / max(rms_level, 1e-7), 0.76 / max(peak, 1e-7))
    x = (x * gain).astype(np.float32)
    x = smooth_edge(x, int(0.006 * SR))
    report = {
        "source": str(path.relative_to(ROOT)),
        "sample_rate": SR,
        "duration_s": round(len(x) / SR, 4),
        "trimmed_rms_dbfs": round(20 * math.log10(max(rms_level, 1e-8)), 2),
        "gain_db": round(20 * math.log10(max(gain, 1e-8)), 2),
        "peak_after_gain_dbfs": round(20 * math.log10(max(float(np.max(np.abs(x))), 1e-8)), 2),
    }
    return x, report


def add_mono(dst: np.ndarray, x: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.0) -> None:
    sfx.add(dst, x.astype(np.float32, copy=False), at, gain=gain, pan=pan)


def voice_loudness_gain(n: int, cues: list[dict], extra: float = 0.0) -> np.ndarray:
    """Soft duck for music/ambience around each spoken phrase."""
    g = np.ones(n, dtype=np.float32)
    fade = int(0.14 * SR)
    for c in cues:
        a = max(0, int(c["voice_start"] * SR))
        b = min(n, int(c["voice_end"] * SR))
        if b <= a:
            continue
        lo, hi = max(0, a - fade), min(n, b + fade)
        if a > lo:
            g[lo:a] = np.minimum(g[lo:a], np.linspace(1.0, 10 ** (-8 / 20), a - lo, dtype=np.float32))
        g[a:b] = np.minimum(g[a:b], 10 ** (-8 / 20))
        if hi > b:
            g[b:hi] = np.minimum(g[b:hi], np.linspace(10 ** (-8 / 20), 1.0, hi - b, dtype=np.float32))
    if extra:
        g *= extra
    return g


def make_music(n: int, cues: list[dict]) -> np.ndarray:
    music = np.zeros((n, 2), dtype=np.float32)
    # A new, sparse D-yō pentatonic motif. The middle gathers to a faster pulse;
    # it thins and resolves rather than building to a cinematic hit.
    pitches = ["D3", "A3", "G3", "E3", "A3", "D4", "B3", "G3", "E3", "A3", "D4", "B3", "G3", "E3", "A3", "D3"]
    for bar, pitch in enumerate(pitches):
        t = bar * BAR + 0.05
        vel = 0.52 if bar < 5 else (0.58 if bar < 11 else 0.44)
        note = pluck.pluck("shamisen", pitch, 0.28, vel=vel, t60=1.25, damp=0.18, noise=0.05)
        add_mono(music, note, t, gain=0.105, pan=-0.12)
        # Koto answers only on alternate bars so the motif has room to breathe.
        if bar in {1, 3, 5, 7, 9, 11, 13, 15}:
            kp = ["A4", "E4", "G4", "B4"][((bar // 2) + 1) % 4]
            reply = pluck.pluck("koto", kp, 0.2, vel=0.38, t60=1.3, damp=0.34, noise=0.015)
            add_mono(music, reply, t + 1.63, gain=0.075, pan=0.16)
        # A restrained subdivision in the gathering section (bars 6–10).
        if 5 <= bar <= 9:
            alt = ["E4", "G4", "A4", "B3", "G4"][bar - 5]
            pulse = pluck.pluck("shamisen", alt, 0.12, vel=0.33, t60=0.55, damp=0.25, noise=0.03)
            add_mono(music, pulse, t + 2.48, gain=0.06, pan=0.05)
    music *= voice_loudness_gain(n, cues)[:, None]
    return music


def make_rain(n: int, cues: list[dict]) -> np.ndarray:
    rng = np.random.default_rng(17017)
    raw = rng.standard_normal(n).astype(np.float32)
    sos = butter(3, [1700, 8200], btype="bandpass", fs=SR, output="sos")
    rain = sosfilt(sos, raw).astype(np.float32)
    rain /= max(float(np.sqrt(np.mean(rain * rain))), 1e-6)
    t = np.arange(n, dtype=np.float32) / SR
    wash = (0.72 + 0.12 * np.sin(2 * np.pi * t / 6.8) + 0.08 * np.sin(2 * np.pi * t / 2.3)).astype(np.float32)
    rain *= 0.0085 * wash
    stereo = np.column_stack((rain, np.roll(rain, int(0.003 * SR)))).astype(np.float32)
    stereo *= voice_loudness_gain(n, cues, extra=0.78)[:, None]
    # Small, sparse raindrops; no thunder or heavy impact.
    for when in np.arange(0.4, DUR - 0.2, 0.83):
        if rng.random() < 0.31:
            d = 0.025 + rng.random() * 0.035
            count = int(d * SR)
            drop = rng.standard_normal(count).astype(np.float32)
            drop = sosfilt(butter(2, [2400, 9000], btype="bandpass", fs=SR, output="sos"), drop)
            env = np.exp(-np.arange(count, dtype=np.float32) / (0.008 * SR))
            drop *= env * (0.0025 + rng.random() * 0.0015)
            add_mono(stereo, drop, float(when), gain=1.0, pan=float(rng.uniform(-0.7, 0.7)))
    return stereo


def make_foley(n: int, cues: list[dict], ma: list[dict], end_card_start: float) -> np.ndarray:
    fx = np.zeros((n, 2), dtype=np.float32)
    rng = np.random.default_rng(710)
    # Baren rub as the Arabic text lands: filtered paper noise with slow circular modulation.
    verse_at = cues[2]["voice_start"]
    d = 0.62
    count = int(d * SR)
    noise = rng.standard_normal(count).astype(np.float32)
    rub = sosfilt(butter(3, [500, 7600], btype="bandpass", fs=SR, output="sos"), noise)
    tt = np.arange(count, dtype=np.float32) / SR
    rub *= (0.55 + 0.45 * np.sin(2 * np.pi * 8.5 * tt) ** 2) * np.sin(np.pi * tt / d) ** 2
    add_mono(fx, rub, verse_at - 0.12, gain=0.006, pan=-0.08)
    # Quiet scroll slides, entering before each visual transition.
    for line_id in ("05-guardrail", "09-scope"):
        c = next(c for c in cues if c["id"] == line_id)
        d = 0.46
        count = int(d * SR)
        nse = rng.standard_normal(count).astype(np.float32)
        slide = sosfilt(butter(2, [180, 1900], btype="bandpass", fs=SR, output="sos"), nse)
        e = np.sin(np.pi * np.arange(count, dtype=np.float32) / max(count, 1)) ** 2
        add_mono(fx, slide * e, c["voice_start"] - 0.15, gain=0.004, pan=0.12)
    # One dry wood/ink seal stamp on the final reference, soft and short.
    stamp_at = end_card_start + 0.18
    th = sfx.thump(v=0.65, f=115)[: int(0.18 * SR)]
    tap = sfx.clack(pitch=1.1, v=0.34)
    add_mono(fx, th, stamp_at, gain=0.035, pan=0.0)
    add_mono(fx, tap, stamp_at + 0.012, gain=0.024, pan=0.0)
    return fx


def srt_time(value: float) -> str:
    ms = int(round(value * 1000))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, milli = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{milli:03d}"


def main() -> None:
    AUDIO.mkdir(parents=True, exist_ok=True)
    JOB.mkdir(parents=True, exist_ok=True)
    script = json.loads((FILM / "script.json").read_text(encoding="utf-8"))
    n = int(round(DUR * SR))
    voice = np.zeros(n, dtype=np.float32)
    cues: list[dict] = []
    gains: list[dict] = []
    cursor = LEAD
    for line in script["lines"]:
        path = VOICE_DIR / f"{line['id']}.wav"
        clip, report = load_voice(path)
        start = cursor
        end = start + len(clip) / SR
        cap_end = max(end + CAPTION_TAIL, start + 1.8)
        i0 = int(round(start * SR))
        i1 = min(n, i0 + len(clip))
        voice[i0:i1] += clip[: i1 - i0]
        cue = {
            "id": line["id"],
            "text": line["subtitle"],
            "voice_start": round(start, 4),
            "voice_end": round(end, 4),
            "caption_start": round(start, 4),
            "caption_end": round(cap_end, 4),
        }
        cues.append(cue)
        gains.append(report)
        pause = 0.35 if line["id"] in MA_AFTER else 0.0
        reading_hold = READING_HOLD_AFTER.get(line["id"], 0.0)
        cursor = cap_end + TRANSITION_GAP + pause + reading_hold
    end_card_start = DUR - 5.0
    ma = []
    for cue in cues:
        if cue["id"] in MA_AFTER:
            a = cue["caption_end"] + TRANSITION_GAP
            ma.append({"start": round(a, 4), "end": round(a + 0.35, 4), "after": cue["id"]})
    reading_holds = []
    for previous, following in zip(cues, cues[1:]):
        hold = following["voice_start"] - previous["caption_end"]
        if hold > 0.75:
            reading_holds.append({
                "after": previous["id"],
                "start": previous["caption_end"],
                "end": following["voice_start"],
                "duration_s": round(hold, 4),
                "audio_note": "score and ambience continue; not a ma silence",
            })
    # The last caption/audio line must fit inside the 16-bar picture.
    if cues[-1]["caption_end"] > end_card_start - 0.2:
        raise RuntimeError(f"VO/caption tail reaches {cues[-1]['caption_end']:.2f}s, too close to the end card at {end_card_start:.2f}s")

    music = make_music(n, cues)
    rain = make_rain(n, cues)
    fx = make_foley(n, cues, ma, end_card_start)
    # The two ma windows are complete digital silence in every non-voice layer.
    for silence in ma:
        a, b = int(silence["start"] * SR), int(silence["end"] * SR)
        music[a:b] = 0
        rain[a:b] = 0
        fx[a:b] = 0
    stereo_voice = np.column_stack((voice, voice)).astype(np.float32) * np.float32(0.7071)
    mix = stereo_voice + music + rain + fx
    peak = float(np.max(np.abs(mix)))
    if peak > 0.92:
        mix *= np.float32(0.92 / peak)

    voice_path = AUDIO / "voiceover.wav"
    sf.write(voice_path, voice, SR, subtype="PCM_16")
    sf.write(JOB / "mix.wav", mix, SR, subtype="PCM_24")

    srt_lines = []
    for idx, cue in enumerate(cues, 1):
        srt_lines.extend([str(idx), f"{srt_time(cue['caption_start'])} --> {srt_time(cue['caption_end'])}", cue["text"], ""])
    (AUDIO / "captions.srt").write_text("\n".join(srt_lines), encoding="utf-8")
    timing = {
        "duration_s": round(DUR, 6),
        "fps": 24,
        "bpm": BPM,
        "bars": 16,
        "bar_s": round(BAR, 6),
        "end_card_start": round(end_card_start, 4),
        "cues": cues,
        "ma_silences": ma,
        "reading_holds": reading_holds,
        "voice_gain_report": gains,
        "mix_report": {
            "sample_rate": SR,
            "channels": 2,
            "mix_peak_dbfs_before_loudnorm": round(20 * math.log10(max(float(np.max(np.abs(mix))), 1e-8)), 2),
            "voice_peak_dbfs": round(20 * math.log10(max(float(np.max(np.abs(voice))), 1e-8)), 2),
            "voice_rms_dbfs": round(20 * math.log10(max(float(np.sqrt(np.mean(voice * voice))), 1e-8)), 2),
            "source_clips": len(cues),
            "voice_track": str(voice_path.relative_to(ROOT)),
            "mixed_track": str((JOB / "mix.wav").relative_to(ROOT)),
            "music": "original physical-model shamisen and koto; no sampled or borrowed melody",
            "foley": "procedural rain, baren, scroll slide, and soft wood/ink seal",
        },
    }
    (AUDIO / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (JOB / "audio_report.json").write_text(json.dumps(timing["mix_report"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Voiceover: {voice_path} ({len(voice)/SR:.2f}s, peak {timing['mix_report']['voice_peak_dbfs']:.2f} dBFS)")
    print(f"Mix stem: {JOB/'mix.wav'} ({DUR:.2f}s, pre-master peak {timing['mix_report']['mix_peak_dbfs_before_loudnorm']:.2f} dBFS)")
    print("Cue intervals:")
    for c in cues:
        print(f"  {c['id']:24s} voice {c['voice_start']:6.2f}–{c['voice_end']:6.2f}  caption until {c['caption_end']:6.2f}")
    print("Ma silences:", ", ".join(f"{m['start']:.2f}–{m['end']:.2f}s" for m in ma))


if __name__ == "__main__":
    main()
