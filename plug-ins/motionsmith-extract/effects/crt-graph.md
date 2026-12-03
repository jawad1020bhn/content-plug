# Effect: CRT bar graph under the chin (crt-graph)
A small CRT tube under the speaker's chin where three green columns climb to real numbers on a live trace.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Look:** the clip fills the frame, face centred. Under the chin sits a CRT tube. Inside it, far back and out of focus, a real screenshot of the product being discussed, pushed in on its most recognisable area. In front: three phosphor-green columns standing on the scope trace. Each column's label sits in two lines under it; numbers in a heavy sans (Inter 800) with tabular figures.

**Timing (24 fps, about 2 s, then hold the last frame):**
- Open tight on the tube powering on. Anchor the camera on the tube's top edge so the tube never rises over the chin.
- Hold while the columns climb. A coral packet runs in along the trace and arrives exactly as each column lands on its number.
- Pull out to reveal the speaker: the tube tilts back a few degrees and settles, the screenshot pans and pulls out slower than the columns (parallax), and the footage racks into focus as the camera lands.

Spoken words as the caption, timed to the clip.

**Sound:** a low CRT hum and click on power-on, a soft `tick` per column landing, nothing over stressed words.

**Mistakes:** numbers without a source; the tube covering the mouth; columns landing during the camera move.