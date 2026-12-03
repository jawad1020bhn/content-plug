# Slot 011 sources — Ad-Duha 93:4–5

- **Recitation:** Sheikh Yasser Al-Dosari (Yasser ad-Dussary), Murattal, [Quran Foundation chapter-reciter 97](https://api.quran.com/api/v4/chapter_recitations/97/93?segments=true). Original chapter `093.mp3` from QuranicAudio. `edit.json` trims 7.32–15.65 seconds from the chapter and pads silence; the trim retains both whole ayahs at the original pace. Verse and final phrase switches follow the QF timings cross-checked against the waveform. No music or scene sound.
- **Text:** QPC Hafs and Saheeh International (resource 20) from Quran Foundation; the exact source responses are in `qf_93-4.json` and `qf_93-5.json`. No wording changes; the final phrase receives its own caption. The separate cover quotes 93:5 and is not inserted into the video.
- **Popup:** supplied [Pinterest pin 1119214944936119730](https://www.pinterest.com/pin/1119214944936119730/) ([short link](https://pin.it/38Pvxueio)), shared by 𝚀𝚄𝚁'𝙰𝙽 -قرآن. The import is 720×1280, 29 fps, 15.207 s. Uses one continuous window (0.20–9.10 s) conformed to 30 fps, with the original soundtrack omitted. Crop retains the prayer-rug foreground on the opening and the alpine valley through the pan. Reuse rights are not independently verified.
- **Motion:** the popup is visible at frame zero (no fake scroll); animated edging and color shift reveal 93:5. The two-part progress rail matches the actual verse boundary; the last phrase lands in warmer type. The visual tail returns to frame zero without splicing or repeating the voice.

Rebuild from the repo root after `./setup.sh`:

```sh
.venv/bin/python tools/renderers/quran_v2/build_slot011.py
```
