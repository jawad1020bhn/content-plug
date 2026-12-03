# Effect: Highlighter News (text-highlighter)
A yellow marker sweeps across a newspaper headline.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A yellow marker sweeps across a newspaper headline.
**Use it for:** Quotes, headlines and evidence.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-highlighter-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **headline:** Libre Baskerville 700, 0.04H, #111111
- **marker:** #ffd400 at 85%, multiply, uneven edges, 1.1x line height

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** marker wipes left to right behind the words (scaleX 0->1 from left), slight 1deg upward slant
- **timing:** 400 ms (12f); a 2-line highlight starts line 2 when line 1 is 80% done
- **easing:** cubic-bezier(0.65, 0, 0.35, 1) (in-out)
- **emphasis:** camera push-in 1.0->1.08 on the headline during the wipe
- **exit:** cut
- **mask:** multiply over the paper

## Fonts (get_assets)
- `font-libre-baskerville`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.