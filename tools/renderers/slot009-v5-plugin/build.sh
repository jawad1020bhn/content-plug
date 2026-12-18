#!/usr/bin/env bash
# Rebuild Slot 009 v5 locally. No upload, publishing, or approval actions.
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "$0")/../../.." && pwd)
HERE="$ROOT/tools/renderers/slot009-v5-plugin"
FILM="$HERE/film"
LIB="$ROOT/plug-ins/lemo-opuscar"
JOB="$ROOT/jobs/slot009_v5_plugin"
CHROME="$LIB/node_modules/.local-browser/chrome-headless-shell"

[[ -x "$ROOT/.venv/bin/python" && -x "$ROOT/.venv/bin/ffmpeg" && -x "$ROOT/.venv/bin/ffprobe" ]] || {
  echo "Run bash setup.sh first (Python, ffmpeg and ffprobe are needed)." >&2; exit 3;
}
[[ -x "$CHROME" && -f "$LIB/core/render/video.mjs" ]] || {
  echo "Run bash plug-ins/install.sh --runtime first (Lemo Opuscar is needed)." >&2; exit 3;
}
[[ -f "$FILM/assets/quiet-current.png" ]] || { echo "Missing generated art plate." >&2; exit 3; }

export PATH="$ROOT/.venv/bin:$LIB/.venv/bin:$PATH"
export PLAYWRIGHT_CHROME="${PLAYWRIGHT_CHROME:-$CHROME}"
export RENDER_SLOTS=1
mkdir -p "$JOB"

# Render the silent 860×1086 plate with the pinned Lemo Opuscar page renderer.
BACKGROUND="$JOB/quiet-current-background.mp4"
if [[ "${REUSE_BACKGROUND:-0}" == 1 && -s "$BACKGROUND" ]]; then
  echo "Reusing Lemo background plate: $BACKGROUND"
else
  cd "$LIB"
  node core/render/video.mjs "$FILM" --fps 30 --workers "${RENDER_WORKERS:-2}" \
    --size 860x1086 --out "$BACKGROUND"
fi

# Preserve the existing Slot 009 card/captions and mux the v4 AAC stream unchanged.
"$ROOT/.venv/bin/python" "$HERE/build_slot009_v5.py" "$BACKGROUND"
