# CATALOG.md — every delivered video

One row per delivered MP4 in `outputs/`. Slot numbers `NNN` are permanent: they appear in the output
filename, the asset folder, the metadata folder and social post bookkeeping, so never renumber them.

**Filename = the metadata.** Follow this convention exactly:

```
<surah-slug>-<NNN>_<surah>_<ayah-range>_<reciter-slug>_<lang>_<WxH>_v<version>.mp4
quran-001_al-baqarah_2-152-153_yasser-ad-dussary_en_1080x1920_v1.mp4
   │    │   │         │          │                    │  │         │
   │    │   │         │          │                    │  │         └ revision of the same cut
   │    │   │         │          │                    │  └ canvas (vertical 9:16)
   │    │   │         │          │                    └ caption language
   │    │   │         │          └ reciter (slugified, hyphens)
   │    │   │         └ ayah range as `first-last`
   │    │   └ surah name, snake_case
   │    └ slot number, zero-padded, unique forever
   └ series (only `quran` today)
```

Slug rules: lowercase ASCII, `[a-z0-9-]` only, no spaces, no apostrophes (`al-ʿAfasy` → `afasy`,
`ad-Dussary` → `yasser-ad-dussary`). Transliteration diacritics are dropped, never encoded.

A new version of the *same* cut gets `_v2` (keep `_v1` if it was already published). A different
verse, reciter, language or canvas gets a **new slot number**, never a new suffix.

---

## Delivered

One catalog row per distinct cut, selected by highest numeric version, except **Slot 015 (v2 only)**. An earlier export may remain beside a newer review draft; each retained version must have a matching checksum manifest. Superseded exports and packages remain available in Git history when not kept in the working tree.

| Slot | File | Surah / ayat | Reciter | Lang | Length | Size | SHA-256 (first 12) | Status |
|---|---|---|---|---|---|---|---|---|
| 000 | `quran-000_surah-maryam_19-30-33_afasy_en_1080x1920_v1.mp4` | Maryam 19:30–33 | Mishari al-ʿAfasy | en | 43.40 s | 22.2 MB | `455b8f2f484e` | first attempt, superseded in style by 001 |
| 001 | `quran-001_al-baqarah_2-152-153_yasser-ad-dussary_en_1080x1920_v1.mp4` | Al-Baqarah 2:152–153 | Yasser ad-Dussary | en | 26.20 s | 10.0 MB | `1059738c5cd9` | **reference cut** — one clip, polished audio, 46 px English |
| 002 | `quran-002_al-baqarah_2-155-157_ali-jaber_en_1080x1920_v1.mp4` | Al-Baqarah 2:155–157 | Sheikh Ali Jaber | en | 41.00 s | 29.4 MB | `b3607e4ef9df` | **review-ready** — narrowed 816×748 popup (Reels zoom safe), fake-scroll opener, raw clip colors, stereo Haram sanctuary audio |
| 003 | `quran-003_al-kahf_18-107-108_ali-jaber_en_1080x1920_v2.mp4` | Al-Kahf 18:107–108 (Jannat al-Firdaws) | Sheikh Ali Jaber | en | 19.16 s | 14.9 MB | `94ab32d6afdb` | **v2** — Slot 009 v5 styling, same waterfall and recitation |
| 004 | `quran-004_al-baqarah_2-186_shuraim_en_1080x1920_v1.mp4` | Al-Baqarah 2:186 | Sa’ud ash-Shuraym | en | 15.88 s | 8.4 MB | `c611087f5faf` | **review-ready** |
| 005 | `quran-005_maryam_19-30-31_shuraim_en_1080x1920_v3.mp4` | Maryam 19:30–31 | Sa’ud ash-Shuraym | en | 16.23 s | 7.3 MB | `7bce142791ef` | **review-ready** |
| 006 | `quran-006_ash-sharh_94-5-6_minshawi_en_1080x1920_v1.mp4` | Ash-Sharh 94:5–6 | Mohamed Siddiq El-Minshawi | en | 11.63 s | 15.3 MB | `5a85156e0bca` | **review-ready** |
| 007 | `quran-007_ibrahim_14-40_afasy_en_1080x1920_v1.mp4` | Ibrahim 14:40 | Mishari al-Afasy | en | 13.81 s | 12.0 MB | `9fd705844b24` | **review-ready** |
| 008 | `quran-008_ta-ha_20-13_ghaith-samreen_en_1080x1920_v1.mp4` | Ta-Ha 20:13–17 | Ghaith Samreen | en | 38.30 s | 23.3 MB | `aedd9ed20d51` | **review-ready** |
| 009 | `quran-009_aal-e-imran_3-193-194_minshawi_en_1080x1920_v5.mp4` | Aal-e-Imran 3:193–194 | Mohamed Siddiq El-Minshawi | en | 48.02 s | 17.7 MB | `4dd490b7c87d` | **awaiting human review** — original AI-generated miniature-style green valley and stream rendered with Lemo Opuscar; v4 card, captions and AAC recitation retained; not approved or posted |
| 010 | `quran-010_az-zumar_39-53_minshawi_en_1080x1920_v2.mp4` | Az-Zumar 39:53 | Mohamed Siddiq El-Minshawi | en | 25.00 s | 12.6 MB | `f4dd530c0603` | **v2 review-ready** — user pin with flowers, tree and cloud; same recitation and subtitle timing |
| 011 | `quran-011_ad-duha_93-4-5_ad-dussary_en_1080x1920_v1.mp4` | Ad-Duha 93:4–5 | Sheikh Yasser Al-Dosari | en | 8.90 s | 4.2 MB | `545c5a88e253` | **review-ready** — user pin, animated verse reveal and matching loop |
| 011 | `quran-011_al-baqarah_2-22_shuraim_en_1080x1920_v3.mp4` | Al-Baqarah 2:22 | Sheikh Saud Ash-Shuraim | en | 23.90 s | 10.9 MB | `8f39548da704` | **v3** — warmer voice master, minimalist single-stroke morphs and fixed captions |
| 011 | `quran-011_al-baqarah_2-22_ali-jaber_en_1080x1920_v6.mp4` | Al-Baqarah 2:22 | Sheikh Ali Abdullah Jaber | en | 34.40 s | 29.3 MB | `87c747717eac` | **v6 review-ready** — Living Atlas: fully illustrated relief terrain, weather, water and growth |
| 012 | `quran-012_ash-shams_91-1-15_ali-jaber_en_1080x1920_v1.mp4` | Ash-Shams 91:1–15 | Sheikh Ali Abdullah Jaber | en | 77.40 s | 28.4 MB | `111320eabc74` | **review-ready** — complete surah, original woodcut folio and deep recitation master |
| 013 | `quran-013_al-baqarah_2-45-46_ali-jaber_en_1080x1920_v1.mp4` | Al-Baqarah 2:45–46 | Sheikh Ali Abdullah Jaber | en | 20.40 s | 8.3 MB | `f9eb626b1d64` | **review-ready** — ocean-sunset popup, Slot 011 v2 icon rail, enhanced continuous recitation |
| 014 | `quran-014_al-baqarah_2-261_ali-jaber_en_1080x1920_v1.mp4` | Al-Baqarah 2:261 | Sheikh Ali Abdullah Jaber | en | 28.00 s | 14.1 MB | `927e43637840` | **review-ready** — windblown grain field from K, full ayah, five bilingual phrases |
| 015 | `quran-015_al-baqarah_2-257_shuraim_en_1080x1920_v2.mp4` | Al-Baqarah 2:257 | Sheikh Saud Ash-Shuraim | en | 25.50 s | 9.1 MB | `165f89838d84` | **review-ready** — Instagram cut with a first-frame title, recitation-timed edge motion, and identical v1 audio |
| 016 | `quran-016_ad-duha_93-6-11_yasser-ad-dussary_en_1080x1920_v3.mp4` | Ad-Duha 93:6–11 | Sheikh Yasser Al-Dosari | en | 33.70 s | 19.8 MB | `dd72c7fde471` | **awaiting approval** — “A Route of Care,” original Lemo Opuscar Tabletop App Flythrough; no footage |
| 018 | `quran-018_aal-e-imran_3-195_minshawi_en_1080x1920_v1.mp4` | Aal-e-Imran 3:195 | Mohamed Siddiq El-Minshawi | en | 64.47 s | 26.2 MB | `8ebb53bf55e6` | **awaiting human review** — simple Slot 009 v4 card; Rowwad translation; not approved or posted |
| 019 | `quran-019_aal-e-imran_3-196_minshawi_en_1080x1920_v1.mp4` | Aal-e-Imran 3:196 | Mohamed Siddiq El-Minshawi | en | 8.73 s | 1.5 MB | `a31f5fb20fe0` | **repository review draft; awaiting human review and rights verification** — procedural relief; Saheeh International via QuranEnc `english_saheeh` (edition/rights unverified); not approved or posted |

Also present: `metadata/<slot>/` with caption, credit, post, poster, and QA files. Versioned revisions may use `caption_vN.txt`, `credits_vN.txt`, `post_vN.json`, `poster_vN.png`, and `qa_vN.png` so earlier approval records remain intact.

`000` was made before the revision rules existed (multi-clip background, 40 px English, no audio
polish). Treat `001` as the template; `000` is kept as history, not for posting.

---

## Social post tracker

Fill a row when (and only when) the human posts it. Numbers must be real screenshot values, never
projections.

| Slot | Platform | Posted (UTC) | URL | Views 24 h | Saves | Shares | Notes |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | nothing posted yet |

---

## Per-video build facts

| Slot | Background source | Clip used | Popup top | Audio | Notes |
|---|---|---|---|---|---|
| 000 | Pixabay 204756 (`hsahmad472`) | full 8.8 s clip, looped | 380 | none (raw trim) | 43.4 s, 860 px tall popup |
| 001 | Pinterest board “K” (`jawed1025t`) | candidate **012**, single continuous scene, slowed 1.4453× | 340 | hall polish, −14.5 LUFS | 780 px tall popup, 26.2 s |
| 002 | Pinterest board “K” (`jawed1025t`) | candidate **011**, single continuous 32.6 s scene, slowed 1.257×, raw ungraded colors | 342 | stereo Masjid al-Haram sanctuary IR (3.2 s, 56 ms predelay), −14.3 LUFS | narrowed 816×748 popup (132 px side margins), fake-scroll opener, 7 beats, 41.0 s |
| 003 v2 | Board K candidate 008 | waterfall drone shot, 89.0–108.16 s, native speed | 121 | stereo Haram sanctuary, −14.22 LUFS | 860×1106 popup and three Rowwad beats |
| 004 | Pinterest board “K” (`jawed1025t`) | candidate **001**, full 17.2 s single continuous shot used whole at 0.9254×, raw ungraded colors | 342 | same stereo Haram sanctuary IR as 002 (−14.6 LUFS measured), dark-river ambience bed | 3 beats of 2:186, Saheeh translation, 15.88 s |
| 005 | Pinterest board “K” (`jawed1025t`) | candidate **010**, 130–146.2 s barrel-wave window of the 248.3 s montage (verified single continuous shot, 0 cuts) at 1.0×, raw ungraded colors | 342 | same stereo Haram sanctuary IR as 002 (−14.52 LUFS measured), dark-river ambience bed | 4 beats (19:30 ×2 + 19:31 ×2), Rwwad translation, voice-first 0.41 s, true-loop match-dissolve, v3: user pin 1119214944936119709 (horses, whole @1.083×, 2 cuts disclosed), Ref 66 / Header 70, 16.23 s |
| 006 | Pinterest board “K” (`jawed1025t`) | candidate **006**, first 5 s + ping-pong reverse of the 7.8 s prayer-mat pan (0 cuts), raw ungraded colors | 290 | same stereo Haram sanctuary IR as 002 (−14.67 LUFS measured), lake-water ambience bed | 2 beats (94:5 + 94:6), Saheeh translation, voice-first 0.47 s, Minshawi Murattal, 896×1000 popup (92 px black margins), exact-length mux, true-loop MAE 0.95, 11.63 s |
| 007 | Pinterest board “K” (`jawed1025t`) | candidate **002**, whole 11.08 s wudu→prayer arc at 0.803× (0 cuts), raw ungraded colors | 280 | RAW voice, zero processing (−13.95 LUFS natural), PCM-verified bit-transparent | 2 beats (14:40 split at waqf), Saheeh translation (rotation break, rwwad ungrammatical), Afasy, Mushaf Arabic 80, voice-first 0.42 s, 896×940 popup, loop MAE 0.83, 13.81 s |
| 008 | user pin (pin.it/TyccIFsfB, NOT board K) | pin **1119214944936149443**, 9.83 s road/valley/clouds ×5 with 0.4 s xfades (1427 f, seamless), mapped 0.805×, raw ungraded colors | 280 | RAW+gain: trim + static +5.5 dB only (−15.01 LUFS / −1.3 dBTP), no dynamics/EQ/reverb | 11 beats (20:13–17), Rowwad translation, Ghaith Samreen, Mushaf Arabic 80, voice-first 0.40 s, 916×940 popup (82 px black margins), loop MAE 0.87, 38.30 s |
| 009 v4 | user pin (pin.it/7FdofUUxi) | pin **1119214944936118886**, 8.20 s train-window view looped with crossfades | 144 | Minshawi at native pace (−15.65 LUFS / −1.28 dBTP) | 860×1086 popup, seven QF-timed beats |
| 009 v5 | original AI-generated miniature-style green valley and stream (`tools/renderers/slot009-v5-plugin/film/assets/quiet-current.png`) | no sourced footage; animated locally with Lemo Opuscar | 144 | v4 AAC stream copied bit-for-bit (−15.65 LUFS / −1.28 dBTP) | same 860×1086 card and seven beats; 48.02 s; awaiting human review; not approved or posted |
| 010 v2 | user pin (pin.it/7bsc63iXb) | pin **1119214944936122501**, 10.43 s flower field and cloud, two passes with dissolve | 121 | Minshawi at native pace (−15.14 LUFS / −0.62 dBTP) | 860×1106 popup, four Rowwad beats, crop biased upward |
| 011 | user pin (pin.it/38Pvxueio) | pin **1119214944936119730**, prayer rug and alpine window pan, 0.20–9.10 s | 160 | Al-Dosari Murattal, original pace, trim and silent pad only (−12.0 LUFS, −0.5 dBTP) | 3 Saheeh beats, 860×1090 popup, kinetic edging and verse progress, loop luma MAE 0.400 |
| 011 v3 · Ash-Shuraim | pin **1119214944936119730** | continuous 0.20–14.96 s window at ~0.62× | 170 | Ash-Shuraim at native pace, warm EQ and light compression (−15.1 LUFS / −1.5 dBTP) | ivory line, four phrase-timed morphs, loop luma MAE 0.389 |
| 011 v6 · Ali Jaber | original procedural relief map | no footage | — | Ali Jaber at native pace, light EQ and compression (−15.9 LUFS / −5.3 dBTP) | Remotion Living Atlas with engraved terrain, rainfall and botanical growth |
| 012 | original procedural woodcut and paper craft | no footage | 268 | Full chapter with calibrated denoise, EQ, compression and dark stereo room (−14.2 LUFS, −4.64 dBTP) | Four illustrated chapters, three paper folds, 15 frame-aligned QPC/Rowwad ayahs plus opening basmalah, original recitation clock |
| 013 | user pin (pin.it/37RKs4yp4) | pin **1119214944936149221**, 0.10–11.90 s | 170 | Ali Jaber at native pace, EQ, moderate compression and short stereo room (−14.5 LUFS, −4.77 dBTP) | Slot 011 v2 layout, four Saheeh beats, continuous 2:45–46, loop luma MAE 0.701 |
| 014 | Pinterest board K, fresh grain-field selection | one continuous 0.65–28.65 s shot | 170 | Ali Jaber, native pace, EQ, compression and short stereo room (−14.5 LUFS, −2.36 dBTP) | Rounded v2 window, giving-to-grain icon rail, five Saheeh caption beats, loop luma MAE 0.500 |
| 015 v2 | user pin (pin.it/512iBlso2) | pin **1119214944936118859**, train window with fixed crop and return loop | 303 | Ash-Shuraim, deep master (−14.39 LUFS / −2.24 dBTP) | first-frame title, five timed bilingual phrases |
| 016 v3 | original tabletop paper-interface, Lemo Opuscar Tabletop App Flythrough | no footage | — | Yasser Al-Dosari at native pace; unchanged mastered recitation (−14.6 LUFS / −3.8 dBTP) | Six abstract amber-seed cards from refuge through guidance, provision, care, welcome and favor; 33.70 s; awaiting approval |
| 018 v1 | Pinterest board “K” (`jawed1025t`) | candidate 003, 6.51 s hill/cloud clip, forward/reverse ping-pong loop; original color, no source audio | 144 | Minshawi Murattal, two-pass loudness master (−14.5 LUFS / −1.4 dBTP) | 860×1086 rounded popup, eight QF-timed Rowwad beats, full 3:195 at native pace; human review pending |

Anything not listed here is recoverable from `assets/quran/<slot>/SOURCE.md` and
`metadata/<slot>/post.json`.
