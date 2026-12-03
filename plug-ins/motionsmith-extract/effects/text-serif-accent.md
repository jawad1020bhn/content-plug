# Effect: Serif Accent (text-serif-accent)
A small bold line, then one glowing red italic serif word.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A small bold line, then one glowing red italic serif word.
**Use it for:** Hooks, punchlines, the one word the video is about.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-serif-accent-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **lead:** Instrument Sans 700, 0.035H, #ffffff
- **accent:** Playfair Display 700 italic, 0.07H, #ff2d3d
- **glow:** 0 0 18px rgba(255,45,61,.7) + 0 0 40px rgba(255,45,61,.35)
- **position:** left-aligned, upper third

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** lead: opacity 0->1, y +8px->0 per word, 40 ms stagger. accent (on its spoken word): scale 1.08->1, blur 6px->0, opacity 0->1
- **timing:** lead 120 ms (4f); accent 220 ms (7f), starts 200 ms after the lead
- **easing:** cubic-bezier(0.16, 1, 0.3, 1) (expo-out)
- **emphasis:** glow breathes once: radius 18->28->18px over 600 ms after landing, then holds
- **exit:** both lines fade 160 ms + y -6px together
- **mask:** none

## Fonts (get_assets)
- `font-instrument-sans`
- `font-playfair-display`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
