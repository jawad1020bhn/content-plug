# Effect: Caps Stack (text-caps-stack)
A thin lowercase lead-in over one word in heavy capitals.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A thin lowercase lead-in over one word in heavy capitals.
**Use it for:** Values and principles: TRUST, TRANSPARENCY, RESULTS.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-caps-stack-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **lead:** Inter 300, 0.035H, #ffffff, lowercase
- **caps:** Archivo 800, 0.05H, #ffffff, uppercase, tracking -0.01em
- **position:** top third, caps may pass behind the head

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** lead fades 120 ms; caps slide up 100% of their height through a mask
- **timing:** caps 180 ms (5-6f), starts on its spoken word
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** none
- **exit:** caps slide out upward through the same mask 160 ms, lead fades with it
- **mask:** line-box clip (overflow hidden) per line

## Fonts (get_assets)
- `font-inter`
- `font-archivo`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
