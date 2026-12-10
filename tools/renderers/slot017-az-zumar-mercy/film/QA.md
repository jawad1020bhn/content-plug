# Slot 017 — technical QA record

**State:** rendered draft; awaiting human listening review and approval. `approved=false`, `published=false`. No posting or publication has taken place.

## Deliverable

`outputs/quran-017_az-zumar-39-53_beyond-mercy_en_1080x1920_v1.mp4`

- 53.333 s, 1,280 frames, 24 fps, 1080×1920 portrait.
- H.264 High, limited-range `yuv420p` with BT.709 matrix; AAC-LC stereo at 48 kHz, 192 kb/s.
- Full decode completed without errors.

## Checks completed

- Compared the displayed Arabic line groups joined by spaces with pinned Tanzil Uthmani 39:53: exact match. The source string is unchanged; only visual line breaks are added. Amiri Quran's cmap covers every displayed code point. The verse card and English `MEANING` label were inspected at full resolution.
- Readcheck passed all timed title, reference, Arabic-panel, meaning-label, and end-card holds. The full Arabic panel remains for 12.30 s; readcheck estimates 11.97 s for its 157 non-whitespace characters. Both untimed montage/transition checks passed their layout bounds.
- Regenerated `audio/timing.json` and `audio/captions.srt` from the assembled voice clips. All ten subtitle strings and SRT boundaries match the timing data. The post-cue-04 reading hold is 3.48 s; it is not a ma silence.
- The two 0.35 s ma windows are exact zero samples in both the pre-master mix and the 48 kHz PCM-24 master. The mastering step explicitly restores those zero windows after loudnorm's release tail.
- Final AAC measurement with EBU R128: **−14.4 LUFS integrated, 8.3 LU LRA, −1.8 dBTP**. The PCM master was normalized dynamically with headroom for AAC true-peak reconstruction.
- The packaged `voiceover.wav` and `master.wav` are sufficient for a clean-checkout video render. Per-cue Arena source WAVs remain local under ignored `jobs/`; `REBUILD_AUDIO=1` requires those source clips and regenerates the audio assets.
- Inspected a 16-point contact sheet extracted from the final MP4, spanning the hook, verse card, reading hold, gate transition, explanatory captions, pullback, and end card. No obvious text clipping or blank frame appeared in those inspected samples.
- Rechecked the official Tanzil text-license page on 2026-12-03. It still states CC BY 3.0 and permits verbatim copies with notice, source credit, and link. This package relies on those current public terms—not the expired certificate mentioned in the pinned Risan snapshot—and includes the required notice in `TANZIL_NOTICE.txt`, `CREDITS`, the source comment, and the final MP4's `comment` metadata (not burned into the picture).

## Human review still required

The MP4 has **not** been auditioned at speed by a human. Please listen for narration intelligibility, noise, clip boundaries/clicks, and mix balance before approval. The 03-mercy and 08-interpretations source clips needed approximately +12.8 dB and +13.2 dB of gain respectively, so those are the priority subjective checks. Technical loudness and peak measurements do not substitute for listening QC.
