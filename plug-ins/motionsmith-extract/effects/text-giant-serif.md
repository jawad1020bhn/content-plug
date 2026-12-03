# Effect: Giant Serif (text-giant-serif)
Single italic serif words in voice timing, and the key word fills the whole frame, cropped at the edges.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

Single italic serif words in voice timing, and the key word fills the whole frame, cropped at the edges.
**Use it for:** Numbers and punchlines in business documentaries.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-giant-serif-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **flow:** Instrument Serif italic, 0.06H, #ffffff on footage (soft shadow 0 2px 10px rgba(0,0,0,.6)) or #222222 on white
- **giant:** Fraunces 700 italic, 0.45H, #2a2a2a on #f7f7f7, wider than the frame (both ends cropped)
- **position:** flow words centre, y 0.5

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** flow: one word at a time, hard cut in (0f) on its syllable. Giant: whole word slides horizontally 12% of width across the hold
- **timing:** flow word holds until the next word; giant word slide 1.0 s, motion blur on
- **easing:** giant slide linear (constant drift)
- **emphasis:** trailing punctuation (',' '.') is kept - it sets the rhythm
- **exit:** cut
- **mask:** frame edge crops the giant word

## Fonts (get_assets)
- `font-instrument-serif`
- `font-fraunces`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.