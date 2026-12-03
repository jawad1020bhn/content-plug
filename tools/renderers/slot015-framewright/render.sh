#!/usr/bin/env bash
# Builds project assets; the actual render runs the user-supplied MotionSmith helper privately.
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "$0")/../../.." && pwd)
export SLOT015_CUT=${SLOT015_CUT:-v4}
case "$SLOT015_CUT" in v4|v10|v11) ;; *) echo "Expected cut v4, v10 or v11" >&2; exit 2;; esac
JOB="$ROOT/jobs/slot015-$SLOT015_CUT"
FF="$ROOT/.venv/bin/ffmpeg"
TOOLKIT="$JOB/toolkit"
MODE=${1:-final}
case "$MODE" in final|proof|layers|verify-layers) ;; *) echo 'Usage: render.sh [proof|final|layers|verify-layers]' >&2; exit 2;; esac
if [[ ! -x "$FF" ]]; then "$ROOT/setup.sh"; fi
mkdir -p "$TOOLKIT"
if [[ ! -d "$TOOLKIT/node_modules/playwright" || ! -d "$TOOLKIT/node_modules/@sparticuz/chromium" ]]; then
  npm install --prefix "$TOOLKIT" --no-audit --no-fund playwright@1.61.1 @sparticuz/chromium@158.0.0
fi
"$ROOT/.venv/bin/python" "$ROOT/tools/renderers/slot015-framewright/prepare.py"
cd "$JOB"
export MVD_TOOLKIT="$TOOLKIT" MVD_FFMPEG="$FF"
if [[ -z "${MVD_CHROMIUM:-}" && $(uname -s) == Linux && $(uname -m) == x86_64 ]]; then
  CHROME_DEPS="$JOB/chrome-deps"
  mkdir -p "$CHROME_DEPS"
  if [[ ! -f "$CHROME_DEPS/lib/libnspr4.so" ]]; then
    node -e 'process.stdout.write(require("node:zlib").brotliDecompressSync(require("node:fs").readFileSync(process.argv[1])))' \
      "$TOOLKIT/node_modules/@sparticuz/chromium/bin/al2023.tar.br" | tar -xf - -C "$CHROME_DEPS"
  fi
  export LD_LIBRARY_PATH="$CHROME_DEPS/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
  export MVD_CHROMIUM
  MVD_CHROMIUM=$(cd "$TOOLKIT" && node --input-type=module -e 'import chromium from "@sparticuz/chromium"; console.log(await chromium.executablePath())')
fi
if [[ "$MODE" == proof ]]; then
  for t in 0 .4 3.85 6.35 10.15 16 18.1 22.4; do
    if [[ -s "proof/$t/00000.jpg" ]]; then continue; fi
    node src/render.js --from "$t" --to "$(awk -v t="$t" 'BEGIN{printf "%.7f",t+1/30}')" --out "proof/$t" --scale .5 --jpg --name "Proof-$t"
  done
  exit
fi
if [[ "$MODE" == verify-layers ]]; then
  for f in 0 12 62 200 310 490 670 764; do
    a=$(awk -v f="$f" 'BEGIN{printf "%.9f",f/30}')
    z=$(awk -v f="$f" 'BEGIN{printf "%.9f",f/30+1/60}')
    node src/render.js --from "$a" --to "$z" --layers captions --alpha --out "check/captions/$f" --jpg --name "Alpha-$f"
    node src/render.js --from "$a" --to "$z" --layers picture --out "check/picture/$f" --jpg --name "Picture-$f"
  done
  exit
fi
if [[ "$MODE" == layers ]]; then
  node src/render.js --layers picture --out layers --name 'Slot 015 picture'
  node src/render.js --layers captions --alpha --out layers --name 'Slot 015 captions'
  "$FF" -v error -y -i "$ROOT/outputs/quran-015_al-baqarah_2-257_shuraim_en_1080x1920_v2.mp4" -map 0:a:0 -c:a pcm_s24le 'layers/Slot 015 voice.wav'
  exit
fi
mkdir -p final
PASS=$(mktemp -d final/pass-XXXXXX)
TITLE="Slot 015 $SLOT015_CUT picture"
node src/render.js --out "$PASS" --name "$TITLE"
BASE=quran-015_al-baqarah_2-257_shuraim_en_1080x1920
FINAL="$ROOT/outputs/${BASE}_${SLOT015_CUT}.mp4"
"$FF" -v error -y -i "$PASS/$TITLE.mp4" -i "$ROOT/outputs/${BASE}_v2.mp4" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart "$FINAL"
"$FF" -v error -y -ss 6.35 -i "$FINAL" -frames:v 1 -update 1 "$ROOT/metadata/015_al-baqarah_2-257_shuraim/poster_${SLOT015_CUT}.png"
printf '%s\n' "$FINAL"
