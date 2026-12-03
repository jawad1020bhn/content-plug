# Effect: Pointer Italic (text-pointer-italic)
One light italic serif word blurs in beside the subject and a dotted line curves to it.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

One light italic serif word blurs in beside the subject and a dotted line curves to it.
**Use it for:** Naming the thing on screen: a skill, a product, a quality.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-pointer-italic-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **word:** Instrument Serif italic, 0.045H, #ffffff at 90% (on dark or saturated backgrounds)
- **pointer:** 1.5px dotted line #ffffff at 70%, curved 30-45deg, from under the word to the object
- **position:** near the object, top-left of it

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** word: motion-blurred streak from 40px left + blur 10px->0 + opacity 0->1 (hc.prath 'Taste', 'Timing')
- **timing:** word 100 ms (3f) at 25-30 fps; pointer draws on (stroke-dashoffset) 160 ms (5f) starting at word land
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** when the next word replaces it, the old word stays as a 30% opacity ghost, blur 6px, drifting 10px, for 300 ms
- **exit:** cut to next word with the ghost trail above
- **mask:** none

## Fonts (get_assets)
- `font-instrument-serif`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.