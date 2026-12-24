# Storyboard — Slot 019, version 1

**Target:** fresh reel / 9:16 / 1080×1920 / 30 fps / 262 frames / 8.733 s.
**Reciter/source:** Mohamed Siddiq El-Minshawi, Murattal; exact local file and QF timing records are documented in `SOURCES.md`.
**Text:** Quran Foundation `text_qpc_hafs`; working English text from QuranEnc `english_saheeh`. Exact English edition/version/publisher attribution and rights remain unverified.
**Audio:** local source MP3 only, no authored processing or added sound. No narration, music, or SFX.
**Status:** a repository-hosted review MP4 and four stills exist; script/storyboard approval and audio/text/rights checks remain pending. No social post or external upload has occurred.

## PAGE

- **Problem:** a viewer can mistake visible worldly movement for a reliable measure.
- **Audience:** a mobile short-form viewer, with sound either on or muted.
- **Goal:** remember the complete 3:196 verse and a correctly named working translation, not an added editorial claim.
- **Emotion:** move from being drawn by motion to calmer, more measured attention.

## Idea and shape

**Chosen, pending approval:** one continuous shot over one original code-generated relief surface. The land mesh itself does not change; the camera and warm directional light move, making a highlight travel across the ridges. This is illustrative metaphor, never a literal depiction of people or a real place.

**First idea, discarded:** make bright trails look like a procession of wealth. Too literal, and it risks suggesting a claim that the verse does not make.

**Alternative 1, not chosen:** a typographic essay where English words physically spread and contract. The Arabic and translation already carry the words; making the Quran text kinetic would compete with reading and risk splitting Arabic shaping.

**Alternative 2, not chosen:** a still landscape abruptly broken by a flare. That would make the light itself the event, not the verse's contrast between movement and deception.

**Why the held shot is proposed:** the verse's single idea can be carried by one light/material relationship without extra copy, scene changes, invented evidence, or effects over the recitation.

**Hardest visual beat:** around 4.5 s, the warm light has moved across the relief while the full Arabic and English captions remain static and readable. The machine-captured frame is listed in `REVIEW.md`. No custom storyboard strip has been authored; HyperFrames' per-frame stills are review-only.

## Beat map (one continuous scene; frames are half-open [in, out))

| Frames | Time | What the viewer sees / believes | Audio and text cue | Motion, exit, seam | Owner |
|---|---:|---|---|---|---|
| [0, 33) | 0.000–1.100 s | A relief landscape is already present. “Be not deceived” is the first-frame hook, an exact working-translation fragment. | Source MP3's natural leading interval; hook only. | Camera/key are already moving; hook clears by f33, where the QF cue begins. No black intro. | MotionMaxxing motion; HyperFrames root timeline |
| [33, 106) | 1.100–3.533 s | Same terrain surface; the warm light begins to travel across it. | QF words 1–2: 1100–1450 ms and 1460–3530 ms. Full Arabic and complete English caption appear from the first QF cue. | Continuous push; no cut. | QF timing + Quran subtitle renderer own caption timing; HyperFrames owns picture |
| [106, 173) | 3.533–5.767 s | The moving highlight crosses the hero ridge; the camera angle makes it read as light. | QF words 3–4: 3540–4690 ms and 4700–5750 ms. | Hardest beat: one seek-safe camera/light move; no extra effects. | MotionMaxxing keyframes; HyperFrames composition |
| [173, 243) | 5.767–8.100 s | The light continues across the same relief. | QF words 5–7: 5760–6710, 6720–6940, and 6950–8110 ms. | The light recedes; captions end with the final QF marker. | MotionMaxxing + QF timing |
| [243, 262) | 8.100–8.733 s | No new claim; the landscape resolves quietly. | Natural source tail only. | Small residual drift to the source file's end; no CTA/end card. | HyperFrames root timeline |

## Caption/timing map

QF word segments are metadata for the exact local `00319196.mp3` file. The draft uses one plain Arabic run for the ayah, not per-word colour changes. The complete English sentence is shown verbatim, not karaoke-timed to individual Arabic words. The generated ASS source is `jobs/019_aal-e-imran_3-196_minshawi/quran/captions.ass`; the local transparent PNG layer under `assets/captions/` is git-ignored pending review/rights clearance. Raw QF verse/timing records and subtitle dry-run inputs stay in the ignored `jobs/019_aal-e-imran_3-196_minshawi/quran/` directory; no raw working data should be added to a public commit.

## Tool ownership

- **MotionMaxxing:** original timing/motion design; local Motion runtime and measured easing on the continuous camera, light, and opening hook.
- **HyperFrames:** master 1080×1920 / 30 fps picture composition, timed root and local inspection/snapshots.
- **Quran subtitle skill:** QPC Hafs Arabic, named verbatim working translation, QF timing, libass/FriBidi/HarfBuzz shaping and text QA.
- **MotionSmith:** not used. The source extraction exists, but the private runtime/setup is not initialized or available as a runnable tool in this sandbox; no MotionSmith contribution is claimed.

## Gates still pending

1. Human review of captured stills, selected hook, and visual treatment.
2. Qualified human review of Quran text/diacritics and translation.
3. Independent listening/alignment review of the Minshawi source and QF word markers.
4. Verify translation edition/attribution, audio permission, source credit, and font reuse terms.
5. The review MP4 is already included in `outputs/`. It is not approved for social posting; verify the required text/audio reviews and rights before any external promotion.
