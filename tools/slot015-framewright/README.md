# Slot 015 v4 · Framewright project

Original Canvas scene modules plus the user-provided MotionSmith v3.8.0 helper at build time. `prepare.py` stages only four required helper files beneath ignored `jobs/`; no MotionSmith engine files are vendored in this directory. A native frame cache makes Chrome decoding independent of video seeking or codec availability. The caption layer uses the checked QPC Hafs and Saheeh text and browser shaping, with the shipped repository fonts.

From the repository root:

```sh
tools/slot015-framewright/render.sh proof  # storyboard sample frames
tools/slot015-framewright/render.sh final # full 1080×1920 render + unchanged v3 AAC
.venv/bin/python tools/slot015-framewright/qa.py
```

`render.sh layers` optionally renders a clean picture pass plus a transparent ProRes 4444 typography pass and a WAV voice stem to the ignored job folder. The final Instagram MP4 always uses the original AAC without re-encoding. The helper intentionally refuses to overwrite a private render; use a fresh job output directory or move the existing job output aside before repeating a pass.

The default Linux x64 path uses a pinned Chromium from npm without a remote browser download. `MVD_CHROMIUM` may point to a different compatible local executable. MotionSmith probes real GPU availability before using its CPU path; no output dimensions, captions, or layers are dropped on that path.
