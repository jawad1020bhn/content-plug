# Review record — Slot 019

**Status: private, unapproved draft. No MP4 render, distribution, upload, or post.** The stills below are machine-captured review evidence, not an approved storyboard or final video.

If a fresh checkout lacks the git-ignored audio/caption inputs, run `bash prepare-local-review.sh` from this directory. It verifies the local MP3 hash, rebuilds ignored job inputs and the transparent caption layer, and never renders an MP4.

## Review frames

Captured with the bundled HyperFrames CLI 0.10.10 at 1080×1920 using deterministic software-browser capture:

- `0.00 s` — `.hyperframes/artifacts/snapshots/63d1a23d-1624-4a3a-893e-711a81e50c21/frame-00-at-0s.png`
- `1.50 s` — `.hyperframes/artifacts/snapshots/63d1a23d-1624-4a3a-893e-711a81e50c21/frame-01-at-1.5s.png`
- `4.50 s` — `.hyperframes/artifacts/snapshots/63d1a23d-1624-4a3a-893e-711a81e50c21/frame-02-at-4.5s.png` (planned hardest visual beat)
- `8.20 s` — `.hyperframes/artifacts/snapshots/63d1a23d-1624-4a3a-893e-711a81e50c21/frame-03-at-8.2s.png` (natural tail)

Visual-only observations: the original relief and warm moving light are visible; the hook and single-run Arabic/English verse captions remain within the intended portrait content area in these stills. The dark text color improves contrast against the pale sky. A still set cannot establish that the camera/light motion feels right in motion, and it cannot verify the recitation or text.

## Machine checks

- Full bundled HyperFrames `check --json` passed lint, browser/runtime, layout, contrast, and audio-source checks. Its only craft warning is `line_unread`: the heuristic classifies the 1.10-second “Be not deceived” opener as a closing line. This is the intended exact three-word opening fragment during the source file's measured low-level lead interval; the full ayah and complete translation appear with the first QF cue. No override or suppression was added.
- After the dark caption-layer update, a final four-time HyperFrames check at 0.3, 1.5, 4.5, and 8.2 s passed lint, runtime, layout, contrast, and audio-source checks (`--no-craft` for this targeted rerun).
- Quran subtitle `--strict` generation passed for one 3:196 cue, 1.10–8.11 s, 12.3 CPS, source text tagged `text_qpc_hafs`.
- QF markers, local file identity/hash, font shaping, and generated caption layout were inspected as metadata/stills only. The recitation has not been independently listened to or aligned by a human.

## Pending review gates

1. Approve or revise the opening hook and single-relief visual concept.
2. Qualified review of QPC Hafs spelling/diacritics and the verbatim English translation.
3. Independent listening/alignment review of the Minshawi source and QF word markers.
4. Verify translation edition/publisher/version and audio, translation, font, and source-credit permissions.
5. Only after those reviews and explicit approval, make a local MP4 preview for motion/audio QA. No publishing or upload is authorized by this draft.
