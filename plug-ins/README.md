# Motion plug-ins

Run these from the repository root:

```sh
# Install the two pinned GitHub revisions as local source trees.
bash plug-ins/install.sh

# If MotionSmith is not already installed, use your privately obtained archive.
python3 plug-ins/install-motionsmith.py /path/to/motionsmith-extract.zip
```

| Local folder | Source | Use |
|---|---|---|
| `plug-ins/motionsmith-extract/` | Privately licensed MotionSmith bundle | Framewright helper and reference materials |
| `plug-ins/hyperframes/` | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/15fdd4225cb30f691b3289c6daf729fe6f20f7c6) | Source and authoring skills (start at `skills/hyperframes/SKILL.md`) |
| `plug-ins/motionmaxxing/` | [Tejashmakwana/motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing/tree/8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c) | Skill (`SKILL.md`) and GSAP runtime (`runtime/`) |

The installed trees are ignored by Git. The two GitHub projects can be restored from their pinned
commits; their source installs do not install dependencies or run upstream scripts. The Slot 015 v12
renderer installs the pinned HyperFrames CLI separately into its ignored job directory. Keep a private
backup of the MotionSmith bundle: ignored files may not carry over to a fresh clone or sandbox. Do not
commit or redistribute the MotionSmith engine or archive.

## What to install in a fresh checkout

| What you need | Where it lives | Setup |
|---|---|---|
| FFmpeg, FFprobe, Python dependencies | `.venv/` (local) | `./setup.sh` |
| Agent reference skills (Remotion and design guides) | `.agents/skills/` (tracked) | Already available; these are instructions, not render executables. |
| HyperFrames and MotionMaxxing source, skills, and runtime files | `plug-ins/` (local) | `bash plug-ins/install.sh` |
| Licensed MotionSmith renderer | `plug-ins/motionsmith-extract/` (local) | Install from your private ZIP using the command above. |
| Runnable Remotion dependencies | `tools/renderers/remotion/node_modules/` (local) | `npm ci` from `tools/renderers/remotion/`; see the [Remotion recipe](../tools/renderers/remotion/README.md). |
| Runnable HyperFrames CLI and browser helpers for Slot 015 v12 | `jobs/slot015-v12/toolkit/` (local) | The [v12 recipe](../tools/renderers/slot015-v12/README.md) installs its pinned CLI and browser dependencies on first run. |

For a retained export, start with the [recipe index](../tools/README.md). Most cuts do not need
all three motion plug-ins, and `python3 tools/check_repo.py` needs none of them.
