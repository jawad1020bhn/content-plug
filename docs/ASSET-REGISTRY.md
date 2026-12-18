# ASSET-REGISTRY.md — what is used, what is spent, what is left

The rule the human set: **a new video gets a new clip.** This file is the memory that prevents
reusing one. Update it in the *same commit* that selects a clip.

## How to read this

- **Spent** — already used inside a delivered video. Never use again in a popup, thumbnail or b-roll.
- **Available** — present in the repo and already downloaded, never used.
- **Exhausted** — source known, but nothing usable/safe left in it.
- A clip is spent by its **pin id** (`e1_Afq…`) and by its **title/hash**, not just its file name, so
  a re-download of the same pin is still recognised as spent.

---

## Background video clips

### Spent

| Clip id | Pack | Slot used | Scene | Evidence |
|---|---|---|---|---|
| `e1_AfqPShx2sVLYlij3Z3y3YUURLZUKGojmRCUechmKqAJpT6VFjVHWVw` (candidate **008**, 89.0–108.16 s window) | `assets/quran/003_…` | 003 | cloud/mist-wrapped lush waterfall cliff, single 247.4 s drone shot | `assets/quran/003_…/selection.txt`, `SOURCE.md` |
| `e1_AfqPShzEtwAnD7ThMX5sHbgIPsLcRUnHp5Gze2TSoZqKuuDXknyc-g` (candidate **011**) | `assets/quran/002_…` | 002 | serene alpine emerald lake and mountainside chalets (32.6 s continuous) | `assets/quran/002_…/selection.txt`, `SOURCE.md` |
| `e1_AfqPShzBTTkHiKVQ5KOZPwXEUEyc8-0fQ8Dq9klY2aAfT2n2ADz_MQ` (candidate **012**) | `assets/quran/001_…` | 001 | riverside village, stone bridge, mist on green hills | `assets/quran/001_…/selection.txt`, `SOURCE.md` |
| `e1_AfqPShwjWVSKSDgINJT68beHzigf6avEykFzAENj4DueWsoVLy8ncw` (candidate **003**) | `assets/quran/018_…` | 018 | grassy hill and large clouds, small person; landscape clip in rounded popup | `assets/quran/018_aal-e-imran_3-195_minshawi/SOURCE.md`, `selection.txt` |
| Pinterest board “K” candidates **004, 005, 009** | — | — | blue river/forest, Swiss alpine lake montage, stormy coastal road | **deleted from the repo** during the 001 revision (multi-clip cut was rejected). Their pin ids are in `assets/quran/001_…/candidates.json` — treat them as spent too, so a re-import cannot quietly reuse them. |
| Pixabay **204756** “Sunset, Sunrise, Night” (`hsahmad472`) | `assets/quran/000_…` | 000 | sunset/sunrise sky | `assets/quran/000_…/SOURCE.md` |
| user pin **1119214944936149443** (pin.it/TyccIFsfB, NOT board K) | `assets/quran/008_…` | 008 | open road through green valley under towering clouds (9.83 s) | `assets/quran/008_…/pinterest/008_pin_1119214944936149443.mp4`, looped ×5 with 0.4 s xfades |
| user pin **1119214944936118877** (pin.it/69696p6RX) | Git history | 009 v1 | hills, fields, clouds and wind turbines (14.57 s) | `assets/quran/009_…/selection.txt`, `SOURCE.md` |
| user pin **1119214944936118886** (pin.it/7FdofUUxi) | `assets/quran/009_…` | 009 v2 | fields and clouds through a train window (8.20 s) | `assets/quran/009_…/selection.txt`, `SOURCE.md` |
| `e1_AfqPShw8bwXQoW1ZpriWAQUldapMdZi7nE5QXT1Gb78O0tRAksu7kw` (candidate **010**) | Git history | 010 v1 | gorge waterfall, 21.50–42.60 s | `assets/quran/010_…/selection.txt`, `SOURCE.md` |
| user pin **1119214944936122501** (pin.it/7bsc63iXb) | `assets/quran/010_…` | 010 v2 | blue flower field, lone tree and cloud | `assets/quran/010_…/selection.txt`, `SOURCE.md` |
| user pin **1119214944936119730** (pin.it/38Pvxueio) | `assets/quran/011_…` | 011 v1–v5 | prayer rug and alpine window pan | `assets/quran/011_…/selection.txt`, `SOURCE.md` |
| `e1_AfqPShx76aUT1qQuwjeMtXVvpCUnQ2N0oqLTI4hF-lGNEFUx7BHLBg` (fresh board K scout) | `assets/quran/014_…` | 014 | windblown green grain field and storm clouds, 30.233 s | `assets/quran/014_al-baqarah_2-261_ali-jaber/SOURCE.md` |
| user pin **1119214944936118859** (pin.it/512iBlso2) | `assets/quran/015_…` | 015 | train window looking out on green hills and a village | `assets/quran/015_al-baqarah_2-257_shuraim/SOURCE.md` |
| generated plate `quiet-current.png` (SHA-256 `ed72b0e34800`) | `tools/renderers/slot009-v5-plugin/film/assets/` | 009 v5 | miniature-style green valley and stream; original AI-generated plate with Lemo-rendered slow motion | `film/CREDITS`, `film/assets/quiet-current.prompt.txt`, `metadata/009_…/post_v5.json` — reserved for Slot 009 v5; do not reuse as stock |

### Available in the repo, never used

| Clip | Path | Length | Note |
|---|---|---|---|
| Pinterest **candidate 01 / 02 / 06 / 07 / 10** | *not in repo* — pruned for size, pin ids and thumbnails recorded in `assets/quran/001_…/candidates.json` | 6.5–248 s | Re-import from git blob at commit `422b92c` (path `assets/al-baqarah-2-152-153/pinterest_candidates/`) — **not** from Pinterest (pin ids expire); check this table first. |

### Board “K” — full candidate inventory (from `candidates.json`)

| # | Duration | Scene (from the contact sheet) | Status |
|---|---|---|---|
| 001 | 17.1 s | winding dark river, forest, stormy sky | **spent — video 004** (full clip at 0.9254×) |
| 002 | 11.1 s | man bending over water, river by houses | **spent — video 007** (whole clip at 0.803×, 0 cuts) |
| 003 | 6.5 s | grassy hill and large clouds with a small person, landscape 736×414 | **spent — video 018** (center-cropped popup, forward/reverse ping-pong loop) |
| 004 | 9.7 s | turquoise river, pine forest, cabins | **spent (deleted)** |
| 005 | 37.4 s | Swiss alpine: waterfall-village → lake → sunlit ridge → town street | **spent (deleted)** |
| 006 | 7.8 s | snow lake + prayer-rug POV, glacier wall | **spent — video 006** (first 5 s + ping-pong reverse, 0 cuts) |
| 007 | 12.7 s | train-window view over green fields & clouds | **spent — video 015** (exact user pin) |
| 008 | 247.4 s | cloud/mist-wrapped lush waterfall cliff, single drone shot | **spent — video 003** (89.0 s window) |
| 009 | 10.1 s | storm surf close-up → coastal road, dark green sea | **spent (deleted)** |
| 010 | 248.3 s | vertical multi-scene nature montage, 60 fps | **spent — video 010** (continuous waterfall gorge, 21.50–42.60 s) |
| user pin 1119214944936119709 | 15.0 s | horses, sunset valley (pin.it/4dAF6a3gS, NOT board K) | **spent — video 005 v3** (whole @1.083×, 2 cuts) |
| user pin 1119214944936149443 | 9.83 s | open road, green valley, dramatic clouds (pin.it/TyccIFsfB, NOT board K) | **spent — video 008** (×5 loop, 0.4 s xfades, 0.805×) |
| user pin 1119214944936118877 | 14.57 s | hills, fields, clouds and wind turbines (pin.it/69696p6RX, NOT board K) | **spent — video 009** (softened montage, ×4 crossfaded source) |
| user pin 1119214944936118886 | 8.20 s | fields and clouds through a train window (pin.it/7FdofUUxi) | **spent — video 009 v2** (top-aligned popup, crossfaded repeats) |
| user pin 1119214944936122501 | 10.43 s | blue flower field, lone tree and cloud (pin.it/7bsc63iXb, NOT board K) | **spent — video 010 v2** (two passes, 0.4 s dissolve) |
| 011 | 32.6 s | lakeside town, emerald water & alpine chalets | **spent — video 002** |
| 012 | 18.1 s | riverside village, stone bridge, misty hills | **spent — video 001** |

Exact durations/resolutions/hashes: `assets/quran/001_al-baqarah_2-152-153_yasser-ad-dussary/candidates.json`.

---

## Recitations

| Slot | Reciter | QF id | Ayat | File | Status |
|---|---|---|---|---|---|
| 000 | Mishari Rashid al-ʿAfasy | 7 | 19:30–33 | `assets/quran/000_…/recitation.m4a` | spent |
| 001 | Yasser ad-Dussary | 97 | 2:152–153 | `assets/quran/001_…/recitation.m4a` | spent |
| 002 | Sheikh Ali Abdullah Jaber | mp3quran:76 | 2:155–157 | `assets/quran/002_…/recitation_raw.m4a` | spent |
| 003 | Sheikh Ali Abdullah Jaber | mp3quran:76 | 18:107–108 | `assets/quran/003_…/recitation_raw.m4a` | spent |
| 008 | Sheikh Ghaith Samreen | n/a (YouTube `_DKUKYc_QxE` via Invidious itag 140) | 20:13–17 | `assets/quran/008_…/audio/008_20-13-17_ghaith-samreen.m4a` | spent |
| 009 | Mohamed Siddiq El-Minshawi | 9 (Murattal) | 3:193–194 | `assets/quran/009_…/recitation_raw.m4a` | spent |
| 010 | Mohamed Siddiq El-Minshawi | 9 (Murattal) | 39:53 | `assets/quran/010_…/039053.mp3` | spent |
| 011 | Sheikh Yasser Al-Dosari | 97 (chapter reciter, Murattal) | 93:4–5 | `assets/quran/011_…/093.mp3` | spent |
| 016 | Sheikh Yasser Al-Dosari | 97 (chapter reciter, Murattal) | 93:6–11 | `assets/quran/016_ad-duha_93-6-11_yasser-ad-dussary/recitation.m4a` (trimmed from the 011 chapter file) | spent |
| 018 | Mohamed Siddiq El-Minshawi | 9 (Murattal) | 3:195 | `assets/quran/018_aal-e-imran_3-195_minshawi/recitation_source.mp3` | spent |
| 011 v2 | Sheikh Saud Ash-Shuraim | 10 (Murattal) | 2:22 | `assets/quran/011_al-baqarah_2-22_shuraim/recitation_source.mp3` | spent |
| 011 v4 | Sheikh Ali Abdullah Jaber | EveryAyah `Ali_Jaber_64kbps` | 2:22 | `assets/quran/011_al-baqarah_2-22_ali-jaber/recitation_source.mp3` | spent |
| 014 | Sheikh Ali Abdullah Jaber | EveryAyah `Ali_Jaber_64kbps` | 2:261 | `assets/quran/014_al-baqarah_2-261_ali-jaber/002261.mp3` | spent |

A recitation trim is spent for that verse+reciter pairing. Re-using the *same* audio for a *different*
verse card with a different background is allowed only if the human asks for a re-cut (that becomes
`_v2` of the same slot, not a new video).

---

## Translations

| Edition | Version | Used in | Status |
|---|---|---|---|
| `english_saheeh` — Noor International Center | v1.1.2 | 001, 002, 004, 006, 007, 009, 011 | in use, credit it |
| `english_rwwad` — Rowwad Translation Center | v1.0.21 | 000, 003, 005, 008, 010 | in use, credit it |
| `english_rwwad` — Rowwad Translation Center | v1.0.22 | 018 | in use, credit it |
| Saheeh International — Quran Foundation resource 20 | — | 009, 011, 015, 016 | in use, credit it |

Rotating the edition between videos is a legitimate way to feel fresh; never mix two editions inside
one video, and never edit the wording.

---

## Fonts (shared, not spent)

| Font | File | License |
|---|---|---|
| KFGQPC HAFS Uthmanic Script | `clip-desk/skills/quran-subtitles/fonts/UthmanicHafs1Ver18.ttf` | KFGQPC free-use, no sale/modification; commercial release may need approval |
| Cormorant Garamond | `clip-desk/skills/quran-subtitles/fonts/CormorantGaramond[wght].ttf` | SIL OFL 1.1 |

Fonts are assets in the pipeline sense but are reusable by design — the "new asset" rule applies to
footage and recitations, not typefaces.
