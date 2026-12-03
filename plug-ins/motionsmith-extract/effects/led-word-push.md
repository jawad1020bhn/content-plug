# Effect: Words push through an LED wall (led-word-push)
The spoken words push through a dark LED dot-matrix wall one at a time, each new word replacing the last in depth.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Look:** the clip itself is not shown. The words play on a dark LED dot-matrix wall seen through the CRT tube, in a heavy sans (Inter ExtraBold), sized so each word fills the safe-area width, with a size cap for short words.

**Depth stack:** one continuous depth value eases forward on every spoken beat. Each new word pushes through the wall from behind (small, blurred, dim) while the previous word recedes up and back into the dots (scales down, blurs, fades) in the same eased move, and disappears one step further back. A word shorter than 3 frames joins the word before it so nothing pops for one frame. Use real word timings.

**Trace:** a scope trace runs under the words; the voice talks at the centre in green and pulses on every push, sending two packets outward along the line.

**Ambient:** the LEDs shimmer, slow patches of the wall brighten and dim, the carrier wave hums, and one slow eased camera drift crosses the wall (about 8 px over 2 s). The wall bleeds past the frame so the drift never shows an edge.

**Sound:** a soft digital `blip` on each push, kept under the voice.