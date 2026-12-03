# Effect: Year Stamp (text-year-stamp)
A bold serif year pressed into the paper like an ink stamp.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A bold serif year pressed into the paper like an ink stamp.
**Use it for:** Dates and chapter openers in history explainers.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-year-stamp-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **text:** Abril Fatface, 0.07H, #2a2a2a, multiply blend, ink-grain mask
- **tilt:** -10deg

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** stamp: scale 1.15->1 + opacity 0->1
- **timing:** 80 ms (2-3f)
- **easing:** cubic-bezier(0.5, 0, 0.75, 0) (accelerates into the paper)
- **emphasis:** 2-frame shake 3px on impact; ink grain mask shifts once
- **exit:** hold to cut
- **mask:** ink-grain luma mask, 10% holes

## Fonts (get_assets)
- `font-abril-fatface`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.