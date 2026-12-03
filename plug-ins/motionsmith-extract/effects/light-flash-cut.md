# Effect: Light Flash Cut (light-flash-cut)
A warm orange light sweeps across the shot from one side, blows out to white for two frames, and cuts hard into a cold dark scene.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A warm orange light sweeps across the shot from one side, blows out to white for two frames, and cuts hard into a cold dark scene.
**Use it for:** Hook openers and mood flips (warm -> cold, calm -> serious).
**Reference frames:** /effects/light-flash-cut-frames.webp (12 frames in order; inspiration only, rebuild it, never copy the footage)

## Look
- **light:** a soft-edged vertical band (gradient #ff3b1f -> #ff9a3c -> #fff2c8 at its core), screen blend over the shot
- **blow-out:** full frame #fffaf0 with a slight warm cast
- **after:** next scene cold and dark (blue-grey grade, lifted blacks #0d1117)

## Motion (24 fps; 1 frame = 42 ms)
- **sweep:** band enters from the left edge and widens to cover the frame over 125 ms (3f), easing cubic-bezier(0.5, 0, 0.75, 0) (accelerating)
- **white:** 2 frames (83 ms) of near-white; on the 2nd frame a thin bright vertical sliver (8% width) remains at the right edge
- **cut:** hard cut to the next scene on frame 6; it starts already moving (no ease-in)
- **text:** the first word of the next line appears 2-3 frames after the cut

## SFX
- quick air whoosh rising across the sweep, a bright "flash" hit (camera flash / short impact) on the first white frame, silence or low room tone on the cut

## Rules
- Keep it under 250 ms total. Use the warm colour of the outgoing shot for the band.