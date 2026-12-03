# Effect: Clean Minimal (text-minimal)
One to three small white words at chest height. Quiet, expensive, never in the way.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

One to three small white words at chest height. Quiet, expensive, never in the way.
**Use it for:** Podcasts, interviews, calm talking-head clips.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-minimal-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **words:** 1-3 per group, split at natural phrase breaks
- **font:** Instrument Sans 600
- **size:** 0.028H
- **color:** #ffffff
- **shadow:** 0 2px 8px rgba(0,0,0,.45)
- **position:** centre, y 0.62 (chest)

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** whole group at once: opacity 0->1, y +6px->0, blur 2px->0
- **timing:** 120 ms (4f), starts on the first syllable of the group
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** none; the key word may be 600->800 weight, never a colour change
- **exit:** hard cut on the next group's first frame (no fade-out), or 80 ms fade at a pause > 600 ms
- **mask:** none

## Fonts (get_assets)
- `font-instrument-sans`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
