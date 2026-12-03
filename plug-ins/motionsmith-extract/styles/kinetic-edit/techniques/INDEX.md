# kinetic-edit: techniques/INDEX.md

# Techniques index

10 families merged from the per-reel technique ids of the 7 refs (cases/rNN.json -> techniques, shots[].technique). Cost = build effort (low: < 30 lines of code; medium: layout, masks or offscreen canvas; high: needs footage, cut-outs or AI plates).
No family ships as code yet: build them with lib/core.js + lib/draw.js (pure functions of t).

| id | category | when to use | cost | refs |
|---|---|---|---|---|
| [integrated-type](integrated-type.md) | text | Every line of the voice-over | medium | 5/7 (r01 r04 r05 r06 r07) |
| [giant-word-stack](giant-word-stack.md) | text | The hook line and the payoff words | low | 5/7 (r01 r02 r06 r07 r05) |
| [branded-wipe](branded-wipe.md) | transition | Every chapter change | low | 4/7 (r02 r03 r04 r05) |
| [doodle-overlay](doodle-overlay.md) | effect | Jokes and pointing at a detail | low | 4/7 (r07 r04 r01 r03) |
| [silhouette-poster](silhouette-poster.md) | composition | Turns, confessions and the strongest statements | medium | 3/7 (r01 r02 r05) |
| [flat-colour-stage](flat-colour-stage.md) | composition | Every 4-8 s as a reset; the turn line | low | 3/7 (r01 r04 r03) |
| [product-world-graphics](product-world-graphics.md) | effect | Tool and product launches told by a creator | medium | 3/7 (r07 r03 r06) |
| [screen-demo-keyword](screen-demo-keyword.md) | ui | Showing how the tool works in 3-8 s | low | 3/7 (r03 r07 r06) |
| [print-collage](print-collage.md) | composition | Manifesto and story edits that need an identity beyond footage | medium | 2/7 (r04 r05) |
| [floating-word-dark](floating-word-dark.md) | text | Serious, emotional monologues | low | 1/7 (r02) |

Most used: integrated-type (5/7), giant-word-stack, branded-wipe. Pick one sub-look, one branded wipe and 5-7 families per video.
