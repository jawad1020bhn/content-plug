# Effect: Glow Keyword (text-glow-key)
The keyword lands on a soft frosted pill with a faint green glow.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

The keyword lands on a soft frosted pill with a faint green glow.
**Use it for:** Highlighting one term the viewer should remember.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-glow-key-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **echo:** Inter 400, 0.025H, 80% white (the spoken word, small)
- **key:** Inter 700, 0.035H, #ffffff
- **pill:** rgba(255,255,255,.18), backdrop blur 8px, radius 999px, outer glow #b6ffb0 at 30%
- **position:** centre, y 0.55

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** pill scaleX 0.8->1 + opacity 0->1 from centre; key fades in 120 ms after the pill starts
- **timing:** pill 200 ms (6f); key 120 ms (4f)
- **easing:** cubic-bezier(0.34, 1.56, 0.64, 1) (back-out, ~6% overshoot)
- **emphasis:** glow opacity 30% -> 55% -> 30% once (500 ms)
- **exit:** key fades 100 ms, pill scaleX 1->0.9 + fade 140 ms
- **mask:** none

## Fonts (get_assets)
- `font-inter`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
