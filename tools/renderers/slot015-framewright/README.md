# Slot 015 v4 · Framewright project

Original Canvas scene modules plus the user-provided MotionSmith v3.8.0 helper at build time. `prepare.py` stages only four required helper files beneath ignored `jobs/`; no MotionSmith engine files are vendored in this directory. A native frame cache makes Chrome decoding independent of video seeking or codec availability. The caption layer uses the checked QPC Hafs and Saheeh text and browser shaping, with the shipped repository fonts.

After installing your private MotionSmith copy as described in [the plug-in setup instructions](../../../plug-ins/README.md), run from the repository root:

```sh
tools/renderers/slot015-framewright/render.sh proof  # storyboard sample frames
tools/renderers/slot015-framewright/render.sh final # full 1080×1920 render + unchanged AAC from retained Slot 015 v2
.venv/bin/python tools/renderers/slot015-framewright/qa.py
```

`render.sh layers` optionally renders a clean picture pass plus a transparent ProRes 4444 typography pass and a WAV voice stem to the ignored job folder. The final Instagram MP4 always uses the original AAC without re-encoding. The helper intentionally refuses to overwrite a private render; use a fresh job output directory or move the existing job output aside before repeating a pass.

The default Linux x64 path uses a pinned Chromium from npm without a remote browser download. `MVD_CHROMIUM` may point to a different compatible local executable. MotionSmith probes real GPU availability before using its CPU path; no output dimensions, captions, or layers are dropped on that path.

## v10.0 · Darkness / Light

The `v10/` folder is a separate editorial scene, with a split-film-to-full-bleed transition and original picture and typography layers. Use `SLOT015_CUT=v10` to select it; omitting the variable still selects v4.

```sh
SLOT015_CUT=v10 tools/renderers/slot015-framewright/render.sh final
SLOT015_CUT=v10 tools/renderers/slot015-framewright/render.sh verify-layers
.venv/bin/python tools/renderers/slot015-framewright/v10/qa.py
```

`verify-layers` writes isolated picture and transparent typography stills for QA under the private job directory. Framewright refuses to overwrite the isolated sample directory; move the existing `check` directory aside when regenerating samples.

## v11 · Full-bleed cinematic cut

Select `SLOT015_CUT=v11`. This cut removes the print treatment completely. It keeps the original native portrait framing with a small camera move, moving light/shadow and a graded caption field. `v11/captions.js` checks that the reflowed English has exactly the original wording. Arabic is a smaller right-to-left single line in the KFGQPC Ḥafṣ font, with no letter-by-letter motion or altered Qur’anic marks.

```sh
SLOT015_CUT=v11 tools/renderers/slot015-framewright/render.sh final
SLOT015_CUT=v11 tools/renderers/slot015-framewright/render.sh verify-layers
.venv/bin/python tools/renderers/slot015-framewright/v11/qa.py
```
