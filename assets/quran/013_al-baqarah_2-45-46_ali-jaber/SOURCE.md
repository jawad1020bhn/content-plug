# Slot 013 · Al-Baqarah 2:45–46 · Ali Jaber

- **Footage:** [exact supplied shortlink](https://pin.it/37RKs4yp4), resolved to [Pinterest pin 1119214944936149221](https://www.pinterest.com/pin/1119214944936149221/). `pinterest/requested.mp4` is the 736×414, 30 fps, 12-second video-only HLS rendition, SHA-256 `d7a10794bdf328f2a8c2f83240ec9d803b6d8eb108672ebd62ac67b57825e6ff`. The window 0.10–11.90 s shows the sunset, cloud bank, and waves throughout. It's cropped into the reference 860×992 rounded window and slowed to the cut; the voice is not retimed. No added clip grading, no clip audio. Original creator/reuse rights not independently verified.
- **Recitation:** Sheikh Ali Abdullah Jaber, Hafs Murattal, [MP3Quran chapter 002](https://cdn.mp3quran.net/audio/ali-jaber/r1/002.mp3). The source pack contains the lossless decoded 701–726 s excerpt, `chapter_701-726.flac`. The master uses 703.72–723.11 s on the chapter clock, as one section with no internal cuts. [MP3Quran's ayah timing index](https://www.mp3quran.net/api/v3/ayat_timing?surah=2&read=76) was checked against the source waveform; the per-ayah EveryAyah files were comparison material for caption phrasing, not concatenated into the master. Caption and highlight cues in `edit.json` are editorial estimates for this take.
- **Captions:** Quran Foundation `qf_2-45.json` and `qf_2-46.json`, QPC Hafs and Saheeh International (resource 20). Only the verse-number suffixes are omitted from the displayed Arabic; positions move into the separate ayah reference. Translation wording is unchanged, with line breaks added. Four cards: patience and prayer; humility; meeting their Lord; the return.
- **Treatment:** Uses Slot 011 v2's card renderer and geometry: black surround, softly lit rounded window, phrase icon rail, slight stagger on caption entrances, timed emphasis, and a final 0.57 s picture-only match dissolve. The soundtrack uses corrective EQ, moderate compression, measured loudness trim, peak control, and a subtle short dark stereo return. No music, pitch shift, pacing change, or scene sound.

Rebuild from repository root after `./setup.sh`:

```sh
.venv/bin/python tools/renderers/quran_v2/build_slot013.py
```
