# MotionSmith MCP — full extraction

Everything the MotionSmith MCP server hands an agent, pulled to disk on 2026-12-02.

- **Server:** `https://motionsmith.miftahul.com/api/mcp` (remote HTTP, OAuth, global in OpenCode)
- **Engine:** `motion-video-director` **v3.8.1**
- **Plan:** Pro, unlimited videos, period ends 2026-12-28
- **Tools:** 16, namespace `motionsmith`
- **Size:** 139 files, ~3.6 MB

```
motionsmith-extract/
├── INDEX.md                    ← you are here
├── engine/
│   ├── SKILL.md                ← the engine instructions (what start_project returns)
│   ├── setup-checklist.md      ← the computer setup checklist (get_setup)
│   ├── guides-list.md          ← the guide map the instructions announce
│   └── bundle/                 ← the local helper bundle (get_scripts), 31 files
├── guides/
│   ├── reference/              ← 18 engine guides
│   └── framewright/            ← 4 engine guides
├── styles/
│   └── kinetic-edit/
│       ├── _main.md            ← the whole get_style() payload (42 KB)
│       ├── techniques/         ← 11 technique notes + INDEX.md
│       └── assets/             ← fonts, lib, measured cases (18 files)
├── effects/                    ← one file per effect recipe (get_effect)
└── catalog/
    ├── tools-catalog.md        ← all 16 MCP tools, signatures
    ├── list-engines.md
    ├── list-styles.md
    ├── list-effects.md         ← 46 effect recipes, described
    ├── list-assets.md          ← 149 font/resource packs
    └── account-status.md
```

---

## 1. `engine/` — the framework itself

`SKILL.md` is the single most important file. It is what `start_project()` returns: the whole operating procedure for making a video — which engine was picked and why, the required reading order, the gates (setup → project folder → plan → taste → storyboard → build → render → check), the file layout a project must have, and the rules about never skipping verification.

`guides-list.md` is the guide table out of that same payload: the list of files to read, and at which step each one must be read.

`bundle/` is the engine's local helper code, the thing `get_scripts()` gives you a download link for. It is the actual machinery, not documentation:

| Path | What it is |
|---|---|
| `scripts/preflight.py` | checks Node, FFmpeg, Chromium, Python, models before a build |
| `scripts/create_env.py`, `normalize_env.py` | build the per-project Python venv |
| `scripts/preview.mjs` | renders a single frame / short preview |
| `scripts/analyze_ref.py` | reference-video analysis (cuts, motion, strips) |
| `scripts/audio_tag.py`, `audio_inventory.py`, `setup_audio_models.py` | sound tagging and library inventory |
| `scripts/procedural_sfx.py`, `gen_sfx_elevenlabs.py`, `verify_sfx.py`, `safe_audio.py` | SFX generation, checking, loudness safety |
| `templates/render/` | the deterministic canvas renderer: `render.js`, `gpu.js`, `main.js`, `index.html`, `scenes/example.js` |
| `templates/TASTE.md` | the taste-lock template every project fills in |
| `framewright/fw-export.mjs`, `fw-sfx.mjs` | export and sound-mix helpers |
| `LICENSE.md`, `README.md` | engine licence and readme |

This is the part you can actually run. The guides explain it; the bundle is it.

## 2. `guides/` — 20 guides, verbatim

`reference/` (18):

| Guide | Covers |
|---|---|
| `planning-and-tracking.md` | project folder, PROGRESS.md/LOG.md, phases, gates (17.9 KB — the longest) |
| `local-sound-workflow.md` | the sound pipeline end to end: inventory, tagging, cues, mix, loudness |
| `visual-design.md` | composition, hierarchy, palette, type scale, stage design |
| `recipes.md` | scene recipes you can lift |
| `director-rules.md` | the non-negotiables of pacing and cuts |
| `reference-and-delivery.md` | how to read a reference and how to hand off a render |
| `cinematic-toolkit.md` | camera moves, depth, grade |
| `scene-flow-captions-qa.md` | scene order, caption timing, the QA pass |
| `voiceover.md` | narration writing and timing |
| `elevenlabs-sfx.md` | generating SFX with ElevenLabs |
| `sfx-catalog-format.md` | the `sfx-catalog.json` schema |
| `fonts.md` | font packs, licences, pairing |
| `asset-hunting.md` | finding footage/images legally |
| `inspiration.md` | where to look for references |
| `portability.md` | moving a project to another machine |
| `setup-and-integrations.md` | install paths, MCP wiring, connectors |
| `sound-guide.md` | `get_sound_guide()` — which sound fits which move, timing, levels, genre rules, starter-sound install |
| `voice-guide.md` | `get_voice()` — ElevenLabs narration rules and generation paths |

`framewright/` (4): `setup.md`, `export.md`, `voice.md`, `person-cutout.md`.

## 3. `styles/kinetic-edit/` — the style pack

`_main.md` is the complete `get_style()` payload: `style.json` (exact hex palette, fonts, sizes, easing curves, timings, SFX names per beat), `recipe.md`, `DIRECTION.md`, `techniques/INDEX.md`, `prompts.md`, `review.md`, `sound.md`, the taste index, and the map of every other file in the style.

`techniques/` holds the 11 named techniques as separate notes: `giant-word-stack`, `integrated-type`, `flat-colour-stage`, `branded-wipe`, `print-collage`, `doodle-overlay`, `silhouette-poster`, `floating-word-dark`, `screen-demo-keyword`, `product-world-graphics`, plus `INDEX.md`.

`assets/` is the runnable half: the OFL fonts the style actually uses (Anton, Archivo Black, Inter Variable, Playfair Display, Rubik Dirt — with their licence files), `lib/` (`core.js`, `draw.js`, `render.mjs`, `review.mjs`, `sfx_mix.mjs`), and `cases/aggregate.json`, the measured timings from the 7 reference reels the style was built from.

## 4. `effects/` — 46 effect recipes

One file per effect from `list_effects()`, written verbatim from `get_effect()`: what it looks like, how to build it, frame-by-frame timing, and the sounds that go with it. `catalog/list-effects.md` is the index.

## 5. `catalog/` — the API surface

`tools-catalog.md` is the contract: all 16 tools with their real signatures and the server's own description of when to call each one. The `list-*.md` files are the raw listing responses, so you can see the exact vocabulary (style ids, effect ids, pack slugs) without calling the server.

---

## What is not here, and why

| Missing | Reason |
|---|---|
| Reference imagery — `refs/r01…r07` sheets, strips, contact sheets; `frames.jpg` | Binary images served over short-lived signed URLs. The **measurements** from them are archived (`assets/cases/aggregate.json`, `assets/lib`), and the reference set is described in `_main.md`. |
| `taste/index.csv` | Not addressable through `get_style(file=…)` — the server returns "No note taste/index.csv in style kinetic-edit". The taste index text is inside `_main.md`. |
| All 149 asset packs (fonts, textures, maps, UI kits) | Each is a separate multi-MB download behind a signed link, and each is already installed under `~/.framewright/assets/`. `catalog/list-assets.md` lists every slug, licence and size. |
| Signed `api/files/…` URLs | Redacted to `<redacted-short-lived-link>` throughout `_main.md`. They are private and expire; re-run `get_style` for fresh ones. |
| Other three styles (`saas-launch`, `talking-head`, `vox`) | Only `kinetic-edit` was archived in full; the others are summarised in `catalog/list-styles.md`. |

## How to use it

1. Read `engine/SKILL.md` first — it is the procedure, and it tells you when to read each guide.
2. Read the guide the step names, at that step. Do not read all 20 up front.
3. Copy `engine/bundle/` into a new project as `scripts/` + `templates/`, or run `get_scripts()` for a fresh copy.
4. For a look, read `styles/kinetic-edit/_main.md`, then the technique note for the scene you are building.
5. Build with `templates/render/render.js`; the look lives in the style's `lib/` + fonts.

## A note on the rules

MotionSmith's own instruction is that guides should be read in-conversation and **not** saved to disk, and that each guide should be fetched once per chat. This archive overrides that on the user's explicit request, for offline reference. Nothing here is secret — it is the same text the MCP returns to any signed-in agent — but the signed file links are redacted, and the licence files in `assets/fonts/` still govern the fonts.
