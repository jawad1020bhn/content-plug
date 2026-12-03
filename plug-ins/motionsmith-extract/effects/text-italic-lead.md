# Effect: Italic Lead-in (text-italic-lead)
A light italic lead-in stacked over a bold italic word that sits behind the head.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A light italic lead-in stacked over a bold italic word that sits behind the head.
**Use it for:** Lifestyle, real estate and personal-brand reels.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-italic-lead-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **lead:** DM Sans 300 italic, 0.035H, 75% white
- **hero:** DM Sans 800 italic, 0.06H, #ffffff, tracking -0.03em
- **position:** top third, overlapping the head (hero behind the subject)

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** each word rises 8px with opacity 0->1 and blur 3px->0
- **timing:** 140 ms (4f) per word, 60 ms stagger; hero waits for its spoken word
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** hero tracking -0.06em -> -0.03em while it enters (letters settle outward)
- **exit:** lead fades first (100 ms), hero 80 ms later (120 ms)
- **mask:** person matte above the hero

## Fonts (get_assets)
- `font-dm-sans`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
