# Effect: Quote ticker tape under the chin (ticker-tape)
A real quote scrolls on a CRT strip under the chin, fast-forwards, and punches the fragments that match what's being said.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Look:** the clip fills the frame, face centred. Under the chin, a wide CRT strip. Behind it, far back and blurred, a real screenshot of the software being discussed, panning slower than the strip. A real quote runs along the strip right to left in phosphor mono, verbatim, with the speaker's name and title at the strip's right end. The user marks two fragments to punch.

**Timing (24 fps, about 2 s, then hold):**
- Open tight on the strip, the clip soft and dim behind it.
- A coral packet runs in along the trace at the strip's bottom edge and hits the first marked fragment: it turns coral left to right and a coral underline draws under it.
- The tape fast-forwards in one eased run with horizontal motion blur while the camera pulls out and the clip sharpens.
- When the second marked fragment reaches the centre it gets the same coral punch, then the tape slows to a crawl and the quote loops.

The voice stays as the green wave on the trace under the mouth. Captions sit at least 40 px above the strip.

**Sound:** a soft tape `whir` rising on the fast-forward; a `tick` on each punch.