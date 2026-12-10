#!/usr/bin/env bash
# Slot 016 v3 — A Route of Care, Lemo Opuscar Tabletop App Flythrough.
# Renders a new silent portrait picture, burns canonical Arabic/reference text,
# and stream-copies the unchanged mastered recitation. No post/publish action.
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "$0")/../../.." && pwd)
HERE="$ROOT/tools/renderers/slot016-v3"
FILM="$HERE/film"
JOB="$ROOT/jobs/016_ad-duha_93-6-11_yasser-ad-dussary_v3"
ASSET="$ROOT/assets/quran/016_ad-duha_93-6-11_yasser-ad-dussary"
LEMO="$ROOT/plug-ins/lemo-opuscar"
FONTS="$ROOT/clip-desk/skills/quran-subtitles/fonts"
FF="$ROOT/.venv/bin/ffmpeg"
PY="$ROOT/.venv/bin/python"
OUT="$ROOT/outputs/quran-016_ad-duha_93-6-11_yasser-ad-dussary_en_1080x1920_v3.mp4"
WORKERS=${WORKERS:-2}
FORCE=${1:-}
[[ "$FORCE" == "--force" || -z "$FORCE" ]] || { echo 'Usage: render.sh [--force]' >&2; exit 2; }

[[ -x "$LEMO/node_modules/.local-browser/chrome-headless-shell" ]] || bash "$ROOT/plug-ins/install.sh" --runtime
[[ -x "$FF" && -x "$PY" ]] || { echo 'Run ./setup.sh first.' >&2; exit 3; }
[[ -s "$ASSET/recitation.m4a" ]] || { echo "Missing mastered recitation: $ASSET/recitation.m4a" >&2; exit 3; }
export PATH="$ROOT/.venv/bin:$PATH"
export PLAYWRIGHT_CHROME="${PLAYWRIGHT_CHROME:-$LEMO/node_modules/.local-browser/chrome-headless-shell}"
mkdir -p "$JOB" "$ROOT/outputs" "$ROOT/metadata/016_ad-duha_93-6-11_yasser-ad-dussary"

# Canonical Slot 016 scripture, Saheeh International and QF timing inputs.
"$PY" "$HERE/build_data.py" >/dev/null

# Single-take 1080×1920 render. The 33.68 s mastered recitation remains untouched;
# the final wide composition resolves at 32.20 s, then its last frame is held for 1.50 s.
node "$LEMO/core/render/events.mjs" "$FILM" --size 1080x1920 --q 'to=33.70&n=1' --out "$JOB/events.json"
node "$LEMO/core/render/readcheck.mjs" "$FILM" \
  --size 1080x1920 --q 'to=33.70&n=1&nosub=1' --step 0.10 > "$JOB/readcheck-v3.txt"
if [[ ! -s "$JOB/picture.mp4" || "$FORCE" == "--force" ]]; then
  node "$LEMO/core/render/video.mjs" "$FILM" --fps 30 --workers "$WORKERS" \
    --size 1080x1920 --q 'to=33.70&n=1' --out "$JOB/picture.mp4"
fi

# Libass exclusively owns the QPC Hafs Arabic words and verse references; the
# English translation remains verbatim in the DOM subtitle layer from VO.
"$PY" "$ROOT/clip-desk/scripts/quran_subtitles.py" \
  --verses "$JOB/verses.json" --timings "$JOB/timings.json" --range 93:6-11 \
  --translation-overrides "$JOB/translation.json" \
  --translation-edition "Saheeh International, Quran Foundation resource 20" \
  --translation-credit "English Translation - Saheeh International" \
  --quran-source "Quran Foundation (QPC Hafs)" \
  --timing-source "QF chapter_recitations/97/93?segments=true" \
  --reciter "Sheikh Yasser Al-Dosari (Yasser ad-Dussary), Murattal" \
  --font-dir "$FONTS" \
  --layers arabic,ref --arabic-y 110 --ref-y 195 --arabic-size 78 --ref-size 28 \
  --out "$JOB/captions-raw.ass" --srt "$JOB/review.srt" \
  --credits-out "$JOB/credits.txt" \
  --video-duration 33.70 --ffmpeg "$FF"
"$PY" "$HERE/prepare_ass.py" "$JOB/captions-raw.ass" "$JOB/captions.ass"

"$FF" -y -v warning -i "$JOB/picture.mp4" -i "$ASSET/recitation.m4a" \
  -map 0:v:0 -map 1:a:0 \
  -vf "trim=duration=32.20,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1.50,ass=$JOB/captions.ass:fontsdir=$FONTS:shaping=1,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a copy -t 33.70 -movflags +faststart "$OUT"
printf '%s\n' "$OUT"
