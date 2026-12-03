#!/usr/bin/env python3
"""Master the continuous Slot 012 take without changing its clock or pitch."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'clip-desk/scripts'))
from quran_audio_polish import build_hall_ir, find_bin, measure

ASSET = ROOT / 'assets/quran/012_ash-shams_91-1-15_ali-jaber'
PUBLIC = Path(__file__).resolve().parent / 'public'
DURATION = 77.4
PROFILES = {
    'warm': dict(denoise=6, shelf=2, cut=-2.4, presence=1.9, ratio=2, wet=.22),
    'deep': dict(denoise=9, shelf=3.5, cut=-3.3, presence=2.6, ratio=2.5, wet=.32),
}


def master(profile, output):
    ff = find_bin('ffmpeg', None)
    source = ASSET / '091.mp3'
    p = PROFILES[profile]
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as work:
        ir = Path(work) / 'paper-hall.wav'
        build_hall_ir(ir, decay_s=.32, length_s=1.25, predelay_ms=39, damping_hz=2550)
        equalization = (f"bass=f=165:t=q:w=.72:g={p['shelf']},"
                        f"equalizer=f=420:t=q:w=1.05:g={p['cut']},"
                        f"equalizer=f=2700:t=q:w=.95:g={p['presence']}")
        gain = 0.
        for _ in range(3):
            graph = (
                f"[0:a:0]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,"
                f"highpass=f=68,afftdn=nr={p['denoise']}:nf=-47:gs=6,{equalization},"
                f"acompressor=threshold=.15:ratio={p['ratio']}:attack=19:release=158:knee=3:"
                f"detection=rms,apad=whole_dur={DURATION},asplit[dry][send];"
                f"[send][1:a:0]afir=gtype=none,volume={p['wet']}[room];"
                f"[dry][room]amix=inputs=2:normalize=0,volume={gain:.4f}dB,"
                f"aresample=176400,alimiter=limit=.80:attack=5:release=75:level=0:latency=1,"
                # FFT denoising adds 1100 samples at 44.1 kHz; compensate on the output clock.
                f"aresample=44100,atrim=start_sample=1100,asetpts=PTS-STARTPTS,apad=whole_dur={DURATION},afade=t=out:st=76.15:d=1.15,atrim=duration={DURATION}[out]"
            )
            subprocess.run([ff, '-v', 'error', '-y', '-i', str(source), '-i', str(ir),
                            '-filter_complex', graph, '-map', '[out]', '-c:a', 'aac', '-b:a', '256k',
                            '-movflags', '+faststart', str(output)], check=True)
            reading = measure(ff, output)
            diff = -14.2 - reading['lufs']
            if abs(diff) < .12:
                break
            gain += diff
        if reading['peak_dbtp'] > -1.5 or abs(-14.2 - reading['lufs']) > .25:
            raise RuntimeError(f'Failed mastering targets: {reading}')
        print(json.dumps({'profile':profile, **reading}))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--profile', choices=PROFILES, default='deep')
    parser.add_argument('--out', type=Path, default=PUBLIC / 'shams-master.m4a')
    args = parser.parse_args()
    master(args.profile, args.out)
