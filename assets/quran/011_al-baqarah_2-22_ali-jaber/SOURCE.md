# Slot 011 v4 — Al-Baqarah 2:22, Sheikh Ali Jaber

- **Recitation:** Sheikh Ali Abdullah Jaber, Hafs Murattal. Uses the complete [EveryAyah per-ayah recording](https://everyayah.com/data/Ali_Jaber_64kbps/002022.mp3), selected over a chapter excerpt to use clear verse boundaries and avoid neighboring words. `recitation_source.mp3` preserves that download. `mp3quran_2-22_timing.json` is the separately checked [chapter take reference](https://www.mp3quran.net/api/v3/ayat_timing?surah=2&read=76), not the timing of the chosen recording. No pitch change, time stretch, music, or added reverb. Light EQ, compression and peak control only. Natural pauses and any repeated phrases in the source are retained.
- **Timing:** The edit retains 0.70–34.17 s of the 34.79 s source (trims only boundary silence). The four caption landmarks were estimated by mel-cepstral alignment against the timed Ash-Shuraim recording and cross-checked against the pauses in the Ali Jaber take. They are editorial phrase timings, not official word timestamps.
- **Text:** Al-Baqarah 2:22, QPC Hafs and the complete Saheeh International translation (Quran Foundation resource 20), identical wording to v2/v3. The large stage labels are guide text, not part of the translation.
- **Footage:** Same [user pin 1119214944936119730](https://www.pinterest.com/pin/1119214944936119730/), shared by 𝚀𝚄𝚁'𝙰𝙽 -قرآن. One continuous 0.20–14.96 s source window retimed to fit the full recitation. Footage audio is muted; reuse rights were not independently verified.
- **Motion:** Four large masked section titles, a time-weighted progress line directly underneath, and one wave of light across the lower image edge at each phrase entry. The Arabic and English captions stay anchored for readability. No morphing line or icon row.

Rebuild: run `./setup.sh`, then `.venv/bin/python tools/renderers/quran_v2/build_slot011_v4.py`.

## V5 — Remotion rebuild

Same 34.40 s revision length, Pinterest pin and complete Ali Jaber voice. The AAC audio stream is
copied from v4 without re-encoding. Remotion drives the edge-to-edge scenery, opening pullback,
phrase-timed reframes, bilingual line reveals, and fine progress line. The Arabic and English wording
is identical to v4, with changed visual line breaks only. No added music or effects on the recitation.
See `tools/renderers/remotion/README.md` for editable Studio and export instructions.

## V6 — Living Atlas (fully illustrated)

V6 replaces the Pinterest footage with code-generated relief terrain, contours, cloud and rain
signals, river flow, and botanical growth in one continuous virtual camera. There is no stock footage,
AI imagery, or external visual asset. The terrain is fictional, not a depiction of a geographic site.
Arabic and English wording and the complete Ali Jaber voice are retained, with packet-identical
v4/v5 AAC. Motion techniques draw on the MIT-licensed Tazm skill pack (see `.agents/references/tazm-skills/`).
Build and preview instructions: `tools/renderers/remotion/README.md`.
