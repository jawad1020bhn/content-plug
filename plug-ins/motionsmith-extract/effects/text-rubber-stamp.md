# Effect: Rubber Stamp (text-rubber-stamp)
Two lines of distressed capitals, black then red, stamped on paper.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

Two lines of distressed capitals, black then red, stamped on paper.
**Use it for:** Verdicts and turning points: REJECTED, BANNED, PROVEN.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-rubber-stamp-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **line1:** Archivo Black, 0.05H, #2b2b2b
- **line2:** Archivo Black, 0.05H, #e8505b
- **texture:** distressed ink mask

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** each line slams: scale 1.25->1 + opacity 0->1
- **timing:** 90 ms (3f) each, line 2 one frame (33 ms) after line 1 lands
- **easing:** cubic-bezier(0.5, 0, 0.75, 0)
- **emphasis:** 3px shake 2f on line 2
- **exit:** hard cut
- **mask:** distressed ink texture

## Fonts (get_assets)
- `font-archivo-black`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.