# Effect: Grade Strobe Flicker (grade-strobe-flicker)
Two versions of the same shot (summer and winter, before and after) strobe back and forth one frame at a time, with wrong-colour frames in between, then settle on the new one.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

Two versions of the same shot (summer and winter, before and after) strobe back and forth one frame at a time, with wrong-colour frames in between, then settle on the new one.
**Use it for:** Time passing, a change of state, "and then everything changed" beats.
**Reference frames:** /effects/grade-strobe-flicker-frames.webp (12 frames in order; inspiration only, rebuild it, never copy the footage)

## Look
- **A and B:** the same framing in two states (same camera move, so only colour/content changes)
- **odd frames:** colour-shifted versions: a hot orange duotone (#ff5a1f highlights, #2a0d05 shadows) and a teal/green hue-rotate (+120 deg, saturation 140%)
- captions stay on screen, unchanged, through the whole flicker

## Motion (30 fps; 1 frame = 33 ms)
- **sequence (one frame each):** A, A-orange, A-green, B, A, B, B-orange, B, A, B ... ending on B
- **length:** 300-450 ms (9-14f); spacing gets slower at the end (1f, 1f, 1f, 2f, 2f, 3f, then hold B)
- **camera:** keep the slow push-in running continuously underneath (scale 1.00 -> 1.03), no reset
- **exposure:** +10% on the coloured frames so the flicker reads as light, not glitch

## SFX
- a dry tick or film-click on every switch frame, and a soft riser under the whole flicker that ends on the hold

## Rules
- Hard frame switches only, no crossfades, no RGB split or noise (it must read as a clean flicker, not a glitch).
- Maximum 450 ms, once per video.