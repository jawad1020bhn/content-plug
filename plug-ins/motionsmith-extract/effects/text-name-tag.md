# Effect: Name Tag (text-name-tag)
A thin red bar with the speaker's name typed in mono caps and a small title under it.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A thin red bar with the speaker's name typed in mono caps and a small title under it.
**Use it for:** Introducing a guest or expert.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-name-tag-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **bar:** 4px wide, 0.05H tall, #e3262f
- **name:** JetBrains Mono 500, 0.022H, white, uppercase, tracking .12em
- **title:** Space Mono 400, 0.013H, 70% white, uppercase
- **position:** x 0.08, y 0.33 (beside the head)

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** bar scaleY 0->1 from the top; then name types on with a 1-char block cursor; title types after the name
- **timing:** bar 200 ms (6f); name 25 ms (~1f) per character; title starts 120 ms after the name ends, 18 ms per character
- **easing:** bar cubic-bezier(0.16, 1, 0.3, 1) (expo-out); type-on linear
- **emphasis:** cursor blinks 2x at 500 ms then disappears
- **exit:** after 2.5 s hold: text wipes out right-to-left through a mask 200 ms, bar scaleY 1->0 to the bottom 160 ms
- **mask:** rectangular clip right of the bar for the wipe-out

## Fonts (get_assets)
- `font-jetbrains-mono`
- `font-space-mono`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.
