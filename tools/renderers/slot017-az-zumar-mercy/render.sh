#!/usr/bin/env bash
# Slot 017 — Beyond Mercy? English Ukiyo-e reel, Az-Zumar 39:53.
# Uses the packaged PCM master by default. Set REBUILD_AUDIO=1 to rebuild from
# local Arena cue WAVs in jobs/; checks text holds, renders, and muxes a draft.
# This script never uploads, posts, publishes, or marks the package approved.
set -euo pipefail
ROOT=$(cd -- "$(dirname -- "$0")/../../.." && pwd)
HERE="$ROOT/tools/renderers/slot017-az-zumar-mercy"
FILM="$HERE/film"
JOB="$ROOT/jobs/017_az-zumar-mercy"
LEMO="$ROOT/plug-ins/lemo-opuscar"
PY="$LEMO/.venv/bin/python"
FF="$LEMO/.venv/bin/ffmpeg"
OUT="$ROOT/outputs/quran-017_az-zumar-39-53_beyond-mercy_en_1080x1920_v1.mp4"
[[ -x "$PY" && -x "$FF" ]] || { echo 'Recreate the Lemo Opuscar .venv and ffmpeg symlink before rendering.' >&2; exit 3; }
export PATH="$LEMO/.venv/bin:$PATH"
export PLAYWRIGHT_CHROME="${PLAYWRIGHT_CHROME:-$LEMO/node_modules/.local-browser/chrome-headless-shell}"
[[ -x "$PLAYWRIGHT_CHROME" ]] || { echo "Missing headless browser: $PLAYWRIGHT_CHROME" >&2; exit 3; }
mkdir -p "$JOB" "$ROOT/outputs"

if [[ "${REBUILD_AUDIO:-0}" == 1 ]]; then
  # Requires the per-cue Arena WAVs in jobs/017_az-zumar-mercy/voice/.
  "$PY" "$HERE/build_audio.py"
  # Dynamic EBU R128 normalization: this mix needs a higher internal I setpoint
  # under its true-peak constraint; -2.5 dBTP leaves margin for AAC reconstruction.
  "$FF" -y -hide_banner -nostats -i "$JOB/mix.wav" \
    -af 'loudnorm=I=-10:TP=-2.5:LRA=5:print_format=json' \
    -ar 48000 -ac 2 -c:a pcm_s24le "$FILM/audio/master.wav"
  # loudnorm's release tail leaves tiny residues inside the two intended ma
  # silences. Re-zero their exact sample ranges after mastering.
  "$PY" - "$FILM/audio/master.wav" "$FILM/audio/timing.json" <<'PY'
import json, os, sys
from pathlib import Path
import soundfile as sf

wav = Path(sys.argv[1])
timing = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
audio, rate = sf.read(wav, dtype="float32", always_2d=True)
if rate != 48000 or audio.shape[1] != 2:
    raise SystemExit(f"unexpected master format: {rate} Hz, {audio.shape[1]} channels")
for silence in timing["ma_silences"]:
    a, b = int(silence["start"] * rate), int(silence["end"] * rate)
    audio[a:b] = 0.0
tmp = wav.with_name(wav.stem + ".tmp.wav")
sf.write(tmp, audio, rate, subtype="PCM_24")
os.replace(tmp, wav)
check, check_rate = sf.read(wav, dtype="float32", always_2d=True)
for silence in timing["ma_silences"]:
    a, b = int(silence["start"] * check_rate), int(silence["end"] * check_rate)
    if check[a:b].any():
        raise SystemExit(f"ma silence not zero after mastering: {silence}")
PY
fi

for asset in master.wav timing.json captions.srt voiceover.wav; do
  [[ -s "$FILM/audio/$asset" ]] || { echo "Missing packaged audio asset: $FILM/audio/$asset" >&2; exit 3; }
done
"$FF" -hide_banner -nostats -i "$FILM/audio/master.wav" \
  -af 'ebur128=peak=true' -f null - > "$JOB/audio-master-qc.log" 2>&1

# Text-read timing is checked at the final portrait viewport; English captions
# are burned in and their exact strings/times are also packaged in captions.srt.
node "$LEMO/core/render/readcheck.mjs" "$FILM" --size 1080x1920 --step 0.10 > "$JOB/readcheck.txt"

# Lemo/Chromium single-page renderer avoids the pinned helper's second-browser
# screenshot timeout in this 2-vCPU software-rendered sandbox. Reuse is opt-in
# and intended only when the existing picture is known to match this source.
if [[ "${REUSE_PICTURE:-0}" == 1 && -s "$JOB/picture.mp4" ]]; then
  echo "Reusing existing silent picture render: $JOB/picture.mp4"
else
  SLOT017_FFMPEG="$FF" node "$HERE/render_video.mjs" "$FILM" "$JOB/picture.mp4"
fi

# Convert the full-range MJPEG screenshot stream to standard limited-range
# Rec.709 H.264, then mux the mastered original narration/score. Include the
# required Tanzil notice in the MP4 comment metadata, not burned into the image.
TANZIL_NOTICE=$(<"$FILM/TANZIL_NOTICE.txt")
METADATA_COMMENT=$'English narration; silent Arabic text; no Qur’an recitation. Draft awaiting approval; not published.\n\n'"$TANZIL_NOTICE"
"$FF" -y -hide_banner -i "$JOB/picture.mp4" -i "$FILM/audio/master.wav" \
  -map 0:v:0 -map 1:a:0 \
  -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' \
  -c:v libx264 -threads 1 -preset medium -crf 14 \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -x264-params 'colorprim=bt709:transfer=bt709:colormatrix=bt709' \
  -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -t 53.333333 -movflags +faststart \
  -metadata title="Beyond Mercy? — Az-Zumar 39:53" \
  -metadata comment="$METADATA_COMMENT" \
  "$OUT"

printf 'Draft reel: %s\n' "$OUT"
