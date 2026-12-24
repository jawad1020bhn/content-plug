# Review record — Slot 019

**Status: repository-hosted review draft; not approved for posting.** The MP4 is in `outputs/`; no social upload or post has occurred. This repository is public, so repository inclusion makes the review file publicly accessible. Audio/translation/font rights and human text/audio review remain open.

## Video and review assets

- MP4: `outputs/quran-019_aal-e-imran_3-196_minshawi_en_1080x1920_v1.mp4`
- 1080×1920, 30 fps, 262 frames, 8.733333 s; H.264 video + 48 kHz stereo AAC audio; 1,481,089 bytes.
- SHA-256: `a31f5fb20fe0185441ba3134b8da1d8c7494cf36716691f50e64fae02fe558eb`.
- Poster: `metadata/019_aal-e-imran_3-196_minshawi/poster.png` (frame at 4.5 s).
- Six-frame QA sheet and machine report: `metadata/019_aal-e-imran_3-196_minshawi/qa.png` and `qa.json`.
- HyperFrames still captures remain local in `.hyperframes/artifacts/snapshots/63d1a23d-1624-4a3a-893e-711a81e50c21/`.

If a fresh checkout lacks the git-ignored audio/caption inputs, run `bash prepare-local-review.sh` from this directory. It verifies the MP3 hash and rebuilds local inputs; it does not render another MP4.

## Machine checks and visual notes

- Strict Quran subtitle generation passed for one 3:196 cue, 1.10–8.11 s, 12.3 CPS, Arabic source `text_qpc_hafs`.
- Final HyperFrames targeted check passed at 0.3, 1.5, 4.5, and 8.2 s for lint, runtime, layout, contrast, and audio-source checks. The craft pass was disabled for this targeted rerun.
- A prior full HyperFrames check had one craft warning: `line_unread` classifies the intentional 1.10-second “Be not deceived” opening fragment as a short closing line. No override was added.
- `ffprobe` confirmed the expected video/audio streams and frame count; a full FFmpeg decode completed without errors. Output audio scan reported mean −20.0 dBFS and sample peak −1.2 dBFS; this is a machine-level check, not listening QA.
- Visual review is still only from captured stills, including the 4.5-second hardest beat. The moving shot has not had a human motion review.

## Pending review gates

1. Qualified review of QPC Hafs spelling/diacritics and the verbatim English translation.
2. Independent listening/alignment review of the Minshawi source and QF word markers.
3. Verify English translation edition/publisher/version and audio, translation, Arabic font, and source-credit permissions.
4. Human review of the full MP4 motion, captions, audio, and phone readability before any external post. This repository copy is a review artifact, not approval to post or use commercially.
