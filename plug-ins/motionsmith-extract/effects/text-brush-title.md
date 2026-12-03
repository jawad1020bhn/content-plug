# Effect: Brush Title (text-brush-title)
A two-size yellow hand-brushed title with one red word, over a story scene.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A two-size yellow hand-brushed title with one red word, over a story scene.
**Use it for:** Folklore, history and spooky stories.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-brush-title-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **line1:** Caveat Brush, 0.05H, #f2c21b, slight -4deg tilt
- **line2:** Caveat Brush, 0.028H, #f2c21b
- **line3:** Caveat Brush, 0.028H, #ffffff with the key word #e8231a
- **shadow:** 0 2px 6px rgba(0,0,0,.7)
- **position:** top quarter, left-aligned, slightly rotated

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** word by word: opacity 0->1 + blur 4px->0 + x -6px->0
- **timing:** 160 ms (5f) per word, in voice timing (words that are not said yet stay hidden)
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** red key word fades in last with a 1.1->1 scale
- **exit:** whole title fades 200 ms
- **mask:** none

## Fonts (get_assets)
- `font-caveat-brush`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.