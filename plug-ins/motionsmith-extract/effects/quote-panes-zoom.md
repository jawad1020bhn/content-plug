# Effect: Quote panes land beside the head (quote-panes-zoom)
During a slow push on the head, two see-through CRT panes land beside it carrying a real quote.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Before placing anything:** find the pixel bounds of the head in the clip.

**Panes:** translucent dark glass with backdrop blur, a thin keyline, slowly rolling scanlines, phosphor text with a slight RGB split, angled a few degrees toward the head in perspective. Pane 1 hangs above and to the right of the head, anchored by its bottom edge. Pane 2 sits beside the shoulder, anchored by its top edge, its top clear under the jaw; it never covers the face. They carry only verbatim fragments of a real quote, with the speaker's name and role, and a short lead-in above each fragment taken from the same sentence.

**Trace:** a scope trace runs from pane 1, over the hair, down the gap beside the head, into pane 2. The voice shows as green amplitude beside the head. A green packet runs from the head along the trace to each pane as it lands, laying the line as it goes, and the pane answers on the line in coral.

**Motion:** both panes land on one eased path: down 60 px with a 4° settle, decelerating, over 6 frames, words appearing two per frame. When pane 2 lands, pane 1 shifts 10 px further out and sinks back a little.

**Camera:** hold while pane 1 lands, one push from 1.015 to 1.07 anchored on the middle of the head, hold while pane 2 lands. A 6 px sine drift throughout; panes and trace ride the drift slightly more than the footage (parallax).

**Sound:** a soft glass `tick` per pane; a faint data chirp as each packet arrives.