# Slot 016 · The Quiet Dawn

Ad-Duha 93:6–11, Sheikh Yasser Al-Dosari. A 33.68 s, 1080×1920/30 fps film with **no footage**:
an original procedural night-to-dawn world, MotionMaxxing English typography, and libass QPC Arabic.

| Layer | Tool | Owns |
|---|---|---|
| Picture | MotionSmith / Framewright (`framewright/world.js`) | Continuous procedural valley, shelter/path/sun motifs, film grain, resolved end hold |
| Typography | MotionMaxxing (`stage_film.py` → `motion.js`) | Whole-word English `softLand` entrances, gold emphasis, per-beat rules, the 93:11 light bloom |
| Master | HyperFrames (`stage_film.py` → `index.html`) | One 33.68 s clock, the frame-805 match cut into a tighter final framing, silent picture render |
| Arabic + refs | `quran_subtitles.py` / libass | Canonical QPC Hafs and `[93:6]`–`[93:11]`, `shaping=1`; no letter-split animation |
| Audio | `quran_audio_polish.py` + FFmpeg stream copy | Native-pace recitation, −14.6 LUFS, −3.8 dBTP; no music or scene sound |

## Rebuild

```bash
./setup.sh                              # once per sandbox
bash plug-ins/install.sh --runtime      # once per sandbox
tools/renderers/slot016/render.sh       # reuses an existing picture render
tools/renderers/slot016/render.sh --force   # re-render everything
```

The script writes regenerable files to `jobs/016_ad-duha_93-6-11_yasser-ad-dussary/`,
the mastered recitation to `assets/quran/016_ad-duha_93-6-11_yasser-ad-dussary/`,
and the final MP4 to `outputs/`.

## Per-slot constants

- `framewright/data.js` — canvas, fps, and the 33.68 s duration.
- `framewright/world.js` — palette, camera, dune seeds, motif timing, and the 32.4 s motion freeze.
- `stage_film.py` — English line wraps, caption box (`top:1228px`), bloom, and the 805/206-frame match cut.
- `build_data.py` — QPC Hafs words, Saheeh International wording, and the QF 97/93 → film-time map.

## QA evidence

`metadata/016_ad-duha_93-6-11_yasser-ad-dussary/qa.json` records the measured gates:
G0/G2/G5 pass, 1.30 s end hold, verbatim overflow-free English (Playwright DOM), Arabic/reference
ink bounds, and the measured frame-805 match cut. `look.py`'s final-shot heuristic misses the
same-world match cut; the cut itself is verified by a 12.79 mean-luma delta at frame 805.

Human review of the Arabic and translation is required before posting. Nothing is uploaded automatically.