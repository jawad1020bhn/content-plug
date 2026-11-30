# Slot 013 · Al-Baqarah 2:255 (Ayat al-Kursi) · Ali Jaber

- **Recitation:** Sheikh Ali Abdullah Jaber (Hafs Murattal), per-ayah file
  [EveryAyah Ali_Jaber_64kbps 002255](https://everyayah.com/data/Ali_Jaber_64kbps/002255.mp3),
  stored as `recitation_everyayah.mp3` (50.86 s including lead/tail silence; 22.05 kHz stereo,
  64 kbps). The higher-bitrate MP3Quran chapter trim (`recitation_mp3quran.m4a`) was attempted
  twice via GitHub Actions (CDN + server11 mirror) but the large chapter download did not
  complete, so the clean EveryAyah take is the master source — the same source family used by
  slot 011 v4. `prep_source.py` trims the lead/tail silence to
  `jobs/013_al-baqarah_2-255_ali-jaber/recitation_clean.wav` (49.45 s, regenerable intermediate);
  `master_kursi.py` adds a 0.40 s voice-first lead and 0.66 s tail (50.50 s program).
- **Text:** King Fahd Glorious Quran Printing Complex Hafs words,
  [Quran Foundation](https://api.quran.com/api/v4/verses/by_key/2:255?words=true&word_fields=text_qpc_hafs),
  stored in `qf_2-255.json`. English is [Saheeh International](https://quranenc.com/api/v1/translation/aya/english_saheeh/2/255?without_footnotes_symbols=1),
  stored in `saheeh_2-255.json`. Display keeps every word, mark and bracketed gloss; only the
  bare Arabic verse-number suffix is omitted. The nine caption beats split the canonical words
  at the Mushaf waqf marks (ۚ ۖ ۗ); regrouping is asserted to reproduce the text exactly.
- **Timing:** [MP3Quran ayah index](https://www.mp3quran.net/api/v3/ayat_timing?surah=2&read=76)
  gives the 2:255 window (5200.84–5246.18 s) for provenance only. The final caption onsets are
  measured on the actual master by `envelope_kursi.py` (silence-run boundaries: six major waqf
  pauses plus the final movement's two minor breaths), stored in `cues.json`; `edit.json` is
  rebuilt by `node tools/remotion-slot011/build-kursi-edit.mjs`. `envelope.json` is the 30 fps
  recitation envelope that drives the living core.
- **Visuals:** Original procedural celestial atlas / astrolabe drawn in SVG and animated in
  Remotion (`src/Kursi.tsx`, `src/KursiArt.tsx`). Four movements, a shared virtual camera,
  parallax star fields, a counter-rotating rete, an expanding knowledge network, an earth
  horizon, and a closing seal ring. No footage, no generated images, no music, no sound effects.
  Motion vocabulary follows the Tazm moves-200 reference (slow creep, parallax, match-cut rings,
  circle reveal, continuous thread, final pullback).
- **Audio master:** `tools/remotion-slot011/master_kursi.py` — native pace and pitch, clarity EQ,
  gentle RMS compression, a 42 ms-predelay dark stereo room return on the wet only, two-pass
  loudness match to −14.3 LUFS (measured −14.3 LUFS / −2.51 dBTP / LRA 2.5). The picture mux copies
  the master AAC packets without re-encoding.

## Rebuild

From the repo root, run `./setup.sh`. Then:

```sh
cd tools/remotion-slot011
npm ci
npm run prepare-kursi
npm run check
REMOTION_OFFLINE_CHROMIUM=1 npm run render-kursi -- --still   # review stills
REMOTION_OFFLINE_CHROMIUM=1 npm run render-kursi              # full MP4 + cover
cd ../..
.venv/bin/python tools/remotion-slot011/qa-kursi.py
```
