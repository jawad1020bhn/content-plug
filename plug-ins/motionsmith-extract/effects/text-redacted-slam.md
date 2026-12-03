# Effect: Redacted Slam (text-redacted-slam)
A huge red word slams down from full screen with motion blur, one letter censored.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A huge red word slams down from full screen with motion blur, one letter censored.
**Use it for:** Dark-history beats: DE*D, BANNED, K*LLED.  (a text effect for motion-graphics videos)
**Reference frames:** /effects/text-redacted-slam-frames.webp (12 frames of the animation in order; inspiration only, rebuild it, never copy the footage)

## Look (sizes are fractions of the frame height H)
- **top:** Bebas Neue, 0.03H, #ffffff, uppercase ('FEARED THE')
- **word:** Anton, 0.08H final, #ff1a1a, one letter replaced by '*'
- **position:** centre, just above the subject
- **grade:** background desaturates to B&W with radial zoom blur right after the hit

## Motion (frames at 30 fps unless noted; 1 frame = 33 ms)
- **enter:** word starts at ~6x scale filling the frame (heavy motion blur, red flash frame), shrinks to final size; top line fades in during the last 3f
- **timing:** slam 230 ms (7f); top line 100 ms (3f)
- **easing:** cubic-bezier(0.7, 0, 0.84, 0) then hard stop (no overshoot)
- **emphasis:** on landing: 1 red full-frame flash at 40%, background goes B&W + 8% zoom blur over 100 ms
- **exit:** cut
- **mask:** none

## Fonts (get_assets)
- `font-anton`
- `font-bebas-neue`

## Rules
- 1-3 words on screen unless the spec builds a stack. No boxes unless the spec has one.
- Colour only where the spec says. Never cover the face. Keep inside the safe area.
- Word timings within 80 ms of the voice (enter on the first syllable). Lock SFX hits to the enter/emphasis frames.