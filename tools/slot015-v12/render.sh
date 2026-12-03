#!/usr/bin/env bash
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "$0")/../.." && pwd)
HERE="$ROOT/tools/slot015-v12"; JOB="$ROOT/jobs/slot015-v12"; TK="$JOB/toolkit"; FF="$ROOT/.venv/bin/ffmpeg"
MODE=${1:-final}
case "$MODE" in graphics|check|final) ;; *) echo 'Usage: render.sh [graphics|check|final]' >&2; exit 2;; esac
if [[ ! -x "$FF" ]]; then "$ROOT/setup.sh"; fi
bash "$HERE/install-skills.sh" "$JOB/skills"
mkdir -p "$TK"
if [[ ! -x "$TK/node_modules/.bin/hyperframes" || ! -d "$TK/node_modules/playwright" ]]; then
  npm install --prefix "$TK" --no-audit --no-fund hyperframes@0.10.10 @sparticuz/chromium@158.0.0 playwright@1.61.1
fi
export PATH="$ROOT/.venv/bin:$PATH" HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 MVD_TOOLKIT="$TK" MVD_FFMPEG="$FF"
if [[ -z "${MVD_CHROMIUM:-}" && $(uname -sm) == 'Linux x86_64' ]]; then
  mkdir -p "$JOB/chrome-deps"
  if [[ ! -f "$JOB/chrome-deps/lib/libnspr4.so" ]]; then
    node -e 'process.stdout.write(require("node:zlib").brotliDecompressSync(require("node:fs").readFileSync(process.argv[1])))' "$TK/node_modules/@sparticuz/chromium/bin/al2023.tar.br" | tar -xf - -C "$JOB/chrome-deps"
  fi
  export LD_LIBRARY_PATH="$JOB/chrome-deps/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
  export MVD_CHROMIUM
  MVD_CHROMIUM=$(cd "$TK" && node --input-type=module -e 'import chromium from "@sparticuz/chromium"; console.log(await chromium.executablePath())')
fi
export HYPERFRAMES_BROWSER_PATH="${MVD_CHROMIUM:-${HYPERFRAMES_BROWSER_PATH:-}}"
export HYPERFRAMES_FFMPEG_PATH="$FF" HYPERFRAMES_FFPROBE_PATH="$ROOT/.venv/bin/ffprobe"
"$ROOT/.venv/bin/python" "$HERE/stage.py"
cd "$JOB"
if [[ "$MODE" == graphics || ! -s film/assets/shutters.mp4 ]]; then
  for spec in 'intro 0 1.4 0 42' 'light 5 7.033333333 150 61' 'shadow 16.9 19.4 507 75'; do
    read -r name start stop frame count <<< "$spec"
    if [[ ! -f "passes/$name/$((count-1)).done" ]]; then
      node src/render.js --from "$start" --to "$stop" --out "passes/$name" --layers blades --alpha --jpg --name "Shutters-$name"
      touch "passes/$name/$((count-1)).done"
    fi
  done
  PIN="$ROOT/assets/quran/015_al-baqarah_2-257_shuraim/pinterest/requested.mp4"
  # Render frame-exact transparent MotionSmith passes, then bake them over the original moving shot.
  "$FF" -y -v error -ss 0.7666667 -i "$PIN" -i "$PIN" \
    -framerate 30 -start_number 0 -i passes/intro/%05d.png \
    -framerate 30 -start_number 0 -i passes/light/%05d.png \
    -framerate 30 -start_number 0 -i passes/shadow/%05d.png \
    -loop 1 -framerate 30 -i passes/intro/00000.png \
    -filter_complex_threads 2 -filter_complex \
    "[0:v]trim=duration=11.833333,setpts=2.12*(PTS-STARTPTS),fps=30,scale=1080:1920:flags=lanczos,tpad=stop_mode=clone:stop_duration=1,trim=end_frame=765,setsar=1[move];\
[1:v]trim=start_frame=23:end_frame=24,setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,tpad=stop_mode=clone:stop_duration=25.5,trim=end_frame=765,setsar=1[hold];\
[move][hold]blend=all_expr='A*(1-clip((T-25.0)/0.4666667,0,1))+B*clip((T-25.0)/0.4666667,0,1)'[bg];\
[2:v]setpts=PTS-STARTPTS[p0];[3:v]setpts=PTS-STARTPTS+5/TB[p1];[4:v]setpts=PTS-STARTPTS+16.9/TB[p2];\
[bg][p0]overlay=eof_action=pass[m0];[m0][p1]overlay=eof_action=pass[m1];[m1][p2]overlay=eof_action=pass[m2];\
[5:v]format=rgba,trim=duration=0.5,fade=t=in:st=0:d=0.4666667:alpha=1,setpts=PTS-STARTPTS+25/TB[return];[m2][return]overlay=eof_action=pass[before];\
[before]drawbox=x=0:y=0:w=iw:h=ih:color=0x031017@0.08:t=fill[out]" \
    -map '[out]' -frames:v 765 -an -c:v libx264 -preset fast -crf 14 -threads 4 -pix_fmt yuv420p film/assets/shutters.mp4
fi
if [[ "$MODE" == graphics ]]; then exit; fi
cd film
HF="$TK/node_modules/.bin/hyperframes"
if [[ "$MODE" == check ]]; then "$HF" lint .; exit; fi
"$HF" render . --strict -w 2 --fps 30 --quality looks -o "$JOB/hyperframes-picture.mp4"
SLUG=quran-015_al-baqarah_2-257_shuraim_en_1080x1920
FINAL="$ROOT/outputs/${SLUG}_v12.mp4"
"$FF" -y -v error -i "$JOB/hyperframes-picture.mp4" -i "$ROOT/outputs/${SLUG}_v11.mp4" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart "$FINAL"
"$FF" -y -v error -ss 6.15 -i "$FINAL" -frames:v 1 -update 1 "$ROOT/metadata/015_al-baqarah_2-257_shuraim/poster_v12.png"
