# Effect: Ink Portal Reveal (ink-portal-reveal)
A small wobbly ink blob opens in the middle of the shot and grows into a round window onto the next scene, then swallows the frame.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

A small wobbly ink blob opens in the middle of the shot and grows into a round window onto the next scene, then swallows the frame.
**Use it for:** Moving from one world to another in a story (season to season, present to past, calm to danger).
**Reference frames:** /effects/ink-portal-reveal-frames.webp (12 frames in order; inspiration only, rebuild it, never copy the footage)

## Look
- **portal:** circle with an organic ink edge (displace the circle mask with turbulent noise, amplitude 3% of radius, noise scale ~40px), next scene inside
- **rim:** 6-10px dark ink ring (#0b0b0b at 85%) with a few splatter drops outside the edge
- **inner frame:** once open, a thin 2px white ring at 92% of the radius, dashed (8px dash / 6px gap), slowly rotating
- **inside:** next scene scaled 1.15 and counter-zooming to 1.0 as the portal grows (parallax)

## Motion (30 fps; 1 frame = 33 ms)
- **start:** blob appears at frame centre (or on the subject) at radius 2% of frame height
- **grow:** radius 2% -> 45% of frame height over 400 ms (12f), easing cubic-bezier(0.7, 0, 0.3, 1) (slow start, fast middle, soft land)
- **hold:** 300-600 ms as a round window; old scene keeps moving around it; dashed ring rotates 20 deg/s
- **swallow:** radius 45% -> 120% (covers the frame) over 200 ms (6f), easing cubic-bezier(0.5, 0, 0.75, 0)
- **edge noise:** animate the noise offset every frame (boiling ink), stronger (5%) while growing fast
- **old scene:** darkens 0 -> 35% and blurs 0 -> 6px while the portal is open

## Layers (bottom to top)
1. current scene (darken + blur)  2. next scene clipped by the noisy circle mask  3. ink rim + splatter  4. dashed ring  5. captions

## SFX
- soft whoosh-in starting on the first frame of the grow, peak on frame 8
- low "thump"/bass drop on the swallow frame; a short reverse-cymbal leading into it works too

## Rules
- Centre the portal on what the viewer looks at. One portal per minute, max.