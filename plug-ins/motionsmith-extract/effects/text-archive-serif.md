# Effect: Archive Serif (text-archive-serif)
One elegant black italic serif word, slightly tilted, on paper.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

One elegant black italic serif word, slightly tilted, on paper.
**Use it for:** Vox-style essays: single words that land between visuals.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-archive-serif-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **text:** Playfair Display 700 italic, 0.045H, #1a1a1a
- **tilt:** random -8deg to 8deg
- **surface:** grid paper or plain wall

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** fade 0->1 + drift 2% of width in the reading direction + rotate 2deg toward its tilt
- **timing:** 400 ms (12f)
- **easing:** cubic-bezier(0.65, 0, 0.35, 1) (in-out)
- **emphasis:** keeps drifting 1%/s during the hold (linear)
- **exit:** fade 200 ms
- **mask:** multiply blend so paper texture shows through

## Fonts (get_assets)
- `font-playfair-display`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.