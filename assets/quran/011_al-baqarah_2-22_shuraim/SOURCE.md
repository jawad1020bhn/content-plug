# Slot 011 v2 — Al-Baqarah 2:22

V2 re-edits the same user-selected Pinterest footage with a different ayah. The Ad-Duha v1 remains unchanged.

- **Voice:** Sheikh Saud Ash-Shuraim, Murattal, [Quran Foundation recitation 10](https://api.quran.com/api/v4/recitations/10/by_ayah/2:22). `recitation_source.mp3` is the complete per-ayah recording from [Quran CDN](https://audio.qurancdn.com/Shuraym/mp3/002022.mp3). Its 22.66 s runtime is consistent with the [chapter timing track](https://api.quran.com/api/v4/chapter_recitations/10/2?segments=true); the selected ayah's original segments are in `qf_word_timing_2-22.json`. Audio retains native pace and dynamics, with short silence padding only. No music or footage audio.
- **Text:** [QPC Hafs Arabic and Saheeh International English, resource 20](https://api.quran.com/api/v4/verses/by_key/2:22?fields=text_qpc_hafs&translations=20). Both appear in full. Line breaks are editorial; the verse-end numeral is displayed separately as `[2:22]`.
- **Footage:** Same [user pin 1119214944936119730](https://www.pinterest.com/pin/1119214944936119730/) as v1 ([short link](https://pin.it/38Pvxueio)), shared by 𝚀𝚄𝚁'𝙰𝙽 -قرآن. One continuous 0.20–14.96 s source window retimed for the longer edit; source colors retained and source audio omitted. Reuse rights not verified.
- **Graphics:** A four-stage icon sequence ties earth and sky, rain, provision, and the closing reminder to the voice. An English phrase highlight follows the matching Arabic word's timing. Progress ticks mark actual caption transitions. The end match-dissolves visually to the opening in 0.57 s; audio is not looped or repeated.

To rebuild: `./setup.sh`, then `.venv/bin/python tools/renderers/quran_v2/build_slot011_v2.py`.

## V3: voice remaster and minimal line animation

The same complete 2:22 source, footage, 23.90 s duration, and word timings are retained. The V3 master adds a gentle low-mid warmth lift, a small cut to reduce muddiness, light compression, and three low-level reflections (29, 53, and 89 ms). True peak is limited; pitch and pace are unchanged. No music, pitch effects, or source footage audio.

A single ivory stroke morphs at the phrase boundaries from a landscape to a drop, a sprout, and a closing diamond. Four low-contrast segments track phrase progress; one highlight travels across the stroke at each aligned keyword. Captions stay anchored, sound and captions follow the same beat map, and V2's particles and opening sweep are disabled for this variant. Separate V3 output; V1 and V2 remain available.

Rebuild V3: `./setup.sh`, then `.venv/bin/python tools/renderers/quran_v2/build_slot011_v3.py`.
