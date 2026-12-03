# Slot 014 · Al-Baqarah 2:261 · Ali Jaber

- **Footage:** a fresh scout of the public [Pinterest board K by jawed1025t](https://www.pinterest.com/jawed1025t/k/) surfaced this single windblown grain-field shot. Selected by exact BoardFeed media ID `e1_AfqPShx76aUT1qQuwjeMtXVvpCUnQ2N0oqLTI4hF-lGNEFUx7BHLBg` (item 11 in this scout, **not** historical candidate 011). `pinterest/board-k.mp4` is the best available 360×640 H.264 rendition, 30 fps, 30.233 s; SHA-256 `34689dcdebf29768882f20e2426b508d03afddde9e1fccd9d5a44d3a537dc363`. One continuous 0.65–28.65 s window with the original colors and a picture-only 0.57 s return to the opening frame. No clip audio. Original creator and reuse rights not verified.
- **Recitation:** Sheikh Ali Abdullah Jaber (Hafs Murattal), [EveryAyah 002261](https://everyayah.com/data/Ali_Jaber_64kbps/002261.mp3). Source `002261.mp3`, SHA-256 `51181206d00042dc60745bfe91dc12d10d19940ded830afafabd72449aab5f71`. The master takes 0.34–27.60 s; measured voice onset ~0.43 s and last syllable/tail ~27.07 s on the source clock. Whole ayah, native pace and pitch, with 0.25 s added lead-in and no words re-edited or repeated. Source MP3Quran alternate take is not used.
- **Text:** QPC Hafs and Saheeh International (resource 20) from [Quran Foundation](https://api.quran.com/api/v4/verses/by_key/2:261?fields=text_qpc_hafs&translations=20). `edit.json` splits at five phrases and keeps exact wording and punctuation, removing only the separately displayed Arabic ayah numeral. Voice pauses and an approximate cepstral alignment to a [word-timed Shuraim reference](https://api.quran.com/api/v4/chapter_recitations/10/2?segments=true) help place editorial caption boundaries; this reference is not mixed into the audio.
- **Treatment:** Slot 011 v2–style glass popup over black, staggered captions, phrase emphasis, and an icon rail moving from giving to a sprout, grain, and multiplication. The source retains both original recitation pauses. Enhanced with a warmth shelf, corrective midrange EQ, moderate compression, calibrated loudness, and a short stereo room send. No music or effects other than voice mastering.

Rebuild from the repository root after `./setup.sh`:

```sh
.venv/bin/python tools/renderers/quran_v2/build_slot014.py
```
