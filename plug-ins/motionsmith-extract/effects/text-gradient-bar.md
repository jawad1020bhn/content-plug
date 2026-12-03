# Effect: Gradient Bar (text-gradient-bar)
Small orange serif words; names sit on a magenta-to-purple bar that wipes in.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

Small orange serif words; names sit on a magenta-to-purple bar that wipes in.
**Use it for:** Naming people and figures in documentary edits.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-gradient-bar-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **words:** Playfair Display 400 italic, 0.02H, #ff8a2b
- **name:** Playfair Display 400 italic caps, 0.02H, #ffffff on a bar #d4146f -> #5b2bd8 (left to right), bar height 1.2x text
- **number:** optional big orange gradient number (Anton 0.08H, #ff9a2b -> #e2470c) with the name bar under it ('460 / billion Dollars')
- **position:** centre, y 0.55-0.65

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** words: word by word, opacity 0->1 (100 ms). Name: first word appears with a short bar, bar extends right as each next word arrives
- **timing:** bar extension 120 ms (3f at 24 fps) per word
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** bar gradient slides 20% left during the hold (slow shimmer)
- **exit:** cut with the shot
- **mask:** bar clips the name text

## Fonts (get_assets)
- `font-playfair-display`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.