#!/usr/bin/env python3
"""Reuse Slot 016's canonical QPC text, Saheeh International and QF timing for v3."""
from pathlib import Path
import runpy
import shutil

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
CANONICAL_JOB = ROOT / "jobs/016_ad-duha_93-6-11_yasser-ad-dussary"
V3_JOB = ROOT / "jobs/016_ad-duha_93-6-11_yasser-ad-dussary_v3"
CANONICAL_JOB.mkdir(parents=True, exist_ok=True)
runpy.run_path(str(ROOT / "tools/renderers/slot016/build_data.py"), run_name="__main__")
V3_JOB.mkdir(parents=True, exist_ok=True)
for name in ("verses.json", "timings.json", "translation.json"):
    shutil.copyfile(CANONICAL_JOB / name, V3_JOB / name)
print("v3 canonical inputs:", V3_JOB)
