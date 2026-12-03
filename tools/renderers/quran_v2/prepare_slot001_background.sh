#!/usr/bin/env bash
# Regenerate the Slot 001 plate from the retained single-clip original.
set -euo pipefail
cd "$(dirname "$0")/../../.."
slot=001_al-baqarah_2-152-153_yasser-ad-dussary
source="assets/quran/$slot/pinterest/012_e1_AfqPShzBTTkHiKVQ5KOZPwXEUEyc8-0fQ8Dq9klY2aAfT2n2ADz_MQ.mp4"
job="jobs/$slot"
mkdir -p "$job"
.venv/bin/ffmpeg -hide_banner -loglevel error -y -i "$source" \
  -vf 'setpts=1.4453*PTS,fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920' \
  -an -t 26.2 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -movflags +faststart \
  "$job/background.mp4"
