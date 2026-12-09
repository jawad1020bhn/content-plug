#!/usr/bin/env bash
# Slot 016 · Ad-Duha 93:6-11 — pure procedural motion-graphics film.
# Rebuild from the repo root. Requires ./setup.sh and the motion plug-ins.
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "$0")/../../.." && pwd)
HERE="$ROOT/tools/renderers/slot016"
JOB="$ROOT/jobs/016_ad-duha_93-6-11_yasser-ad-dussary"
ASSET="$ROOT/assets/quran/016_ad-duha_93-6-11_yasser-ad-dussary"
TK="$ROOT/plug-ins/toolkit"
FF="$ROOT/.venv/bin/ffmpeg"
FORCE=${1:-}
[[ "$FORCE" == "--force" || -z "$FORCE" ]] || { echo 'Usage: render.sh [--force]' >&2; exit 2; }

if [[ ! -x "$FF" ]]; then "$ROOT/setup.sh"; fi
if [[ ! -x "$TK/node_modules/.bin/hyperframes" ]]; then bash "$ROOT/plug-ins/install.sh" --runtime; fi
if [[ ! -d "$ROOT/plug-ins/motionsmith-extract/engine/bundle/templates/render" ]]; then
  echo 'Install the owner MotionSmith bundle first (plug-ins/README.md).' >&2; exit 3
fi
mkdir -p "$JOB/framewright/src/scenes" "$JOB/film" "$ASSET" "$ROOT/metadata/016_ad-duha_93-6-11_yasser-ad-dussary"

# 1. Canonical text, named translation, and QF timing (kept in ignored jobs/).
"$ROOT/.venv/bin/python" "$HERE/build_data.py"

# 2. Recitation: trim the unused 93:6-11 remainder of the retained chapter file.
if [[ ! -s "$ASSET/recitation.m4a" || "$FORCE" == "--force" ]]; then
  "$FF" -y -v error -i "$ROOT/assets/quran/011_ad-duha_93-4-5_ad-dussary/093.mp3" \
    -af "atrim=start=15.62:end=47.0,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.02,afade=t=out:st=31.33:d=0.05,adelay=800|800,apad=pad_dur=1.5" \
    -t 33.68 -ar 48000 -ac 2 -c:a pcm_s24le "$JOB/recitation_dry.wav"
  "$ROOT/.venv/bin/python" "$ROOT/clip-desk/scripts/quran_audio_polish.py" \
    --in "$JOB/recitation_dry.wav" --out "$ASSET/recitation.m4a" \
    --wet 0.08 --predelay 50 --target-lufs -14.5 --ceiling -1.5 --tail 0 --fade-out 0
fi

# 3. MotionSmith Framewright picture (procedural world, no footage).
cp "$ROOT/plug-ins/motionsmith-extract/engine/bundle/templates/render/"{render.js,main.js,gpu.js,index.html} "$JOB/framewright/src/"
cp "$HERE/framewright/data.js" "$JOB/framewright/src/data.js"
cp "$HERE/framewright/world.js" "$JOB/framewright/src/scenes/world.js"
echo '{"private":true,"type":"module"}' > "$JOB/framewright/package.json"
if [[ ! -s "$JOB/framewright/picture/AdDuha-World.mp4" || "$FORCE" == "--force" ]]; then
  mkdir -p "$JOB/framewright/chrome-deps"
  if [[ ! -f "$JOB/framewright/chrome-deps/lib/libnspr4.so" ]]; then
    node -e 'process.stdout.write(require("node:zlib").brotliDecompressSync(require("node:fs").readFileSync(process.argv[1])))' \
      "$TK/node_modules/@sparticuz/chromium/bin/al2023.tar.br" | tar -xf - -C "$JOB/framewright/chrome-deps"
  fi
  cd "$JOB/framewright"
  export LD_LIBRARY_PATH="$JOB/framewright/chrome-deps/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
  export MVD_TOOLKIT="$TK" MVD_FFMPEG="$FF"
  export MVD_CHROMIUM
  MVD_CHROMIUM=$(cd "$TK" && node --input-type=module -e 'import chromium from "@sparticuz/chromium"; console.log(await chromium.executablePath())')
  node src/render.js --out picture --name "AdDuha-World"
fi

# 4. HyperFrames master + MotionMaxxing English typography.
"$ROOT/.venv/bin/python" "$HERE/stage_film.py"
cd "$JOB/film"
export LD_LIBRARY_PATH="$JOB/framewright/chrome-deps/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export PATH="$ROOT/.venv/bin:$PATH" HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1
export HYPERFRAMES_BROWSER_PATH="${MVD_CHROMIUM:-}"
if [[ -z "$HYPERFRAMES_BROWSER_PATH" ]]; then
  HYPERFRAMES_BROWSER_PATH=$(cd "$TK" && node --input-type=module -e 'import chromium from "@sparticuz/chromium"; console.log(await chromium.executablePath())')
fi
export HYPERFRAMES_FFMPEG_PATH="$FF" HYPERFRAMES_FFPROBE_PATH="$ROOT/.venv/bin/ffprobe"
"$TK/node_modules/.bin/hyperframes" lint .
"$TK/node_modules/.bin/hyperframes" render . --strict -w 2 --fps 30 --quality looks -o "$JOB/hyperframes-picture.mp4"

# 5. Canonical Arabic/reference via libass; stream-copy the mastered recitation.
"$ROOT/.venv/bin/python" "$ROOT/clip-desk/scripts/quran_subtitles.py" \
  --verses "$JOB/verses.json" --timings "$JOB/timings.json" --range 93:6-11 \
  --translation-overrides "$JOB/translation.json" \
  --translation-edition "Saheeh International, Quran Foundation resource 20" \
  --translation-credit "English Translation - Saheeh International" \
  --quran-source "Quran Foundation (QPC Hafs)" \
  --timing-source "QF chapter_recitations/97/93?segments=true" \
  --reciter "Sheikh Yasser Al-Dosari (Yasser ad-Dussary), Murattal" \
  --font-dir "$ROOT/clip-desk/skills/quran-subtitles/fonts" \
  --layers arabic,ref --arabic-y 440 --ref-y 1500 --arabic-size 78 --ref-size 28 \
  --out "$JOB/captions.ass" --srt "$JOB/review.srt" \
  --credits-out "$ROOT/metadata/016_ad-duha_93-6-11_yasser-ad-dussary/credits.txt"
OUT="$ROOT/outputs/quran-016_ad-duha_93-6-11_yasser-ad-dussary_en_1080x1920_v1.mp4"
"$FF" -y -v warning -i "$JOB/hyperframes-picture.mp4" -i "$ASSET/recitation.m4a" \
  -map 0:v:0 -map 1:a:0 \
  -vf "ass=$JOB/captions.ass:fontsdir=$ROOT/clip-desk/skills/quran-subtitles/fonts:shaping=1" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a copy -t 33.68 \
  -movflags +faststart "$OUT"
printf '%s\n' "$OUT"