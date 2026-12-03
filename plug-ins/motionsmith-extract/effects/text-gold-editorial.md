# Effect: Gold Editorial (text-gold-editorial)
Stacked condensed capitals: a white line, then a gold one.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

Stacked condensed capitals: a white line, then a gold one.
**Use it for:** Business and coaching clips, offers and outcomes.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-gold-editorial-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **line1:** Oswald 700, 0.045H, #ffffff, uppercase
- **line2:** Oswald 700, 0.045H, gold gradient #ffe08a -> #c8902f (also used as fire gradient #ffd166 -> #ff5a1f for dark-story beats)
- **position:** left third beside the subject

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** each line slides up through a mask
- **timing:** 220 ms (7f), 90 ms stagger
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** gold gradient shine: a 20% wide white band sweeps left to right across line 2 over 600 ms, once, 200 ms after landing
- **exit:** lines slide down out of the mask, reversed order, 160 ms
- **mask:** line-box clip per line

## Fonts (get_assets)
- `font-oswald`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
