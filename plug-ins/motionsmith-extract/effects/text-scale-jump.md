# Effect: Scale Jump (text-scale-jump)
A tiny lead-in, then one huge word placed beside or behind the speaker.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A tiny lead-in, then one huge word placed beside or behind the speaker.
**Use it for:** Explainers and creator talks with a key word per line.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-scale-jump-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **lead:** DM Sans 600, 0.022H, #ffffff
- **hero:** Archivo Black 0.09H lowercase tracking -0.04em #ffffff, or Anton 0.25H caps with an orange gradient #ff8a1f -> #e2470c (nasmorph 'PHD')
- **position:** empty side of the frame; hero behind the subject when a person matte exists

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** lead fades 100 ms. hero: scale 0.92->1 + opacity 0->1. Behind-subject caps variant: 2f of pixelated/blocky noise (mosaic 24px -> 0) then sharp
- **timing:** hero 160 ms (5f) on the stressed syllable; pixel variant 66 ms (2f)
- **easing:** cubic-bezier(0.34, 1.56, 0.64, 1) (back-out, ~6% overshoot)
- **emphasis:** slow push-in 1.00->1.04 over the hold (linear)
- **exit:** hard cut with the shot, or opacity 1->0 120 ms
- **mask:** person matte above the hero layer (hero behind the head)

## Fonts (get_assets)
- `font-dm-sans`
- `font-archivo-black`
- `font-anton`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
