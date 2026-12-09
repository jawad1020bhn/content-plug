#!/usr/bin/env python3
"""Adapt the verified libass layer to the Tablet Sketch paper palette.

quran_subtitles.py deliberately owns canonical text, timings and complex shaping.  This
small post-process changes only ASS style colours: its defaults are light-on-dark, whereas
this film's Arabic and reference sit directly on warm cream paper.
"""
from pathlib import Path
import argparse

ap = argparse.ArgumentParser()
ap.add_argument("input", type=Path)
ap.add_argument("output", type=Path)
a = ap.parse_args()
lines = a.input.read_text(encoding="utf-8").splitlines()
out = []
seen = set()
for line in lines:
    if line.startswith("Style: QuranArabic,"):
        line = line.replace("&H00F5EFE6", "&H002E3643")  # graphite #43362E
        seen.add("arabic")
    elif line.startswith("Style: QuranRef,"):
        line = line.replace("&H00C9BFAF", "&H004C5B6B")  # warm dark grey #6B5B4C
        seen.add("ref")
    out.append(line)
if seen != {"arabic", "ref"}:
    raise SystemExit(f"expected Arabic and reference styles, found {sorted(seen)}")
a.output.write_text("\n".join(out) + "\n", encoding="utf-8")
print(a.output)
