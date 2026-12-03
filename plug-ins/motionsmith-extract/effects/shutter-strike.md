# Effect: Photo prints fan in and get graded (shutter-strike)
Split frame: photo prints fan in on a CRT screen, then one coral strike runs across them and grades each from grey to colour.

Adapt it to the user's video, style and brand: the numbers are starting points, not a template to copy. Where the chosen style disagrees, the style wins.

**Needs the CRT kit** (build it once per project; every CRT effect shares it): an opaque near-black screen (#101217) with soft scanlines, a slight barrel curve at the edges, a light phosphor glow on text only and a faint flicker, while keeping text crisp. A dark grid of faint lines behind content. A **live scope trace**: one thin horizontal line with a quiet carrier wave; it shows the speaker's voice as phosphor-green amplitude (driven by word timings from a whisper transcript, words.json) and carries small coral (#D97757, or the brand accent) **packets** that travel along it on beats. A caption component that shows the spoken words three at a time. Ink colour #ECE9E2.

**Motion rules:** every value comes from the frame number. Bezier easing only (travel 0.65,0,0.35,1 · enter 0.05,0.7,0.1,1 · decelerate 0.2,0,0,1): no springs, no overshoot, no CSS animation. One camera per effect that holds, travels, holds, with the action during the holds. Farther layers move less (2.5D parallax). Something moves on every frame. Keep content inside an 8% safe area. Never zoom the footage past 1.07 unless the recipe says so.

**Real material only:** real screenshots, real numbers with a source, verbatim quotes. Ask the user for them; never invent a number, quote or label.

**Layout:** top half is a CRT screen; bottom half the clip, face centred, no stretch, with a slow 2.5% push over 3 s. No clip edge may ever show and the top of the head stays inside its half.

**On the screen, back to front:** a real screenshot of the software (e.g. its colour page), blurred by distance and slowly panning → the grid → four photo prints: real screenshots of the features being named, pushed in on each feature, plus one still frame of the speaker. They arrive one after another along one diagonal, sliding down the scope trace into a tidy fan.

**The strike:** a coral packet waits at the head of the trace. When the fourth print lands it strikes along the trace across all four in one eased move, painting the line coral behind it. Each print grades from desaturated to full colour at the moment the strike crosses it. The voice is the green wave on the trace where it crosses the speaker's print.

**Camera:** tight on the first print, follow the prints down the diagonal as they land, follow the strike, then pull out to the whole screen. Spoken words as the caption on the lower half.

**Sound:** a camera `shutter` per print landing; a bright `swish` with the strike.