#!/usr/bin/env bash
# Rebuild private, git-ignored local inputs and the caption PNG layer for review.
# This script never renders an MP4 and does not download or publish anything.
set -euo pipefail

PROJECT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$PROJECT/../../.." && pwd)"
SOURCE_DIR="$ROOT/assets/quran/009_aal-e-imran_3-193-194_minshawi"
JOB="$ROOT/jobs/019_aal-e-imran_3-196_minshawi/quran"
QURAN_SUBTITLES="$ROOT/clip-desk/scripts/quran_subtitles.py"
FONT_DIR="$ROOT/clip-desk/skills/quran-subtitles/fonts"
AUDIO_SOURCE="$SOURCE_DIR/00319196.mp3"
AUDIO_LOCAL="$PROJECT/assets/audio/minshawi-3-196.mp3"
CAPTION_LAYER="$PROJECT/assets/captions/quran-3-196-libass-layer.png"
ASS_FILE="$JOB/captions.ass"
EXPECTED_SHA256="c477d44f0566ebd9df3f31412463c20051e71678b8709f1744ef883abeca6218"

PYTHON="${PYTHON:-$ROOT/.venv/bin/python}"
if [[ ! -x "$PYTHON" ]]; then PYTHON="$(command -v python3)"; fi
FFMPEG="${FFMPEG:-$ROOT/.venv/bin/ffmpeg}"
if [[ ! -x "$FFMPEG" ]]; then FFMPEG="$(command -v ffmpeg || true)"; fi

for required in "$AUDIO_SOURCE" "$SOURCE_DIR/qf_3-196.json" "$QURAN_SUBTITLES" "$FONT_DIR/UthmanicHafs1Ver18.ttf" "$FONT_DIR/CormorantGaramond-wght.ttf"; do
  if [[ ! -f "$required" ]]; then
    printf 'Missing required local source: %s\n' "$required" >&2
    exit 1
  fi
done
if [[ -z "$FFMPEG" || ! -x "$FFMPEG" ]]; then
  echo 'FFmpeg is required (run the repository setup or set FFMPEG=/path/to/ffmpeg).' >&2
  exit 1
fi

actual_sha256="$(sha256sum "$AUDIO_SOURCE" | awk '{print $1}')"
if [[ "$actual_sha256" != "$EXPECTED_SHA256" ]]; then
  printf 'Audio hash mismatch; expected %s, got %s\n' "$EXPECTED_SHA256" "$actual_sha256" >&2
  exit 1
fi

mkdir -p "$JOB" "$PROJECT/assets/audio" "$PROJECT/assets/captions"
cp "$AUDIO_SOURCE" "$AUDIO_LOCAL"

# Normalize only the one local QF verse's timing fields; keep all raw/API work in ignored jobs/.
"$PYTHON" - "$SOURCE_DIR/qf_3-196.json" "$JOB/verses.json" "$JOB/timings.json" "$JOB/translation.json" <<'PY'
import json
from pathlib import Path
import sys

source, verses_path, timings_path, translation_path = map(Path, sys.argv[1:])
data = json.loads(source.read_text(encoding="utf-8"))
verse = data.get("verse")
if not isinstance(verse, dict) or verse.get("verse_key") != "3:196":
    raise SystemExit("Expected the QF 3:196 source record")
segments = verse.get("audio", {}).get("segments")
if not isinstance(segments, list) or len(segments) != 7:
    raise SystemExit("Expected the seven QF word segments for 3:196")
starts = [int(row[2]) for row in segments]
ends = [int(row[3]) for row in segments]
timing = {
    "reciter": "Mohamed Siddiq El-Minshawi (Murattal)",
    "source_url": "https://audio.qurancdn.com/Minshawi/Murattal/mp3/003196.mp3",
    "audio_url": "https://audio.qurancdn.com/Minshawi/Murattal/mp3/003196.mp3",
    "timestamps": [{
        "verse_key": "3:196",
        "timestamp_from": min(starts),
        "timestamp_to": max(ends),
        "duration": max(ends) - min(starts),
        "segments": segments,
    }],
}
translation = {
    "_meta": {
        "translation_name": "Saheeh International (QuranEnc english_saheeh; edition/version and rights unverified)",
        "source_url": "https://quranenc.com/api/v1/translation/aya/english_saheeh/3/196?without_footnotes_symbols=1",
    },
    "3:196": "Be not deceived by the [uninhibited] movement of the disbelievers throughout the land.",
}
for path, value in (
    (verses_path, {"verses": [verse]}),
    (timings_path, timing),
    (translation_path, translation),
):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
PY

"$PYTHON" "$QURAN_SUBTITLES" \
  --verses "$JOB/verses.json" --timings "$JOB/timings.json" \
  --range 3:196 --out "$ASS_FILE" --srt "$JOB/review.srt" \
  --translation-overrides "$JOB/translation.json" \
  --translation-edition 'exact edition/version, publisher and reuse rights pending verification' \
  --translation-credit 'Saheeh International via QuranEnc english_saheeh' \
  --quran-source 'Quran Foundation' \
  --timing-source 'QF word-segment timing for this exact local Minshawi Murattal 3:196 file; no human listening/alignment yet' \
  --reciter 'Mohamed Siddiq El-Minshawi (Murattal)' --surah-name 'Aal-e-Imran' \
  --font-dir "$FONT_DIR" \
  --layers arabic,english,ref --width 1080 --height 1920 \
  --arabic-size 62 --english-size 46 --ref-size 28 \
  --arabic-cpl 24 --arabic-lines 2 --english-cpl 46 \
  --arabic-y 450 --english-y 590 --ref-y 770 \
  --fade-ms 400 --max-duration 7.2 --max-cps 17 \
  --source-url 'https://audio.qurancdn.com/Minshawi/Murattal/mp3/003196.mp3' \
  --credits-out "$JOB/credits-draft.txt" --strict

# Dark green-charcoal ink is a visual treatment only; preserve the text and timing verbatim.
"$PYTHON" - "$ASS_FILE" <<'PY'
from pathlib import Path
import sys
path = Path(sys.argv[1])
text = path.read_text(encoding="utf-8")
text = text.replace("Title: Aal-e-Imran verified subtitles", "Title: Aal-e-Imran 3:196 local caption draft; human verification pending")
text = text.replace(
    "[Script Info]\n",
    "[Script Info]\n; PRIVATE LOCAL DRAFT — Arabic/translation review, audio alignment, and reuse rights are pending.\n; Dark-green primary colors are visual-only; text and cue times are unchanged.\n",
    1,
)
lines = []
for line in text.splitlines():
    if line.startswith("Style: QuranArabic,") or line.startswith("Style: QuranEnglish,"):
        fields = line.split(",")
        if len(fields) != 23:
            raise SystemExit(f"Unexpected ASS style field count: {len(fields)}")
        fields[3] = "&H002D3526"  # deep green-charcoal #26352D in ASS AABBGGRR order
        line = ",".join(fields)
    elif line.startswith("Style: QuranRef,"):
        fields = line.split(",")
        if len(fields) != 23:
            raise SystemExit(f"Unexpected ASS style field count: {len(fields)}")
        fields[3] = "&H004E6259"  # muted olive #59624E
        line = ",".join(fields)
    lines.append(line)
path.write_text("\n".join(lines) + "\n", encoding="utf-8")
PY

"$FFMPEG" -hide_banner -v error -y \
  -f lavfi -i 'color=c=black@0.0:s=1080x1920:r=30:d=1,format=yuva420p' \
  -vf "setpts=PTS+4.5/TB,ass=filename='$ASS_FILE':fontsdir='$FONT_DIR':shaping=1:alpha=1,format=rgba" \
  -frames:v 1 -update 1 "$CAPTION_LAYER"

printf 'Private review assets prepared locally:\n  audio: %s\n  caption layer: %s\n  ASS source (ignored job): %s\n' "$AUDIO_LOCAL" "$CAPTION_LAYER" "$ASS_FILE"
printf 'No MP4 was rendered.\n'
