# Motion plug-ins

These paths contain the **full source trees** when installed, not just install links:

| Folder | Contents | Versioning |
|---|---|---|
| [`hyperframes/`](hyperframes/) | Full CLI/engine source, skills, registry, and examples. Start at `skills/hyperframes/SKILL.md`. | Git submodule pinned to `15fdd4225cb30f691b3289c6daf729fe6f20f7c6` |
| [`motionmaxxing/`](motionmaxxing/) | Full skill, reference library, GSAP runtime, scripts, and examples. Start at `SKILL.md`. | Git submodule pinned to `8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c` |
| `motionsmith-extract/` | Full privately supplied MotionSmith bundle: Framewright engine, guides, effects, and styles. Start at `engine/SKILL.md`. | Local only under the MotionSmith license; do not commit or redistribute the bundle. |
| [`toolkit/`](toolkit/) | Shared runnable HyperFrames CLI (`0.10.10`), Playwright, and Linux headless Chromium dependencies for the repository recipes. | Package manifest and lockfile are tracked; installed dependencies are local. |

## Set up a fresh checkout

A clone made with `git clone --recurse-submodules` includes both open-source trees. In an existing
Git checkout, run from the repository root:

```sh
bash plug-ins/install.sh            # populate the full pinned source trees
bash plug-ins/install.sh --runtime  # also install the locked CLI and browser toolkit
./setup.sh                         # FFmpeg, FFprobe, and the Python environment

# If MotionSmith isn't installed, use your private copy of the bundle:
python3 plug-ins/install-motionsmith.py /private/path/motionsmith-extract.zip
```

The two source checkouts are normal Git submodules; developers can browse the files directly without
using the CLI or installing every optional dependency in the upstream monorepos. The shared toolkit
is enough for the repository's [Framewright](../tools/renderers/slot015-framewright/README.md) and
[HyperFrames](../tools/renderers/slot015-v12/README.md) recipes. Their launcher scripts use the same
local toolkit, and the MotionMaxxing browser runtime is read directly from its source checkout.

MotionSmith is not part of a fresh clone; keep your private bundle backed up separately. Ignored
installs can disappear in a new sandbox. The submodule pins and toolkit lockfile remain in Git.

For agent guidance, see the checked-in `.agents/skills/` and the [Motion Director playbook](../subagent.md).
For Remotion, run `npm ci` in `tools/renderers/remotion/` using the
[Remotion recipe](../tools/renderers/remotion/README.md). For a retained video, start with the
[recipe index](../tools/README.md); the repository check does not require any motion tools.
