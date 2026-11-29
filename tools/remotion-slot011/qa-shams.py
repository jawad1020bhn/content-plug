#!/usr/bin/env python3
"""Validate the published-format file, copied audio, verse text and rendered caption layout."""
import hashlib
import json
import re
import subprocess

import numpy as np

from master_shams import ASSET, DURATION, PUBLIC, ROOT, find_bin, measure

SLUG = ASSET.name
OUTPUT = ROOT / 'outputs' / f'quran-{SLUG}_en_1080x1920_v1.mp4'


def read(name):
    return json.loads((ASSET / name).read_text())


def main():
    ff = find_bin('ffmpeg', None)
    fp = find_bin('ffprobe', None)

    def ffout(*args):
        return subprocess.check_output([ff, '-v', 'error', *map(str, args)])

    master = PUBLIC / 'shams-master.m4a'
    edit = read('edit.json')
    beats = edit['beats']
    probe = json.loads(subprocess.check_output([fp, '-v', 'error', '-show_streams', '-of', 'json', OUTPUT]))
    v, a = probe['streams']
    assert (v['codec_name'], v['width'], v['height'], v['avg_frame_rate'], int(v['nb_frames'])) == ('h264', 1080, 1920, '30/1', edit['frames'])
    assert a['codec_name'] == 'aac' and a['channels'] == 2 and a['sample_rate'] == '44100'
    assert float(v['duration']) == float(a['duration']) == DURATION
    assert float(v['start_time']) == float(a['start_time']) == 0.0

    def aac_hash(f):
        return ffout('-i', f, '-map', '0:a:0', '-c', 'copy', '-f', 'hash', '-hash', 'sha256', '-').strip()

    assert aac_hash(master) == aac_hash(OUTPUT), 'Final encode changed the approved soundtrack'
    reading = measure(ff, OUTPUT)
    assert abs(reading['lufs'] + 14.2) <= .25 and reading['peak_dbtp'] <= -1.5

    assert [b['n'] for b in beats] == list(range(1,16))
    for beat, ar, en in zip(beats, read('qf_91.json')['verses'], read('rowwad_91.json')['result'], strict=True):
        assert ' '.join(beat['arabic']) == re.sub(r'\s+[٠-٩]+\s*$', '', ar['text_qpc_hafs'])
        assert ' '.join(beat['english']) == re.sub(r'\[\d+\]', '', en['translation'])

    def pcm(f):
        return np.frombuffer(ffout('-i', f, '-map', '0:a:0', '-ac', 1, '-ar', 8000, '-f', 'f32le', '-'), dtype='<f4')

    x, y = pcm(ASSET / '091.mp3'), pcm(OUTPUT)
    clock = []
    for start in [1, 6, 10, 14, 18, 23, 26, 30, 34, 39, 43, 47, 51, 56, 63, 74, 75]:
        n = start*8000
        src, region = x[n:n+4000], y[n-160:n+4160]
        offset = int(np.correlate(region, src, 'valid').argmax())
        lag_ms = (offset-160)/8
        corr = float(np.corrcoef(src, region[offset:offset+4000])[0,1])
        assert abs(lag_ms) <= 1 and corr > .9, f'Dry clock differs at {start}s: {lag_ms} ms ({corr})'
        clock.append([start,lag_ms,round(corr,4)])

    lines = []
    for i,b in enumerate([edit['opening'],*beats]):
        lines.append(b['frame'] + min(30, ((beats[i]['frame'] if i<len(beats) else edit['frames'])-b['frame'])//2))
    filt = '+'.join(f'eq(n\\,{f})' for f in lines)
    raw = ffout('-i',OUTPUT,'-vf',f'select={filt},crop=1080:384:0:1380,format=gray',
                '-an','-fps_mode','vfr','-pix_fmt','gray','-f','rawvideo','-')
    shots = np.frombuffer(raw, dtype=np.uint8).reshape(-1,384,1080)
    assert len(shots)==16
    lefts, bottoms, gaps = [], [], []
    for b, shot in zip([edit['opening'], *beats],shots,strict=True):
        mask = shot>175
        yy, xx = np.where(mask)
        assert len(yy)>100, f'Caption missing: {b["n"]}'
        lefts.append(int(min(xx.min(),1079-xx.max())))
        bottoms.append(int(yy.max())+1380)
        rows = np.unique(yy)
        # A divider is intentionally dimmer than the caption threshold.
        ary = 8+round((54*2 if b['n']==14 else 60 if b['n']==13 else 70)*1.11)
        diffs=np.diff(rows)
        middle=np.where((rows[:-1]>ary-16) & (rows[1:]<ary+61))[0]
        assert len(middle)>0
        split=int(middle[diffs[middle].argmax()])+1
        aa,en=rows[:split],rows[split:]
        assert len(aa)>7 and len(en)>7, f'Missing caption block: {b["n"]}'
        gap=int(en.min()-aa.max()-1)
        gaps.append(gap)
    assert min(lefts)>=75 and max(bottoms)<1745 and min(gaps)>=10, (lefts,bottoms,gaps)
    print(json.dumps({'file':str(OUTPUT.relative_to(ROOT)), 'frames':edit['frames'], 'duration_s':DURATION,
        'bytes':OUTPUT.stat().st_size,'sha256':hashlib.file_digest(OUTPUT.open('rb'),'sha256').hexdigest(),
        'audio':reading, 'exact_master_aac_copy':True, 'canonical_ayahs':len(beats),
        'waveform_source_checks_s_ms_r':clock, 'min_caption_side_clearance_px':min(lefts),
        'lowest_caption_row_px':max(bottoms), 'min_arabic_english_gap_px':min(gaps)},indent=2))


if __name__ == '__main__':
    main()
