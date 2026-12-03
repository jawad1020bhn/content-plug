# Effect: Script Overlap (text-script-overlap)
Bold italic sans words build a stack, and a thin script word is laid over them like a signature.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

Bold italic sans words build a stack, and a thin script word is laid over them like a signature.
**Use it for:** Cinematic motivation edits and podcast clips over B-roll.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-script-overlap-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **words:** Instrument Sans 700 italic, 0.07H, #f2f2f2, tracking -0.03em, lowercase, line-height 0.85 (lines touch)
- **script:** Instrument Serif italic, 0.11H, #ffffff at 75%, thin; overlaps the line above and below (e.g. 'The' over 'going through / same thing')
- **accent:** optional one word in coral #e98a6e (virexa 'peer group')
- **position:** right or left third, stack right-aligned

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** one word per spoken word, each pops in place: opacity 0->1, scale 1.06->1, no slide. Script word fades 0->75% with blur 4px->0
- **timing:** sans word 66 ms (2f) on its first syllable; script word 160 ms (5f)
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** stack grows downward; earlier lines never move
- **exit:** whole stack cuts out with the shot change
- **mask:** none; text may cross objects

## Fonts (get_assets)
- `font-instrument-sans`
- `font-instrument-serif`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
