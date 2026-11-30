#!/usr/bin/env python3
"""Validate the Slot 013 deliverable: format, copied audio, canonical text, caption layout."""
import hashlib
import json
import re
import subprocess

import numpy as np

from master_kursi import ASSET, PUBLIC, ROOT, find_bin, measure

SLUG = ASSET.name
OUTPUT = ROOT / 'outputs' / f'quran-{SLUG}_en_1080x1920_v1.mp4'


def read(name):
    return json.loads((ASSET / name).read_text())


def main():
    ff = find_bin('ffmpeg', None)
    fp = find_bin('ffprobe', None)

    def ffout(*args):
        return subprocess.check_output([ff, '-v', 'error', *map(str, args)])

    master = PUBLIC / 'kursi-master.m4a'
    edit = read('edit.json')
    beats = edit['beats']
    frames = edit['frames']
    duration = frames / 30
    probe = json.loads(subprocess.check_output([fp, '-v', 'error', '-show_streams', '-of', 'json', OUTPUT]))
    v, a = probe['streams']
    assert (v['codec_name'], v['width'], v['height'], v['avg_frame_rate'], int(v['nb_frames'])) == ('h264', 1080, 1920, '30/1', frames)
    assert a['codec_name'] == 'aac' and a['channels'] == 2 and a['sample_rate'] == '44100'
    assert abs(float(v['duration']) - duration) < 0.05 and abs(float(a['duration']) - duration) < 0.05

    def aac_hash(f):
        return ffout('-i', f, '-map', '0:a:0', '-c', 'copy', '-f', 'hash', '-hash', 'sha256', '-').strip()

    assert aac_hash(master) == aac_hash(OUTPUT), 'Final encode changed the approved soundtrack'
    reading = measure(ff, OUTPUT)
    assert abs(reading['lufs'] + 14.3) <= .25 and reading['peak_dbtp'] <= -1.5

    # Canonical text integrity.
    words = [w['text_qpc_hafs'] for w in read('qf_2-255.json')['verse']['words'] if w['char_type_name'] == 'word']
    assert ' '.join(' '.join(b['arabic']) for b in beats) == ' '.join(words)
    translation = re.sub(r'\[\d+\]', '', read('saheeh_2-255.json')['result']['translation'])
    assert ' '.join(' '.join(b['english']) for b in beats) == translation

    # Caption layout from the final MP4 (one frame per beat).
    lines = [b['frame'] + min(24, ((beats[i + 1]['frame'] if i + 1 < len(beats) else frames) - b['frame']) // 2)
             for i, b in enumerate(beats)]
    filt = '+'.join(f'eq(n\\,{f})' for f in lines)
    raw = ffout('-i', OUTPUT, '-vf', f'select={filt},crop=1080:420:0:1330,format=gray',
                '-an', '-fps_mode', 'vfr', '-pix_fmt', 'gray', '-f', 'rawvideo', '-')
    shots = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 420, 1080)
    assert len(shots) == len(beats)
    lefts, bottoms, gaps = [], [], []
    for b, shot in zip(beats, shots, strict=True):
        mask = shot > 175
        yy, xx = np.where(mask)
        assert len(yy) > 100, f'Caption missing: {b["n"]}'
        lefts.append(int(min(xx.min(), 1079 - xx.max())))
        bottoms.append(int(yy.max()) + 1330)
        rows = np.unique(yy)
        diffs = np.diff(rows)
        split = int(np.argmax(diffs)) + 1
        aa, en = rows[:split], rows[split:]
        assert len(aa) > 5 and len(en) > 5, f'Missing caption block: {b["n"]}'
        gaps.append(int(en.min() - aa.max() - 1))
    assert min(lefts) >= 60 and max(bottoms) < 1780 and min(gaps) >= 6, (lefts, bottoms, gaps)

    report = {'file': str(OUTPUT.relative_to(ROOT)), 'frames': frames, 'duration_s': duration,
              'bytes': OUTPUT.stat().st_size,
              'sha256': hashlib.file_digest(OUTPUT.open('rb'), 'sha256').hexdigest(),
              'audio': reading, 'exact_master_aac_copy': True, 'canonical_beats': len(beats),
              'min_caption_side_clearance_px': min(lefts), 'lowest_caption_row_px': max(bottoms),
              'min_arabic_english_gap_px': min(gaps)}
    meta = ROOT / 'metadata' / SLUG
    meta.mkdir(parents=True, exist_ok=True)
    (meta / 'qa_v1.json').write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
