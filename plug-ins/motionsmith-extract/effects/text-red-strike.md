# Effect: Red Strike (text-red-strike)
A phrase gets a red line drawn through it, then the real line answers below.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A phrase gets a red line drawn through it, then the real line answers below.
**Use it for:** Myth vs truth, 'not this, but this' moments.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-red-strike-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **phrase:** DM Sans 300 italic, 0.045H, #ffffff
- **strike:** 6px, #ff2b2b, rounded caps, 52% of x-height
- **answer:** DM Sans 700 italic, 0.045H, #ffffff
- **position:** upper and lower third around the subject

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** phrase fades/rises per word (120 ms, 50 ms stagger). On the 'not' beat the strike draws left to right (scaleX 0->1 from left). Answer appears 150 ms after the strike ends
- **timing:** strike 250 ms (8f); answer 160 ms (5f)
- **easing:** strike cubic-bezier(0.65, 0, 0.35, 1) (in-out); text cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** struck phrase dims to 55% white while the strike draws
- **exit:** all fades 140 ms together
- **mask:** none

## Fonts (get_assets)
- `font-dm-sans`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
