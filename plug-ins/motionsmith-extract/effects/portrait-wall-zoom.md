# Effect: Portrait Wall Zoom (portrait-wall-zoom)
The screen fills with a wall of small black and white portraits that pans fast, then zoom-blurs through the wall into the next scene.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

The screen fills with a wall of small black and white portraits that pans fast, then zoom-blurs through the wall into the next scene.
**Use it for:** "Thousands of people", "every employee", scale and crowd moments in documentaries.
**Reference frames:** /effects/portrait-wall-zoom-frames.webp (12 frames in order; inspiration only, rebuild it, never copy the footage)

## Look
- **wall:** grid of 8-12 columns of square portrait tiles (B&W, contrast 120%), 4px dark gaps, on #0a0a0a
- **overlay:** thin white line art (circles and lines, 1px, 40%) drawn over the centre as a "network"
- **vignette:** 60% dark at the edges

## Motion (24 fps; 1 frame = 42 ms)
- **cut in:** hard cut to the wall
- **pan:** wall drifts diagonally (up-left) at ~35% of frame height per second with directional motion blur; individual tiles flicker to new faces every 2-3 frames
- **zoom through:** after ~800 ms, radial zoom blur (strength 0 -> 40%) and scale 1.0 -> 2.5 over 300 ms (7f), easing cubic-bezier(0.7, 0, 0.84, 0); the next scene appears through the centre tile and fills the frame
- **total:** about 1.2 s

## SFX
- crowd murmur / camera-shutter clicks under the pan, a whoosh accelerating into the zoom, a low hit when the next scene lands

## Rules
- Use generated or licensed portraits only, never real people without rights; blur or stylise faces.