#!/usr/bin/env python3
"""Master the Slot 013 Ayat al-Kursi take without changing its clock or pitch.

A single continuous ayah at native pace. Light clarity EQ, gentle RMS compression and a
short dark stereo room return (predelay on the wet only). Two-pass EBU R128 loudness match.
The dry path stays on the source clock after compensating the denoiser's group delay.
"""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'clip-desk/scripts'))
from quran_audio_polish import build_hall_ir, find_bin, measure

ASSET = ROOT / 'assets/quran/013_al-baqarah_2-255_ali-jaber'
PUBLIC = Path(__file__).resolve().parent / 'public'
LEAD_S = 0.40          # voice-first lead-in
TAIL_S = 0.66          # finishing tail after the last phoneme
TARGET_LUFS = -14.3


def pick_source():
    hi = ASSET / 'recitation_mp3quran.m4a'
    return hi if hi.exists() else ASSET / 'recitation_everyayah.mp3'


def probe_duration(ff, path):
    fp = find_bin('ffprobe', None)
    out = subprocess.check_output([fp, '-v', 'error', '-show_entries', 'format=duration',
                                   '-of', 'default=nw=1:nk=1', str(path)])
    return float(out.strip())


def master(source, output, profile='night'):
    ff = find_bin('ffmpeg', None)
    src_dur = probe_duration(ff, source)
    duration = round((src_dur + LEAD_S + TAIL_S) * 30) / 30.0
    p = dict(denoise=7, shelf=2.6, cut=-2.8, presence=2.2, ratio=2.2, wet=.26)
    if profile == 'raw':
        p = dict(denoise=0, shelf=0, cut=0, presence=0, ratio=1, wet=0)
    output.parent.mkdir(parents=True, exist_ok=True)
    lead_ms = int(LEAD_S * 1000)
    with tempfile.TemporaryDirectory() as work:
        ir = Path(work) / 'night-room.wav'
        build_hall_ir(ir, decay_s=.30, length_s=1.15, predelay_ms=42, damping_hz=2600)
        eq = (f"bass=f=165:t=q:w=.72:g={p['shelf']},"
              f"equalizer=f=420:t=q:w=1.05:g={p['cut']},"
              f"equalizer=f=2700:t=q:w=.95:g={p['presence']}")
        gain = 0.0
        for _ in range(4):
            denoise = f"afftdn=nr={p['denoise']}:nf=-47:gs=6," if p['denoise'] else ''
            comp = (f"acompressor=threshold=.15:ratio={p['ratio']}:attack=19:release=158:knee=3:"
                    f"detection=rms,") if p['ratio'] > 1 else ''
            graph = (
                f"[0:a:0]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,"
                f"highpass=f=68,{denoise}{eq},{comp}"
                f"adelay={lead_ms}|{lead_ms},apad=whole_dur={duration},asplit[dry][send];"
                f"[send][1:a:0]afir=gtype=none,volume={p['wet']}[room];"
                f"[dry][room]amix=inputs=2:normalize=0,volume={gain:.4f}dB,"
                f"aresample=176400,alimiter=limit=.80:attack=5:release=75:level=0:latency=1,"
                f"aresample=44100,atrim=start_sample=1100,asetpts=PTS-STARTPTS,"
                f"apad=whole_dur={duration},afade=t=out:st={duration-1.10:.3f}:d=1.05,"
                f"atrim=duration={duration}[out]"
            )
            subprocess.run([ff, '-v', 'error', '-y', '-i', str(source), '-i', str(ir),
                            '-filter_complex', graph, '-map', '[out]', '-c:a', 'aac', '-b:a', '256k',
                            '-movflags', '+faststart', str(output)], check=True)
            reading = measure(ff, output)
            diff = TARGET_LUFS - reading['lufs']
            if abs(diff) < .10:
                break
            gain += diff
        if reading['peak_dbtp'] > -1.5 or abs(TARGET_LUFS - reading['lufs']) > .25:
            raise RuntimeError(f'Failed mastering targets: {reading}')
    report = {'profile': profile, 'source': str(source.relative_to(ROOT)),
              'source_duration_s': round(src_dur, 3), 'duration_s': duration,
              'frames': int(round(duration * 30)), **reading}
    print(json.dumps(report))
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=None)
    parser.add_argument('--profile', choices=['night', 'raw'], default='night')
    parser.add_argument('--out', type=Path, default=PUBLIC / 'kursi-master.m4a')
    args = parser.parse_args()
    master(args.source or pick_source(), args.out, args.profile)
