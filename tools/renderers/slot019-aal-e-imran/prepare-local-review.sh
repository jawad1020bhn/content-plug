#!/usr/bin/env bash
# Rebuild ignored local audio/caption inputs for the v2 review composition.
# This helper neither downloads nor publishes media and does not render an MP4.
set -euo pipefail

PROJECT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$PROJECT/../../.." && pwd)"
SOURCE_DIR="$ROOT/assets/quran/009_aal-e-imran_3-193-194_minshawi"
JOB="$ROOT/jobs/019_aal-e-imran_3-196_minshawi/quran"
QURAN_SUBTITLES="$ROOT/clip-desk/scripts/quran_subtitles.py"
FONT_DIR="$ROOT/clip-desk/skills/quran-subtitles/fonts"
AUDIO_196_SOURCE="$SOURCE_DIR/00319196.mp3"
AUDIO_197_SOURCE="$SOURCE_DIR/00319197.mp3"
AUDIO_196_LOCAL="$PROJECT/assets/audio/minshawi-3-196.mp3"
AUDIO_197_LOCAL="$PROJECT/assets/audio/minshawi-3-197.mp3"
CAPTION_196="$PROJECT/assets/captions/quran-3-196-v2.png"
CAPTION_197="$PROJECT/assets/captions/quran-3-197-v2.png"
ASS_FILE="$JOB/captions-v2.ass"
EXPECTED_196_SHA256="c477d44f0566ebd9df3f31412463c20051e71678b8709f1744ef883abeca6218"
EXPECTED_197_SHA256="9bb127370207c1eb65396d1e210faaed802c755e3fa1a18d2a9ce22010b77ffb"
INTRO_SECONDS="2.2"
AUDIO_196_DURATION_MS="8732.875"

PYTHON="${PYTHON:-$ROOT/.venv/bin/python}"
if [[ ! -x "$PYTHON" ]]; then PYTHON="$(command -v python3)"; fi
FFMPEG="${FFMPEG:-$ROOT/.venv/bin/ffmpeg}"
if [[ ! -x "$FFMPEG" ]]; then FFMPEG="$(command -v ffmpeg || true)"; fi

for required in \
  "$AUDIO_196_SOURCE" "$AUDIO_197_SOURCE" \
  "$SOURCE_DIR/qf_3-196.json" "$SOURCE_DIR/qf_3-197.json" \
  "$QURAN_SUBTITLES" "$FONT_DIR/UthmanicHafs1Ver18.ttf" "$FONT_DIR/CormorantGaramond-wght.ttf"; do
  if [[ ! -f "$required" ]]; then
    printf 'Missing required local source: %s\n' "$required" >&2
    exit 1
  fi
done
if [[ -z "$FFMPEG" || ! -x "$FFMPEG" ]]; then
  echo 'FFmpeg is required (run the repository setup or set FFMPEG=/path/to/ffmpeg).' >&2
  exit 1
fi

for spec in "$AUDIO_196_SOURCE:$EXPECTED_196_SHA256" "$AUDIO_197_SOURCE:$EXPECTED_197_SHA256"; do
  source="${spec%%:*}"
  expected="${spec#*:}"
  actual="$(sha256sum "$source" | awk '{print $1}')"
  if [[ "$actual" != "$expected" ]]; then
    printf 'Audio hash mismatch for %s; expected %s, got %s\n' "$source" "$expected" "$actual" >&2
    exit 1
  fi
done

mkdir -p "$JOB" "$PROJECT/assets/audio" "$PROJECT/assets/captions"
cp "$AUDIO_196_SOURCE" "$AUDIO_196_LOCAL"
cp "$AUDIO_197_SOURCE" "$AUDIO_197_LOCAL"

# Normalize only the two tracked QF verse records; keep working files under ignored jobs/.
"$PYTHON" - "$SOURCE_DIR/qf_3-196.json" "$SOURCE_DIR/qf_3-197.json" "$JOB/verses-v2.json" "$JOB/timings-v2.json" "$JOB/translation-v2.json" "$AUDIO_196_DURATION_MS" <<'PY'
import json
from pathlib import Path
import sys

qf196, qf197, verses_path, timings_path, translation_path = map(Path, sys.argv[1:6])
audio_196_ms = float(sys.argv[6])
rows = []
verse_rows = []
for path, offset in ((qf196, 0.0), (qf197, audio_196_ms)):
    verse = json.loads(path.read_text(encoding="utf-8")).get("verse")
    if not isinstance(verse, dict):
        raise SystemExit(f"Missing QF verse object in {path}")
    key = verse.get("verse_key")
    if key not in {"3:196", "3:197"}:
        raise SystemExit(f"Unexpected QF verse key {key!r} in {path}")
    segments = verse.get("audio", {}).get("segments")
    if not isinstance(segments, list) or len(segments) != 7:
        raise SystemExit(f"Expected seven QF word segments for {key}")
    starts = [float(row[2]) for row in segments]
    ends = [float(row[3]) for row in segments]
    shifted = [[row[0], row[1], float(row[2]) + offset, float(row[3]) + offset] for row in segments]
    verse_rows.append(verse)
    rows.append({
        "verse_key": key,
        "timestamp_from": min(starts) + offset,
        "timestamp_to": max(ends) + offset,
        "duration": max(ends) - min(starts),
        "segments": shifted,
    })

translations = {
    "_meta": {
        "translation_name": "Saheeh International text via QuranEnc key english_saheeh; listed as English Translation - Noor International Center, issued by Noor International Center",
        "source_url": "https://quranenc.com/api/v1/translation/aya/english_saheeh/3/197?without_footnotes_symbols=1",
        "translation_key": "english_saheeh",
        "quranenc_version": "1.1.2",
        "quranenc_last_updated": "2025-06-24",
        "quranenc_listing": "https://quranenc.com/api/v1/translations/list/en?localization=en",
        "quranenc_page": "https://quranenc.com/en/browse/english_saheeh/3/197",
        "reuse_terms_observed": "QuranEnc terms require no modification/addition/deletion, attribution to publisher and QuranEnc.com, version notice, note notification, latest version, and no inappropriate ads; review/rights approval remains pending.",
    },
    "3:196": "Be not deceived by the [uninhibited] movement of the disbelievers throughout the land.",
    "3:197": "[It is but] a small enjoyment; then their [final] refuge is Hell, and wretched is the resting place.",
}
for path, value in (
    (verses_path, {"verses": verse_rows}),
    (timings_path, {
        "reciter": "Mohamed Siddiq El-Minshawi (Murattal)",
        "source_url": "https://audio.qurancdn.com/Minshawi/Murattal/mp3/003196.mp3 and 003197.mp3",
        "timestamps": rows,
    }),
    (translation_path, translations),
):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
PY

"$PYTHON" "$QURAN_SUBTITLES" \
  --verses "$JOB/verses-v2.json" --timings "$JOB/timings-v2.json" \
  --range 3:196-197 --out "$ASS_FILE" --srt "$JOB/review-v2.srt" \
  --translation-overrides "$JOB/translation-v2.json" \
  --translation-edition 'QuranEnc version 1.1.2 (last updated 2025-06-24); source wording retained verbatim; edition-specific rights review pending' \
  --translation-credit 'Saheeh International text via QuranEnc english_saheeh; listed title English Translation - Noor International Center, issued by Noor International Center; source QuranEnc.com' \
  --quran-source 'Quran Foundation' \
  --timing-source 'QF word segments for tracked El-Minshawi Murattal audio 3:196–197; no human listening/alignment yet' \
  --reciter 'Mohamed Siddiq El-Minshawi (Murattal)' --surah-name 'Aal-e-Imran' \
  --font-dir "$FONT_DIR" \
  --layers arabic,english,ref --width 1080 --height 1920 \
  --arabic-size 58 --english-size 42 --ref-size 26 \
  --arabic-cpl 30 --arabic-lines 2 --english-cpl 46 \
  --arabic-y 454 --english-y 610 --ref-y 790 \
  --fade-ms 350 --max-duration 11 --max-cps 17 \
  --offset-ms 2200 \
  --source-url 'https://audio.qurancdn.com/Minshawi/Murattal/mp3/003196.mp3; https://audio.qurancdn.com/Minshawi/Murattal/mp3/003197.mp3' \
  --credits-out "$JOB/credits-v2-draft.txt" --strict

# Dark ink with a light hairline makes the captions readable over both sky and terrain.
"$PYTHON" - "$ASS_FILE" <<'PY'
from pathlib import Path
import sys
path = Path(sys.argv[1])
text = path.read_text(encoding="utf-8")
text = text.replace("Title: Aal-e-Imran verified subtitles", "Title: Aal-e-Imran 3:196-197 local caption draft; human verification pending")
text = text.replace(
    "[Script Info]\n",
    "[Script Info]\n; REVIEW DRAFT — Quran/translation review, audio alignment, and reuse rights remain pending.\n; Text and QF cue times are unchanged by style adjustments.\n",
    1,
)
lines = []
for line in text.splitlines():
    if line.startswith("Style: QuranArabic,") or line.startswith("Style: QuranEnglish,"):
        fields = line.split(",")
        if len(fields) != 23:
            raise SystemExit(f"Unexpected ASS style field count: {len(fields)}")
        fields[3] = "&H001D2A23"  # dark green-charcoal ink
        fields[5] = "&H00E8E0D2"  # warm off-white hairline
        fields[16] = "1.1"  # outline width
        fields[17] = "0.8"  # restrained shadow
        line = ",".join(fields)
    elif line.startswith("Style: QuranRef,"):
        fields = line.split(",")
        if len(fields) != 23:
            raise SystemExit(f"Unexpected ASS style field count: {len(fields)}")
        fields[3] = "&H003E4B40"
        fields[5] = "&H00E8E0D2"
        fields[16] = "0.7"
        fields[17] = "0.5"
        line = ",".join(fields)
    lines.append(line)
path.write_text("\n".join(lines) + "\n", encoding="utf-8")
PY

render_caption() {
  local at="$1" out="$2"
  "$FFMPEG" -hide_banner -v error -y \
    -f lavfi -i 'color=c=black@0.0:s=1080x1920:r=30:d=1,format=yuva420p' \
    -vf "setpts=PTS+${at}/TB,ass=filename='$ASS_FILE':fontsdir='$FONT_DIR':shaping=1:alpha=1,format=rgba" \
    -frames:v 1 -update 1 "$out"
}
render_caption 6.2 "$CAPTION_196"
render_caption 16.8 "$CAPTION_197"

printf 'Local v2 review inputs prepared:\n  audio 3:196: %s\n  audio 3:197: %s\n  caption 3:196: %s\n  caption 3:197: %s\n  ASS draft: %s\n' \
  "$AUDIO_196_LOCAL" "$AUDIO_197_LOCAL" "$CAPTION_196" "$CAPTION_197" "$ASS_FILE"
printf 'This helper does not render the MP4.\n'
