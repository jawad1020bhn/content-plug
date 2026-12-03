# Effect: Scattered Serif (text-scatter-serif)
Tiny italic serif words appear one by one at scattered spots until the sentence fills the dark frame.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

Tiny italic serif words appear one by one at scattered spots until the sentence fills the dark frame.
**Use it for:** Eerie or poetic lines, intros and endings.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-scatter-serif-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **text:** Cormorant Garamond 500 italic, 0.018H, #e8e8e8
- **layout:** each word at its own spot in a loose cloud across the middle 60% of the frame, never on a grid; reading order still left-to-right, top-to-bottom
- **background:** near-black grainy texture, dust particles

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** each word: opacity 0->1 + blur 3px->0, no movement
- **timing:** 200 ms (6f) per word, on its spoken word (about 300-500 ms apart)
- **easing:** cubic-bezier(0.65, 0, 0.35, 1) (in-out)
- **emphasis:** the final word (e.g. 'darkness.') lands 1.2x size; earlier words stay
- **exit:** all words fade together 400 ms, or a 1-frame white flash then red flash then cut (earn.edits)
- **mask:** none

## Fonts (get_assets)
- `font-cormorant-garamond`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.