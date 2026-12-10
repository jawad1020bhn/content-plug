# Slot 016 v3 sources — “A Route of Care” · Ad-Duha 93:6–11

- **Recitation:** Sheikh Yasser Al-Dosari (Yasser ad-Dussary), Hafs Murattal, Quran Foundation chapter-reciter 97. The same 33.68 s mastered recitation retained for Slot 016 is used; source window 15.62–47.00 s, with a 0.80 s visual lead and a 0.02 s mux tail. Audio is stream-copied into the replacement; decoded PCM must match the retained source exactly.
- **Arabic:** Quran Foundation QPC Hafs `text_qpc_hafs`, chapter 93, paired with `UthmanicHafs1Ver18.ttf` and composited with libass `shaping=1`. No ASR, retyping, machine translation, wording edits or glyph-split animation.
- **English:** Saheeh International, Quran Foundation resource 20, verbatim. Each complete English line is displayed across its exact verse interval. The footnote marker in 93:10 is display markup only and is not part of the wording.
- **Timing:** QF `chapter_recitations/97/93?segments=true`, used for this exact recitation. Film time = 0.8 s lead + (source time − 15.62 s). Cue boundaries: 0.80–5.32, 5.45–11.54, 11.66–17.73, 17.87–21.68, 21.79–26.67 and 26.82–31.49 s.
- **Audio treatment:** unchanged from the retained Slot 016 master (`quran_audio_polish.py --wet 0.08 --predelay 50 --target-lufs -14.5 --ceiling -1.5`). No music, foley, ambience or added programme audio.
- **Visuals:** *A Route of Care*, an original six-card tabletop journey built with Lemo Opuscar **Tabletop App Flythrough** (`desktop-flythrough`, pinned plug-in commit `439b98a`). The moving amber voxel seed is a fictional abstract motif. **No footage, people, depiction of Allah or the Prophet, real app, brand, external image or external video asset.**
- **Type:** KFGQPC Uthmanic Hafs for Arabic and Cormorant Garamond for verse references (existing subtitle-skill assets); bundled DejaVu Sans and DejaVu Sans Mono for the interface, under the included Bitstream Vera license. Canonical Arabic is composited after the picture, never drawn or animated glyph by glyph.
- **Build:** `tools/renderers/slot016-v3/render.sh`; technical/content QC: `tools/renderers/slot016-v3/qa.py`. The disliked v2 look and the rejected *The Quiet Dawn* treatment are not reused.

Human review of the Arabic and translation is required. The package remains awaiting approval; nothing is uploaded or published without explicit user approval.
