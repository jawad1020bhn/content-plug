# Source assets — slot 003 · Al-Kahf 18:107–108 · Sheikh Ali Jaber

Retained output: `outputs/quran-003_al-kahf_18-107-108_ali-jaber_en_1080x1920_v2.mp4`. The original v1 is in Git history.
Post package: `metadata/003_al-kahf_18-107-108_ali-jaber/`

## Recitation

- Reciter: Sheikh Ali Abdullah Jaber (1953–2005), Murattal (Hafs 'an 'Asim).
- Audio source: https://cdn.mp3quran.net/audio/ali-jaber/r1/018.mp3
- Official ayah timing source: https://www.mp3quran.net/api/v3/ayat_timing?surah=18&read=76 (`18:107` 1677480–1689400 ms, `18:108` 1689400–1695840 ms).
- EveryAyah per-ayah reference durations (s): `{"107": 12.069, "108": 6.452}`
- Raw excerpt trim: 1677080–1696240 ms (Surah Al-Kahf 18:107–108).
- Raw trim file: `recitation_raw.m4a` (`df3ac3c4b176d3acaf803af952631e834fa9cefe5692e858f87d36c2fb9a1404`, 468391 bytes).
- ffprobe: `{"programs": [], "stream_groups": [], "streams": [{"codec_name": "aac", "codec_type": "audio", "sample_rate": "44100", "channels": 2, "r_frame_rate": "0/0"}], "format": {"duration": "19.160000", "size": "468391", "bit_rate": "195570"}}`

## Background clip (Pinterest board “K”, candidate 008 — unused until this slot)

- Pin id: e1_AfqPShx2sVLYlij3Z3y3YUURLZUKGojmRCUechmKqAJpT6VFjVHWVw
- Board: https://www.pinterest.com/jawed1025t/k/?invite_code=516f29ecb56e4a40a891ccc8089d146a&sender=1119215082304641687 (Jaqqd / jawed1025t)
- Full clip re-imported from git blob `f3d93cbdb1504e274f2d17f9c91a5b1ebb593ff2` (commit 422b92c177ef5bd40a0761db318d1a7626a553f9, path `assets/al-baqarah-2-152-153/pinterest_candidates/`); full-clip sha256 `0a76d24c454626af2eea3f13367305308edadca226e1f40a913b843641ef2ba4` matches candidates.json.
- Used window: continuous segment starting at 89.0s of the 247.41 s single drone shot, length = audio master duration, stretch 1.0x (no slow-down).
- Scene: cloud/mist-wrapped lush green cliff with waterfall — one continuous shot, 0 scene cuts, no people.
- Color treatment: raw original colors preserved (no color grade).
- Rights: user-supplied board; user stated no licence issue. Clear rights before commercial release.


## v2 — Slot 009 v5 visual treatment

Same 89.0–108.16 s waterfall window, Al-Kahf 18:107–108, Sheikh Ali Jaber audio (copied from v1), and QPC Hafs / Rowwad caption beats. `beats003.json` records the three transitions recovered from the original render. Rowwad footnote markers [56] and [57] remain omitted on-screen, as in v1.

The 860×1106 rounded popup sits at y=121 with the 009 v5 title and caption spacing and subtle effects on black. The crop is lifted slightly rather than pinned to the top, so both cliff and falls stay visible. v1 is unchanged.

Text: [QPC Hafs 18:107](https://api.quran.com/api/v4/verses/by_key/18:107?fields=text_qpc_hafs), [18:108](https://api.quran.com/api/v4/verses/by_key/18:108?fields=text_qpc_hafs); [Rowwad 18:107](https://quranenc.com/en/browse/english_rwwad/18/107), [18:108](https://quranenc.com/en/browse/english_rwwad/18/108).

Rebuild after `./setup.sh`:

```sh
.venv/bin/python tools/renderers/quran_v2/build_slot003_v2.py
```
