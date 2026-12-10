#!/usr/bin/env python3
"""Reuse Slot 016's canonical QPC text, named translation and QF timing for v2."""
from pathlib import Path
import runpy
import shutil

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
V1_JOB = ROOT / "jobs/016_ad-duha_93-6-11_yasser-ad-dussary"
V2_JOB = ROOT / "jobs/016_ad-duha_93-6-11_yasser-ad-dussary_v2"
V1_JOB.mkdir(parents=True, exist_ok=True)
runpy.run_path(str(HERE.parent / "slot016/build_data.py"), run_name="__main__")
V2_JOB.mkdir(parents=True, exist_ok=True)
for name in ("verses.json", "timings.json", "translation.json"):
    shutil.copyfile(V1_JOB / name, V2_JOB / name)
print("v2 canonical inputs:", V2_JOB)
