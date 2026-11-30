#!/usr/bin/env python3
"""Trim the leading/trailing silence of the chosen recitation to a clean working source."""
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'clip-desk/scripts'))
from quran_audio_polish import find_bin

ASSET = ROOT / 'assets/quran/013_al-baqarah_2-255_ali-jaber'


def main():
    ff = find_bin('ffmpeg', None)
    hi = ASSET / 'recitation_mp3quran.m4a'
    src = hi if hi.exists() and hi.stat().st_size > 5000 else ASSET / 'recitation_everyayah.mp3'
    log = subprocess.run([ff, '-i', str(src), '-af', 'silencedetect=noise=-40dB:d=0.15',
                          '-f', 'null', '-'], capture_output=True, text=True).stderr
    starts = [float(m) for m in re.findall(r'silence_start: ([\d.]+)', log)]
    ends = [float(m) for m in re.findall(r'silence_end: ([\d.]+)', log)]
    dur = float(subprocess.check_output([find_bin('ffprobe', None), '-v', 'error',
        '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(src)]).strip())
    lead = ends[0] if starts and starts[0] < 0.05 else 0.0
    tail = starts[-1] if starts and dur - starts[-1] < 1.5 else dur
    a, b = max(0.0, lead - 0.02), min(dur, tail + 0.02)
    job = ROOT / 'jobs' / ASSET.name
    job.mkdir(parents=True, exist_ok=True)
    out = job / 'recitation_clean.wav'
    subprocess.run([ff, '-v', 'error', '-y', '-i', str(src), '-af',
                    f'atrim=start={a:.3f}:end={b:.3f},aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo',
                    str(out)], check=True)
    print(json.dumps({'source': src.name, 'trim_start': round(a, 3), 'trim_end': round(b, 3),
                      'clean_duration': round(b - a, 3)}))


if __name__ == '__main__':
    main()
