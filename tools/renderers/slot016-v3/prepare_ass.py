#!/usr/bin/env python3
"""Set readable graphite libass colours for the pale Tabletop App Flythrough mat.

The source text, timings and shaping are exclusively produced by quran_subtitles.py;
this only changes the two canonical style colours for contrast over the paper scene.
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
        line = line.replace("&H00F5EFE6", "&H00212A34")
        seen.add("arabic")
    elif line.startswith("Style: QuranRef,"):
        line = line.replace("&H00C9BFAF", "&H004C5B6B")
        seen.add("ref")
    out.append(line)
if seen != {"arabic", "ref"}:
    raise SystemExit(f"expected Arabic and reference styles, found {sorted(seen)}")
a.output.write_text("\n".join(out) + "\n", encoding="utf-8")
print(a.output)
