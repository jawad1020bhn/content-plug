# Effect: Document pages flip while a counter climbs (page-flip-counter)
A tall CRT tube beside the head flips through a real document's pages while a counter climbs to its real count.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Look:** the clip fills the frame, face centred. In the clear column beside the head, a tall CRT tube showing a stack of dark pages. A counter in a heavy sans with tabular figures sits above the stack, with what it counts written under it (pages, entries…). The document's real name sits small above. Pages show plain grey bars, never invented text.

**Timing (24 fps, about 2 s, then hold):**
- Open tight on the counter, footage soft and dim behind it.
- Sixteen pages swing down onto the stack on their top edges, landing closer and closer together, while the counter ticks up toward the real number. Each landing fires a coral packet on the trace under the stack; the voice is green at the end nearest the speaker.
- The camera pulls out: the tube settles into its column and turns toward the speaker, and the footage racks into focus.
- The last page lands slower, carrying a coral caret, and the counter lands on the exact number. Then the real section title types onto the page in phosphor mono, with source and date fading in below.

Spoken words as the caption under the chin.

**Sound:** paper `flip`s speeding up with the pages; one firm `tick` on the final number.