# Effect: Words type into a pane beside the head (word-scope)
Each spoken word leaves the trace as a green packet, climbs beside the head and types itself into a see-through pane.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Look:** the clip fills the frame, face centred. A scope trace runs under the mouth. Beside the head, a see-through CRT pane (dark glass, rolling scanlines, angled a few degrees toward the speaker) opens at the top left. There is no separate caption: the pane is the caption.

**Per word (real word timings, one row per spoken word):** a green wave packet leaves the trace, runs under the chin, rounds the corner and climbs a vertical trace beside the head, leaving a short fading trail. When it reaches the pane a tick reaches from the trace to the pane, a coral block caret types the word with a slight RGB split, and the trace swells coral where it landed. The pane grows one row per word; older rows dim slightly; the caret breathes on the newest word.

**Camera:** hold, push from 1.01 to 1.03 anchored on the head, hold, with a slow sine drift. The pane moves slightly more than the footage (parallax). About 2 s, then hold the last frame.

**Sound:** a soft key `click` per word, very low under the voice.