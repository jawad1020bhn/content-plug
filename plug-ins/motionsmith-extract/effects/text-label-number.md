# Effect: Label + Number (text-label-number)
A small yellow label over a big black serif number.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A small yellow label over a big black serif number.
**Use it for:** Dates, counts and key figures (also: red number over an outlined 'YEARS AGO' box).  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-label-number-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **label:** Playfair Display 700, 0.025H, #1a1a1a on #f2d22e, padding 0.2em 0.5em
- **number:** Abril Fatface, 0.1H, #111111

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** label slides in from the left 30px with its box wiping right; number types digit by digit
- **timing:** label 200 ms (6f); digits 60 ms (2f) each
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** last digit lands with scale 1.08->1 (100 ms)
- **exit:** fade 160 ms
- **mask:** label box clip for the wipe

## Fonts (get_assets)
- `font-playfair-display`
- `font-abril-fatface`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.