# Effect: Particles pour into a timeline (split screen) (screen-push)
Split frame: coral particles stream into a timeline box on a CRT screen above the speaker until it's nearly full.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Layout:** top half is a CRT screen, bottom half the clip with the face centred (no stretch, no zoom).

**On the screen, back to front:** a real screenshot of the software's edit page, blurred by distance and slowly panning on an eased curve → the grid → an open-top outlined box that reads as a timeline, with real track names (e.g. V2, V1, A1) down its left side, sitting on the scope trace.

**Motion:** coral beads stream in from the top edge down four smooth bezier lanes and land in neat hex rows from the bottom of the box up, until it's about 85% full. Every bead moves the same way relative to its own landing: it cruises down its lane, then lands with a short decelerating hop over the last few frames. Alternate the lanes so no lane fires twice in a row. Every bead's position must be a pure function of the frame number so renders are deterministic.

The voice is the green wave on the trace left of the box. A green packet runs into the box at the start of each three-word group; a coral packet leaves the box each time a track band fills. The spoken words sit under the trace in coral monospace, three at a time, cross-fading over 4 frames.

**Camera:** tight on the stream entering the box, hold while the rows pack, pull out to the whole screen.

**Sound:** a soft granular `pour` bed, tiny `tick`s thinning as the box fills.