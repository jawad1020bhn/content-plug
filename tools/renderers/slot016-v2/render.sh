#!/usr/bin/env bash
# Slot 016 v2 · A Page of Mercy — Lemo Opuscar Tablet Sketch Explainer.
# Rebuilds the silent picture, adds the canonical QPC Arabic/reference layer, and
# stream-copies the already mastered recitation without changing its timing.
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "$0")/../../.." && pwd)
HERE="$ROOT/tools/renderers/slot016-v2"
FILM="$HERE/film"
JOB="$ROOT/jobs/016_ad-duha_93-6-11_yasser-ad-dussary_v2"
ASSET="$ROOT/assets/quran/016_ad-duha_93-6-11_yasser-ad-dussary"
LEMO="$ROOT/plug-ins/lemo-opuscar"
FONTS="$ROOT/clip-desk/skills/quran-subtitles/fonts"
FF="$ROOT/.venv/bin/ffmpeg"
PY="$ROOT/.venv/bin/python"
OUT="$ROOT/outputs/quran-016_ad-duha_93-6-11_yasser-ad-dussary_en_1080x1920_v2.mp4"
WORKERS=${WORKERS:-2}
FORCE=${1:-}
[[ "$FORCE" == "--force" || -z "$FORCE" ]] || { echo 'Usage: render.sh [--force]' >&2; exit 2; }

if [[ ! -x "$LEMO/node_modules/.local-browser/chrome-headless-shell" ]]; then
  bash "$ROOT/plug-ins/install.sh" --runtime
fi
[[ -x "$FF" && -x "$PY" ]] || { echo 'Run ./setup.sh first.' >&2; exit 3; }
[[ -s "$ASSET/recitation.m4a" ]] || { echo "Missing mastered recitation: $ASSET/recitation.m4a" >&2; exit 3; }
export PATH="$ROOT/.venv/bin:$PATH"
export PLAYWRIGHT_CHROME="${PLAYWRIGHT_CHROME:-$LEMO/node_modules/.local-browser/chrome-headless-shell}"
mkdir -p "$JOB"

# 1. Exact canonical QPC Hafs strings, Saheeh International wording and QF timing.
"$PY" "$HERE/build_data.py" >/dev/null

# 2. Export the actual drawing/stylus timeline, then render through Lemo's browser pipeline.
# 1011 frames at 30 fps gives the same 33.70 s container as Slot 016 v1; the 33.68 s
# mastered recitation is stream-copied unchanged and the resolved picture holds for 1.32 s.
node "$LEMO/core/render/events.mjs" "$FILM" --size 1080x1920 --q 'to=33.70' --out "$JOB/events.json"
if [[ ! -s "$JOB/picture.mp4" || "$FORCE" == "--force" ]]; then
  node "$LEMO/core/render/video.mjs" "$FILM" --fps 30 --workers "$WORKERS" \
    --size 1080x1920 --q 'to=33.70' --out "$JOB/picture.mp4"
fi

# 3. Canonical Arabic/reference only. English is already in the film's paper chip;
# no English layer is generated from ASR or machine translation.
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

# 4. Burn Arabic/ref into the Lemo picture and preserve the mastered recitation exactly.
"$FF" -y -v warning -i "$JOB/picture.mp4" -i "$ASSET/recitation.m4a" \
  -map 0:v:0 -map 1:a:0 \
  -vf "ass=$JOB/captions.ass:fontsdir=$FONTS:shaping=1,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a copy -t 33.70 -movflags +faststart "$OUT"
printf '%s\n' "$OUT"
