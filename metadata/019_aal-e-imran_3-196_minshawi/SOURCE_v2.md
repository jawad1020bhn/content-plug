# Slot 019 v2 — provenance and release record

**Status: review draft only.** This v2 is not approved as a general release or for social posting/promotion. The user explicitly authorized pushing this unapproved draft to the public GitHub repository and merging its PR despite pending human-review and rights/credit gates. Once pushed, the MP4 and review records are publicly accessible from the branch/PR; after merge they remain public on `main`. This limited repository-publication authorization does not constitute Quran/translation approval, rights clearance, or social-release approval. No social upload, post, or promotion is authorized. The v1 video and v1 review records are unchanged. In the JSON review records, `published` refers to an external distribution/social release; public repository availability is recorded separately.

## Output

- MP4: `outputs/quran-019_aal-e-imran_3-196_minshawi_en_1080x1920_v2.mp4`
- 1080×1920, 30 fps, 735 frames, 24.500 s; H.264 video + AAC stereo at 48 kHz; 13,689,860 bytes.
- SHA-256: `9c3910613c5c34c287822d628f0f8f4b1e29e6c10e8eef2fb67c39d6e4c32ffd`.
- Poster and seven-frame review sheet: `poster_v2.png` and `qa_v2.png`.
- Machine report: `qa_v2.json`. HyperFrames still snapshots are local and ignored under `tools/renderers/slot019-aal-e-imran/.hyperframes/artifacts/`.
- The total of the two source MP3 durations is 19.947375 s; the composition has a 2.2 s visual lead-in and a 24.5 s picture/AAC container span.

## Recitation and cue timing

- Reciter label: Mohamed Siddiq El-Minshawi, Murattal; source files were not edited before placement.
- 3:196 source: <https://audio.qurancdn.com/Minshawi/Murattal/mp3/003196.mp3> — 8.732875 s; SHA-256 `c477d44f0566ebd9df3f31412463c20051e71678b8709f1744ef883abeca6218`.
- 3:197 source: <https://audio.qurancdn.com/Minshawi/Murattal/mp3/003197.mp3> — 11.214500 s; SHA-256 `9bb127370207c1eb65396d1e210faaed802c755e3fa1a18d2a9ce22010b77ffb`.
- In the composition the clips are adjacent: 3:196 starts at 2.200000 s and 3:197 at 10.932875 s. The QF-word-segment-based caption cues are 3:196 at 3.300–10.310 s (12.3 CPS) and 3:197 at 11.632875–21.752875 s (9.9 CPS). The local review SRT is `jobs/019_aal-e-imran_3-196_minshawi/quran/review-v2.srt` (ignored working data).
- Arabic text and cue timing use Quran Foundation records; the Arabic caption source is QPC Hafs / `text_qpc_hafs`. No qualified Quran-text review or independent listening/alignment review has been completed.
- Audio redistribution permission remains unverified. The local working MP3 copies are git-ignored.

## English translation: checked source text and attribution

On 2026-12-03, the exact verse text was compared with QuranEnc’s verse API and source listing:

- 3:196 API: <https://quranenc.com/api/v1/translation/aya/english_saheeh/3/196?without_footnotes_symbols=1>
- 3:197 API: <https://quranenc.com/api/v1/translation/aya/english_saheeh/3/197?without_footnotes_symbols=1>
- QuranEnc English translation list: <https://quranenc.com/api/v1/translations/list/en?localization=en>
- QuranEnc page / terms: <https://quranenc.com/en/browse/english_saheeh/3/197>

The API returns these exact English strings, including the square-bracketed clarifications:

- **3:196:** “Be not deceived by the [uninhibited] movement of the disbelievers throughout the land.”
- **3:197:** “[It is but] a small enjoyment; then their [final] refuge is Hell, and wretched is the resting place.”

The QuranEnc list identifies the key as `english_saheeh`, version `1.1.2`, with the title “English Translation - Noor International Center,” the description “Issued by Noor International Center,” and a last update of 2025-06-24. The attribution used for this draft names the Saheeh International text/key, Noor International Center as the issuer named by the list, and QuranEnc.com as source. The QuranEnc data version is identified; the underlying print edition and full rights-holder clearance are not independently established.

QuranEnc’s published terms say re-publication is conditional: do not modify/add/delete the text; clearly name the publisher and QuranEnc.com; state the version; notify QuranEnc of translation notes; keep the source version current; and do not display inappropriate advertisements. The English captions and transcript preserve the API wording and brackets verbatim, and the version/source are recorded here and in the draft credit. This records the source’s terms; it is not a general rights clearance or posting approval. Re-check the source version and all applicable rights before any external release.

## Visuals and fonts

- Original deterministic procedural terrain, lighting, camera keys, and beacon trail are authored in `tools/renderers/slot019-aal-e-imran/index.html`; no external terrain footage is used. The composition is 24.5 s and includes a 2.2 s opening hook, both complete recitations, and a closing verse reference.
- Arabic caption font: KFGQPC Uthmanic Hafs; external-use terms and required attribution remain unreviewed. English type: Cormorant Garamond (SIL OFL 1.1).
- Translation/source credits are not burned into the Quran reading frame; a separate draft credit file is provided.

## StaticGuard investigation and checks

- HyperFrames 0.10.69 had flagged `requestAnimationFrame` after the page eagerly imported the vendored Three.js ESM module. The scanner was seeing Three.js’s dormant `WebGLAnimation` implementation, not an authored animation loop. `Motion.hero3d` already imports the same local module dynamically and draws synchronously on the seek/timeline renderer; the renderer never calls `setAnimationLoop`. The redundant eager import was removed, and the build callback uses the local `Three` argument supplied by `Motion.hero3d`.
- Final `check --no-cache` report `ad7cf685-1ca3-464f-b9ba-71c46ba8b241` passed: no lint errors, runtime errors, layout findings, contrast findings, or audio findings; contrast passed 7/7. Two non-blocking structural lint warnings remain (`composition_file_too_large`, `timeline_track_too_dense`). The optional craft pass was disabled.
- `ffprobe` confirmed 735 frames and expected video/audio streams; a full FFmpeg decode passed. A machine-only volume scan found mean −22.3 dBFS and peak −1.2 dBFS. This is not human listening QA. The low-memory software-GPU render emitted expected `ReadPixels` stall warnings; text and the 3D scene were present in the captured review frames.

## Release gates still open

1. Qualified review of Arabic Quran text and both English verses.
2. Independent listening of both recitations and word/caption alignment review.
3. Confirm audio redistribution permission, translation edition and rights, Arabic font terms/attribution, and all required source credits.
4. Human review of the complete motion, caption readability, and audio before any external sharing.

The output remains a review draft; machine checks do not imply religious, legal, or publication approval.
