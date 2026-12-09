# Slot 016 v2 · A Page of Mercy

Ad-Duha 93:6–11, Sheikh Yasser Al-Dosari. A new **Lemo Opuscar Tablet Sketch Explainer**
(`ipad-sketch`) creative: one cream canvas fills with six original pencil-and-colour drawings,
then resolves to the whole page. It reuses Slot 016's mastered recitation, canonical QPC Hafs
words, Saheeh International translation and QF verse timing. It does **not** reuse the rejected
*The Quiet Dawn* dawn-world treatment.

| Layer | Tool | Owns |
|---|---|---|
| Picture | Lemo Opuscar `core/render` + `film/index.html` | Pencil grain, off-register colour blocks, page camera, stylus, handwritten labels, paper-chip English subtitles |
| Arabic + refs | `quran_subtitles.py` / libass | Canonical QPC Hafs and `[93:6]`–`[93:11]`, `shaping=1`; no glyph-split animation |
| Audio | Existing mastered `recitation.m4a`, stream copy | The only programme audio; native pitch/pace and exact decoded PCM preserved |
| QC | `qa.py`, `qa_page.mjs`, Lemo `readcheck.mjs` | Container/decode, blank frames, freeze/end hold, caption text and layout, Arabic ink, loudness, poster/contact sheet |

## Rebuild

```bash
./setup.sh                              # once per sandbox, if needed
bash plug-ins/install.sh --runtime      # once per sandbox, if needed
tools/renderers/slot016-v2/render.sh    # reuses an existing silent Lemo picture
tools/renderers/slot016-v2/render.sh --force
plug-ins/lemo-opuscar/.venv/bin/python tools/renderers/slot016-v2/qa.py
```

The render uses 1011 frames at 30 fps (33.70 s), matching Slot 016 v1's container. The
33.68 s recitation is not padded, retimed or re-mastered. `render.sh` expects the local Lemo
Chromium installed by `plug-ins/install.sh --runtime`; it exports `PLAYWRIGHT_CHROME` and puts
the repo's ffmpeg on `PATH`.

## Files

- `film/TREATMENT.md` — the chosen page structure and shot plan.
- `film/index.html` — original Slot 016 v2 drawing timeline and subtitle layout.
- `film/glyphs.json`, `film/fonts/` — Caveat handwriting skeletons and OFL fonts.
- `build_data.py` — copies the exact canonical Slot 016 inputs into the ignored v2 job.
- `prepare_ass.py` — changes only libass style colours for dark-on-cream legibility.
- `qa.py` / `qa_page.mjs` — final technical/content QC and review assets.

Regenerable picture, ASS, events and raw QA inputs live in the ignored
`jobs/016_ad-duha_93-6-11_yasser-ad-dussary_v2/`. The finished MP4 is
`outputs/quran-016_ad-duha_93-6-11_yasser-ad-dussary_en_1080x1920_v2.mp4`.

Human review of the Arabic and translation is required. Nothing is uploaded or published
without explicit user approval.
