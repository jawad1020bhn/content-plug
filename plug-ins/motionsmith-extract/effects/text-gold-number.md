# Effect: Gold Number (text-gold-number)
A tiny two-line lead-in over a huge gold number.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A tiny two-line lead-in over a huge gold number.
**Use it for:** Prices, results and stats.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-gold-number-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **lead:** Inter 600, 0.018H, #ffffff, uppercase, 2 lines
- **number:** Anton, 0.12H, gold gradient #ffe08a -> #c8902f, inner shadow
- **position:** left third

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** lead fades 120 ms; number counts up from 0 (fixed-width digits, separators appear as reached)
- **timing:** count 600 ms (18f)
- **easing:** count uses cubic-bezier(0.22, 1, 0.36, 1) so it slows into the final value
- **emphasis:** on the final value: 1-frame brighten (+25% exposure) and scale 1.04->1 over 120 ms
- **exit:** fade 160 ms
- **mask:** none

## Fonts (get_assets)
- `font-inter`
- `font-anton`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
