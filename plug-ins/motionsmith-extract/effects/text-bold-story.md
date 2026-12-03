# Effect: Bold Story (text-bold-story)
Heavy yellow capitals with a hard drop shadow for story beats.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

Heavy yellow capitals with a hard drop shadow for story beats.
**Use it for:** Brand stories and documentaries told to camera.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-bold-story-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **text:** Anton, 0.07H, #ffc61a, uppercase (or white italic caps with a soft gradient, virexa 'COMBINATION')
- **shadow:** 0 4px 0 rgba(0,0,0,.6), soft grunge texture at 15%
- **position:** centre

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** slam: scale 1.3->1, opacity 0->1
- **timing:** 100 ms (3f)
- **easing:** cubic-bezier(0.5, 0, 0.75, 0) into the hit, no overshoot
- **emphasis:** 1-frame white flash (text fill #ffffff) on landing + 2f camera shake 4px
- **exit:** hard cut
- **mask:** none

## Fonts (get_assets)
- `font-anton`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
