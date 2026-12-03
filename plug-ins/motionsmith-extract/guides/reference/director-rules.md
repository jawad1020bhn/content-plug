# Director rules: what separates premium motion from AI slop

Read this at step 5, before writing the shot list, and keep it open while building scenes. These are hard rules.
**Precedence:** a MotionSmith effect's own recipe wins for that effect (a glow effect may glow), then the chosen style's
DIRECTION, then these rules, then `visual-design.md`.

## 1. Easing: three curves, nothing else
Drive every value from the frame time `t`. Use only these cubic-bezier curves (write one helper, reuse it everywhere):

| Name | Curve | Use for |
|---|---|---|
| `travel` | (0.65, 0, 0.35, 1) | camera moves, objects crossing the frame, morphs |
| `enter` | (0.05, 0.7, 0.1, 1) | things arriving: words, cards, panes, numbers |
| `decel` | (0.2, 0, 0, 1) | landings, settles, the last part of any move |

- No springs, no elastic, no back-ease, no overshoot by default. **One** chosen moment per video may bounce
  (the logo landing, the payoff number); note which in TASTE.md §4.
- No CSS animations, timers or `Math.random()` without a seed: every frame is a pure function of `t`.
- Durations: arrivals 0.25–0.5 s, camera travels 0.8–1.6 s, effects about 1 s or more. Exits are faster than entries.
- Stagger related items 2–3 frames (≈60–100 ms). Never move everything at once.

## 2. One camera: hold, travel, hold
- Each scene has **one camera** with a hold → one eased travel (`travel`) → hold. The action (a number landing, a
  word arriving, a pane opening) happens **during the holds, never during the move**.
- Direction never reverses inside a scene: no push in then pull out, no orbit that turns back. One curve per move,
  never two paths joined (that shows as a kink).
- **2.5D parallax:** build every scene in depth layers (background, mid, subject, foreground UI). Layers farther back
  move less (back ≈ 0.3×, mid ≈ 0.6×, subject 1×, front 1.15×). Far layers are blurred and dimmed by depth.
- Shallow depth of field: the background is out of focus; rack focus to the subject as the camera lands.
- Camera numbers that look filmed: push 1.00 → 1.05–1.08 over a scene; drift 4–8 px on a slow sine. Footage is never
  zoomed past 1.07.
- 3D (three.js / R3F) only when the subject is an object, product or place. One key light from one side, soft rims,
  real shadows. Flat 2D explainers stay 2D.

## 3. Every shot transforms into the next
- No cross dissolves and no fades between scenes. The outgoing scene's key shape (a card, disc, word, lens, bar)
  grows, moves or morphs to become the next scene. Flood the growing shape with the next scene's background colour
  first, then let the next scene ease in (93% → 100% scale).
- Give the source object an anticipation: about 8% squash one pose before it grows.
- Hard cuts are fine on a beat (sound hit, VO word); a match cut keeps one element locked in place across the cut.
- Things meant to appear together arrive together (the card becomes the tile *while* the grid loads).

## 4. Composition
- The thing that matters sits dead centre (an invisible crosshair), centred by its visible bounds, not the file's box.
- All content inside an 8% safe area (9:16: also keep clear of the platform's caption and button zones).
- No text in the frame corners. One focal point per moment; the next focal point appears near the last one.
- End card: perfectly centred, no drift; tagline/URL a third to half the wordmark size, low and centred.

## 5. Always moving, then still
- Every frame has something moving: a few px of drift, a breathing box (±1.5%), an LED shimmer, a slow pan behind.
  A frozen frame reads as a mistake.
- Exception: the last 0.7–1 s of the video holds completely still so it reads and loops.
- Fast first, then slow for longer. First drafts are almost always too quick; when in doubt slow a move by 30–50%.

## 6. Text
- Brand or style font, sentence case, short lines, tight tracking (about −2 to −3%).
- Words arrive one by one: blur 12 → 0 px, opacity 0 → 1, rise 20 → 0 px, `enter` curve, 60–90 ms stagger, and leave the
  same way. No hard wipe edge, no letter-by-letter fades, no scale pops.
- Captions: real word timings from the transcript (`beats.json`), 3 words at a time, a word shorter than 3 frames joins
  the one before it.
- Numbers in a tabular figure font (e.g. Inter 800, `font-variant-numeric: tabular-nums`) so they don't jitter.

## 7. Real material only
- Real logos, real screenshots of the real product, real numbers the user gave you (with their source), quotes word for
  word. Never invent a number, quote, review, logo or UI. If something is missing, ask; if the user can't give it, show
  neutral grey placeholder bars, never fake text.
- Rebuild anything the camera gets close to as vector (icons, wordmarks) so it stays sharp at 4K.
- Clean screenshots: hide personal details, avatars and notification badges.

## 8. The Never list (add it to every scene brief you write for yourself)
No neon glow unless the style is built on glow · no particle bursts or sparkles · no crossfades · no bouncy easing on
everything · no camera shake · no lens flares · no light leaks · no glowing grid floors · no gradient washes · no drop
shadows from 2010 · no text in the corners · no glitch/chromatic-aberration "edited" look · nothing that looks like a
template.

## 9. Self-check before showing any frame (look at the storyboard sheet with these questions)
| Check | Pass when |
|---|---|
| Transform | each shot visibly becomes the next; no dissolve anywhere |
| Centre | the subject of every frame is on the crosshair |
| Depth | at least 3 layers with different blur/scale; background soft |
| Camera | hold → travel → hold; action lands in the holds |
| Real | every number, quote, logo and screen is real and sourced |
| Never | nothing from §8 is on screen |
| Taste | it matches the picked taste references (TASTE.md §2) in light, colour, type and density |

If any check fails, fix it before showing the user. If a first pass looks flat, say so plainly and do a second pass:
more depth, slower holds, one stronger transformation. The second pass is usually the good one.
