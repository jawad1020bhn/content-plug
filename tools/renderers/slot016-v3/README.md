# Slot 016 v3 · A Route of Care

Ad-Duha 93:6–11, Sheikh Yasser Al-Dosari. A new **Lemo Opuscar Tabletop App Flythrough**
(`desktop-flythrough`) film, replacing the disliked v2 visual treatment. Six original paper-interface
cards form one route; an abstract amber voxel seed travels from refuge through guidance, provision,
care, welcome and gratitude. No people, sacred figures, brands, real-app screens, footage or external
images are used.

| Layer | Tool | Owns |
|---|---|---|
| Picture and English subtitle | `film/index.html` + Lemo Opuscar `core/render` | Portrait tabletop set, six card scenes, continuous camera and verbatim Saheeh International captions |
| Arabic and verse references | `quran_subtitles.py` / libass | Canonical QPC Hafs and `[93:6]`–`[93:11]`, complex shaping enabled; no glyph-split animation |
| Audio | Existing mastered `recitation.m4a`, stream copy | Sole programme audio; decoded PCM is verified unchanged |
| QC | `qa.py`, `qa_page.mjs`, Lemo `readcheck.mjs` | Container/decode, audio, blank/freeze/hold, scripture/caption sources, subtitle fit, Arabic ink and review images |

## Rebuild

```bash
./setup.sh
bash plug-ins/install.sh --runtime
tools/renderers/slot016-v3/render.sh
# use --force to rebuild an existing silent picture
# tools/renderers/slot016-v3/render.sh --force
.venv/bin/python tools/renderers/slot016-v3/qa.py
```

The render exports 1011 frames at 30 fps (33.70 s) in a 1080×1920 H.264 container. The available
CPU-only WebGL runtime renders the 3D scene at 720×1280 before scaling it to the output canvas; the
HTML English subtitles and libass Arabic/reference layer remain at 1080×1920. The existing 33.68 s
mastered recitation is muxed without retiming or re-mastering. The picture starts 0.80 s before the
recitation; the wide closing composition resolves at 32.20 s and its final frame is held through the
33.70 s container, including the 0.02 s mux tail. The six caption boundaries come from the verified
QF timing file; English subtitles are in the page, and libass owns Arabic plus references.

Regenerable source data, silent picture, events, render intermediates and logs live in ignored
`jobs/016_ad-duha_93-6-11_yasser-ad-dussary_v3/`. The canonical MP4 is
`outputs/quran-016_ad-duha_93-6-11_yasser-ad-dussary_en_1080x1920_v3.mp4`.

## Files

- `film/TREATMENT.md` — selected structure, shot plan, timing, sound and QA requirements.
- `film/index.html`, `film/src/` — original Slot 016 v3 implementation using Lemo's reusable technical engine.
- `film/fonts/` — bundled DejaVu Sans and Sans Mono for the paper interfaces, with their redistribution license.
- `build_data.py` — regenerates the exact Slot 016 Quran/timing/translation inputs.
- `render.sh` — read-check, silent picture render, Arabic/reference composite and unchanged audio mux.
- `qa.py` / `qa_page.mjs` — final content, render and audio QA.

The package remains **awaiting approval** and `published: false`. Merging this replacement does not
approve or publish the video. Posting still requires explicit user approval.
