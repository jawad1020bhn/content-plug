# Scene flow, captions workflow and QA gate (every video, any style)

A chosen style decides the *look* (which transitions, caption fonts and colours). This guide sets the rules every video
follows whatever the style. If a style's recipe asks for something stricter, follow the style.

## 1. Smooth scene changes
- **No dead cuts.** Every scene change is designed: motion carries across it. Pick one per seam and write it in
  `plan/storyboard.md`: match-cut (same shape/position/colour continues), motion-carry (an element's movement leads into
  the next scene in the same direction and speed), zoom-through (push into an element that becomes the next scene),
  mask/wipe driven by an on-screen object, or a whip/blur with motion blur.
- **Overlap, don't hand off.** Start the next scene's first movement 4–8 frames before the outgoing one finishes, so there
  is never a frame where nothing moves (except a deliberate hold).
- **Keep direction and speed.** If the outgoing move goes left at speed X, the incoming one continues left at about X and
  then eases out. Never reverse direction across a cut unless it's the point of the beat.
- **Lengths (30 fps):** standard transition 8–14 frames; premium/slow styles 14–24; hard cuts only on a beat or hit, at
  most 1 in 4 seams. No transition over 0.8 s unless the style asks for it.
- **Easing:** transitions use strong ease-in-out (e.g. cubic/expo), never linear. Motion blur or smear on fast moves.
- **Anchor the eye.** The viewer's focus point at the end of scene A should be where scene B's first important thing
  appears (within about 15 % of the frame).
- **One transition type family per video** (plus at most one special hero transition), so it feels designed, not random.
- **Sound:** each designed transition gets its cue from the SFX skill (`get_guide framewright/sfx.md`); don't add
  sound rules here.
- **Check:** render a contact sheet of ±10 frames around every seam (`reference/planning-and-tracking.md` §2b). Look for
  empty frames, jumps in position/colour/brightness, and flashes. Fix before moving on.

## 2. Captions workflow
1. **Transcribe** the final voice/footage audio with faster-whisper (shared Python), word timestamps on. Save
   `plan/transcript.json`.
2. **Correct** against the approved script: fix spelling, names, numbers. Captions must match the words spoken.
3. **Group** words into caption groups of 1–4 words (short-form) or 3–7 (long-form), breaking at natural pauses and
   punctuation; never split a name or number. Each group shows for at least 0.4 s. Mark the key word per group.
4. **Time:** each word appears on its spoken start (±1 frame), groups end at the next group's start or 0.3 s after the
   last word. Write timings into `plan/beats.json` (captions read from the same file as visuals and sound).
5. **Place inside safe zones** (`reference/visual-design.md`, Safe zones): 9:16 away from the top ≈ 220 px, bottom
   ≈ 420 px and right ≈ 140 px; 16:9 inside the 90 % title-safe area.
6. **Overlap checks**, on contact sheets for every caption group: no caption covers eyes or mouth, a product, a UI
   element being shown, or another text layer. If it does, move it, not shrink it.
7. **Readability:** apply the readability pass in `reference/visual-design.md` (contrast ≥ 4.5:1 on the real background).
8. **Layer:** captions on `layer: 'captions'` (needed for the editable export).
The caption *look* (font, size, colour, animation) comes from the style; without a style use `reference/visual-design.md`.

## 3. QA gate (must pass before you call a render final)
Run these and report each as measured or judged. Use `reference/reference-and-delivery.md` §15 as the full checklist.
- **Format:** `ffprobe` shows the agreed size, aspect, fps, codec (H.264/H.265, yuv420p), duration within ±0.1 s of plan.
- **Loudness:** final mix measured as the SFX skill says (target −14 LUFS integrated, ≤ −1 dBTP); no clipping.
- **Sync:** spot-check 5 points (first word, a caption, two SFX hits, last frame): within ±1 frame.
- **Safe zones:** contact sheet with the platform safe-zone overlay; no text or faces in the UI areas.
- **Face clear:** no caption or graphic covers a face's eyes or mouth in any frame.
- **Scene flow:** every seam passes the §1 check; no black, empty or duplicate frames.
- **Captions:** match the speech word for word, no typos.
If any item fails, fix it and run the gate again. Write the results into `LOG.md`.
