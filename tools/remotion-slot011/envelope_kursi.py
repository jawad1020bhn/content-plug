#!/usr/bin/env python3
"""Export the 30 fps recitation envelope and the nine waqf caption onsets from the master."""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'clip-desk/scripts'))
from quran_audio_polish import find_bin

ASSET = ROOT / 'assets/quran/013_al-baqarah_2-255_ali-jaber'
PUBLIC = Path(__file__).resolve().parent / 'public'
FPS = 30


def main():
    ff = find_bin('ffmpeg', None)
    master = PUBLIC / 'kursi-master.m4a'
    sr = 44100
    raw = subprocess.check_output([ff, '-v', 'error', '-i', str(master), '-ac', '1',
                                   '-ar', str(sr), '-f', 'f32le', '-'])
    x = np.frombuffer(raw, dtype='<f4')
    hop = sr // FPS
    frames = len(x) // hop
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(frames)])
    env = np.clip(rms / (np.percentile(rms, 92) + 1e-9), 0, 1)
    # light temporal smoothing so the glow breathes instead of flickering
    k = np.ones(3) / 3
    env = np.convolve(env, k, mode='same')
    (ASSET / 'envelope.json').write_text(json.dumps([round(float(v), 4) for v in env]))

    # Silence runs at 10 ms resolution for boundary detection.
    h = sr // 100
    n = len(x) // h
    r = np.array([np.sqrt(np.mean(x[i * h:(i + 1) * h] ** 2)) for i in range(n)])
    low = r < 0.045
    runs = []
    i = 0
    while i < n:
        if low[i]:
            j = i
            while j < n and low[j]:
                j += 1
            runs.append((i / 100, j / 100, (j - i) / 100))
            i = j
        else:
            i += 1
    total = frames / FPS
    first_voice = next((r[1] for r in runs if r[0] < 0.2), 0.4)
    runs = [r for r in runs if r[2] >= 0.10 and r[0] > 0.2 and r[1] < total - 0.4]
    major = [r for r in runs if r[2] >= 0.35]
    boundaries = [r[1] for r in major]
    if len(major) == 6:
        last_start = major[-1][1]
        minor = [r for r in runs if 0.10 <= r[2] < 0.35 and r[0] > last_start]
        boundaries += [r[1] for r in minor][-2:]
    onsets = [first_voice] + boundaries
    if len(onsets) != 9:
        raise SystemExit(f'Expected 9 onsets, detected {len(onsets)}: {onsets}')
    cues = {'fps': FPS, 'frames': frames, 'starts_s': [round(float(o), 3) for o in onsets],
            'method': 'silence-run boundaries (major waqf pauses + final-movement minor breaths)'}
    (ASSET / 'cues.json').write_text(json.dumps(cues, indent=2))
    print(json.dumps(cues))


if __name__ == '__main__':
    main()
