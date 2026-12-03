# Effect: Timeline cuts a clip per word (split screen) (timeline-scrub)
Split frame: a playhead on a CRT timeline drops a clip of the speaker onto the track for every word they say.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Layout:** a CRT screen on top; the clip below with the whole head inside the safe area.

**On the screen:** an editing timeline with three real track or layer names (from the user) that come in staggered, a coral playhead with a timecode above it. Far back and blurred, a real screenshot of the editing software pans behind the tracks. The scope trace is the track's baseline, green on the voice.

**Per word (real word timings):** a green packet runs along the trace to the playhead. When it arrives, a clip block with a thumbnail of the speaker drops onto the picture track at the playhead and its linked audio opens on the audio track. The playhead crosses the block for as long as the word lasts while the audio fills with a green waveform, the timecode counts with the scrub, and the trace swells coral at the playhead's foot. The playhead's position is one smooth curve through all the block edges: it never stops dead or moves back.

**Camera:** open tight on the playhead at 1.3, follow it right as the first blocks land, then pull out to 1.0 and hold. Spoken words in coral mono under the trace, three at a time. About 2 s, then hold.

**Sound:** a tiny `snap` per block landing.