# Effect: Two logos bridged over the head (logo-bridge)
Two logos orbit the head on small CRT discs, a trace arcs between them and packets cross on key words.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Look:** the clip fills the frame, face centred. Two official logos (from the user) sit on small dark CRT discs left and right of the head, inside the safe area, never on the face. A scope trace grows from each disc and arcs over the hair. At the top of the arc a see-through CRT pane powers on and types a short real term in phosphor mono, with its expansion under it.

**Orbit:** the discs slowly orbit the head in 2.5D for the whole clip: the front one is bigger and lower and swings back; the back one is smaller, higher, a little soft, and comes forward.

**Packets:** on each word onset the user marks, a coral packet leaves the left disc and a green one leaves the right; they cross under the pane exactly on the onset, the pane's keyline flashes coral and green, and each disc answers with a ring when the other's packet arrives.

**Camera:** hold at 1.012, one eased push to 1.05 anchored on the head, hold, with a small drift. Spoken words as the caption under the chin. About 2 s, then hold the last frame.

**Sound:** a small `ping` per crossing; a soft power-on for the pane.