# Slot 015 v12 · The Shutters

A clean-slate moving-image cut with three actual graphic passes, not another window or editorial page. The dramatic device comes from the train carriage itself: a staggered bank of optical blades with projected perspective, moving caustics, and direction-dependent occlusion. They peel away at the opening, open in gold on “the light,” and counter-rotate into cool shadow on “darknesses.” Between these moments, the original landscape is given room to move.

- **MotionSmith:** the actual local Framewright renderer draws the three transparent, frame-accurate graphics passes. The licensed tool is installed privately under `plug-ins/`, with only the required renderer files staged under ignored `jobs/`. The scene is original project code.
- **MotionMaxxing:** the GitHub skill is installed at the pinned source revision and its actual GSAP runtime animates the primary English caption lines using `softLand`. The smaller Ḥafṣ Arabic sits on a steady right-to-left baseline.
- **HyperFrames:** the GitHub authoring skill is installed at the pinned source revision and the pinned CLI renders the final HTML composite, including the Framewright plate and the MotionMaxxing caption timeline. The approved recitation is muxed afterward without re-encoding.

Install the tools using [the plug-in setup instructions](../../../plug-ins/README.md), then run:

```sh
tools/renderers/slot015-v12/render.sh final
.venv/bin/python tools/renderers/slot015-v12/qa.py
```

`graphics` stops after producing the MotionSmith graphic passes and composited plate; `check` runs HyperFrames lint. Only original project code is tracked; the pinned GitHub tools can be restored with `bash plug-ins/install.sh`. The build does not contact a hosted motion service or send telemetry. No new footage, sound effects, music, or posting.
