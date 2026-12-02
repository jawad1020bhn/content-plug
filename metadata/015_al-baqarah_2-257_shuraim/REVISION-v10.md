# Slot 015 v10.0 · Darkness / Light

This is a new **moving print editorial**, not a variation on the rounded-window card. It was authored as full-height picture and typography layers and rendered by the actual MotionSmith 3.8.0 local Framewright helper. The MotionSmith Kinetic Edit references for print collage, oversized type and a shared transition language informed the treatment; no reference artwork or soundtrack was reused.

| Film beat | Treatment |
|---|---|
| **I. The Passage** · opening | Ink-on-paper folio, with three staggered views sampled from the original train shot. Moving footage and the headline are visible on frame one. |
| **II. The Reveal** · 5.88 s | On “the light,” the gutters close, the strips synchronize into the intact full-height scene, and a brief gold wash travels with the new headline. |
| **III. The Reversal** · 7.94 s | Deep green shadows replace the paper palette. Ink shutters descend on “darknesses” (17.31 s); the caption area stays legible. |
| **IV. The Warning** · 19.00 s | The image folds back to the paper layout. After the verse, the film returns to the opening composition. |

The folio headlines are editorial; the verified Arabic and English verse text appears separately as captions. The original Pinterest shot, QPC Hafs Arabic, Saheeh International English and Saud Ash-Shuraim voice master are retained. The AAC payload and packet timing are identical to v4. No music, effects audio, or clip audio was mixed in. These are pacing and legibility decisions; no Instagram retention measurement is claimed.

Build: `SLOT015_CUT=v10 tools/slot015-framewright/render.sh final`. For independent picture and caption samples run the same command with `verify-layers`, then `.venv/bin/python tools/slot015-framewright/v10/qa.py`.
