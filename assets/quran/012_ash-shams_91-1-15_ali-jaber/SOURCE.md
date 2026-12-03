# Slot 012 · Ash-Shams 91:1–15 · Ali Jaber

- **Recitation:** Sheikh Ali Abdullah Jaber (Hafs Murattal), [MP3Quran chapter 091](https://cdn.mp3quran.net/audio/ali-jaber/r1/091.mp3). `091.mp3` is the full continuous chapter including the opening basmalah and the natural closing tail; SHA-256 `20663dbe28490c903fa2b76283ba97048d6ad3aa337c58b411de9324880b88cc`. Attached cover art was not used.
- **Text:** King Fahd Glorious Quran Printing Complex Hafs text, [Quran Foundation](https://api.quran.com/api/v4/verses/by_chapter/91?fields=text_qpc_hafs&per_page=50), stored in `qf_91.json`. English is [Rowwad Translation Center](https://quranenc.com/api/v1/translation/sura/english_rwwad/91), stored in `rowwad_91.json`. Display removes only the source's bare Arabic verse-number suffixes and English numeric footnote markers. It retains the words, Arabic marks, punctuation and English bracketed glosses. The display has a separate ayah index. The basmalah is displayed separately, not counted as an ayah of this surah.
- **Timing:** [MP3Quran table](https://www.mp3quran.net/api/v3/ayat_timing?surah=91&read=76) supplies the initial index, not the final caption timecodes. `alignment.json` records normalized waveform matches against all 15 numbered [EveryAyah Ali Jaber files](https://everyayah.com/data/Ali_Jaber_64kbps/) and the [alternate MP3Quran mirror](https://server11.mp3quran.net/a_jbr/091.mp3). Rows are `[reference window start, chapter window start, correlation]` at 8 kHz mono, using 0.50 s windows. Each ayah gives multiple >.90 matches at the same offset. `cues.json` places display changes at observed onsets on the actual continuous take; `edit.json` is rebuilt by `node tools/renderers/remotion/build-shams-edit.mjs`.
- **Visuals:** Original woodcut-inspired procedural illustration, not stock/Pinterest footage. Three paper-fold transitions connect celestial oaths, sky and earth, the soul, and Thamūd. Drawn in SVG and animated in Remotion. Motion-20 references informed the aperture, staggered reveal, and final pullback. No generative voice, music, or sound effects.
- **Audio master:** `tools/renderers/remotion/master_shams.py` contains the two compared profiles and loudness/true-peak checks. The selected `deep` profile preserves the continuous take at native pace and pitch. A 39 ms predelay applies only to the synthetic stereo room return; the dry path stays on the source clock after compensating for denoising latency. The 77.40 s program includes a short finishing tail.

## Rebuild

From the repo root, run `./setup.sh`. Then:

```sh
cd tools/renderers/remotion
npm ci
node build-shams-edit.mjs
npm run prepare-shams
npm run check
npm run render-shams
cd ../..
.venv/bin/python tools/renderers/remotion/qa-shams.py
```

Use `REMOTION_OFFLINE_CHROMIUM=1 npm run render-shams` if the standard Remotion browser cannot be downloaded on Linux x64. For the still proof set, append `-- --still`.
