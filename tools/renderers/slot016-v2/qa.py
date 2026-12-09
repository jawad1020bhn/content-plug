#!/usr/bin/env python3
"""Technical and content QC for Slot 016 v2 (A Page of Mercy)."""
from __future__ import annotations

import json
import math
import re
import shutil
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
JOB = ROOT / "jobs/016_ad-duha_93-6-11_yasser-ad-dussary_v2"
ASSET = ROOT / "assets/quran/016_ad-duha_93-6-11_yasser-ad-dussary"
OUT = ROOT / "outputs/quran-016_ad-duha_93-6-11_yasser-ad-dussary_en_1080x1920_v2.mp4"
META = ROOT / "metadata/016_ad-duha_93-6-11_yasser-ad-dussary_v2"
FF = ROOT / ".venv/bin/ffmpeg"
FFPROBE = ROOT / ".venv/bin/ffprobe"
W, H, FPS = 1080, 1920, 30
MID = {"93:6": 2.50, "93:7": 8.00, "93:8": 14.50, "93:9": 20.00, "93:10": 24.00, "93:11": 29.20}
checks: dict[str, dict] = {}


def run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, check=True, **kw)


def gate(name: str, ok: bool, detail: str) -> None:
    checks[name] = {"pass": bool(ok), "detail": detail}
    print(("PASS " if ok else "FAIL ") + name + " — " + detail)


def frame(path: Path, t: float) -> np.ndarray:
    p = run([str(FF), "-v", "error", "-ss", f"{t:.3f}", "-i", str(path), "-frames:v", "1",
             "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    a = np.frombuffer(p.stdout, dtype=np.uint8)
    if a.size != W * H * 3:
        raise RuntimeError(f"decoded {a.size} bytes at {t:.3f}s from {path}, expected {W*H*3}")
    return a.reshape(H, W, 3)


def srt_time(s: str) -> int:
    h, m, rest = s.split(":")
    sec, ms = rest.split(",")
    return (int(h) * 3600 + int(m) * 60 + int(sec)) * 1000 + int(ms)


META.mkdir(parents=True, exist_ok=True)
readcheck_src = JOB / "readcheck-v2.txt"
if readcheck_src.exists():
    shutil.copyfile(readcheck_src, META / "readcheck.txt")
    rc_text = readcheck_src.read_text(errors="replace")
    rc_ok = [ln for ln in rc_text.splitlines() if ln.startswith("OK ")]
    gate("G4_handwriting_readcheck", len(rc_ok) == 7 and "BAD " not in rc_text,
         f"Lemo readcheck: {len(rc_ok)}/7 handwritten labels/title pass at 0.10 s sampling")

# Container, streams and complete decode.
probe = json.loads(run([str(FFPROBE), "-v", "error", "-count_frames", "-show_entries",
    "stream=index,codec_name,codec_type,width,height,pix_fmt,color_range,color_space,color_transfer,color_primaries,r_frame_rate,nb_read_frames,sample_rate,channels,duration:format=duration",
    "-of", "json", str(OUT)], stdout=subprocess.PIPE, text=True).stdout)
v = next(s for s in probe["streams"] if s["codec_type"] == "video")
a = next(s for s in probe["streams"] if s["codec_type"] == "audio")
frames = int(v["nb_read_frames"])
duration = float(probe["format"]["duration"])
fps = float(v["r_frame_rate"].split("/")[0]) / float(v["r_frame_rate"].split("/")[1])
gate("G0_container", v["codec_name"] == "h264" and v["pix_fmt"] == "yuv420p" and v.get("color_range") == "tv" and v.get("color_space") == "bt709" and v["width"] == W and v["height"] == H,
     f"{v['codec_name']} {v['pix_fmt']} {v.get('color_range')}/{v.get('color_space')} {v['width']}x{v['height']}")
gate("G0_timing", frames == 1011 and abs(fps - 30) < 1e-6 and abs(duration - 33.70) < 0.03,
     f"{frames} frames, {fps:g} fps, {duration:.3f} s")
gate("G0_audio_stream", a["codec_name"] == "aac" and int(a["sample_rate"]) == 44100 and int(a["channels"]) == 2 and abs(float(a["duration"]) - 33.68) < 0.02,
     f"{a['codec_name']} {a['sample_rate']} Hz, {a['channels']} channels, {float(a['duration']):.3f} s")
dec = subprocess.run([str(FF), "-v", "error", "-i", str(OUT), "-f", "null", "-"], capture_output=True, text=True)
gate("G0_full_decode", dec.returncode == 0 and not dec.stderr.strip(), "no decoder errors" if not dec.stderr.strip() else dec.stderr[:300])

# Decoded PCM must match the mastered source sample-for-sample.
def pcm_hash(path: Path) -> str:
    p = run([str(FF), "-v", "error", "-i", str(path), "-map", "0:a:0", "-f", "hash", "-hash", "sha256", "-"],
            stdout=subprocess.PIPE, text=True)
    return p.stdout.strip().split("=")[-1]
source_hash, output_hash = pcm_hash(ASSET / "recitation.m4a"), pcm_hash(OUT)
gate("G1_recitation_unchanged", source_hash == output_hash, f"decoded PCM SHA-256 {output_hash[:16]}…")

# Loudness and true peak.
loud = subprocess.run([str(FF), "-hide_banner", "-nostats", "-i", str(OUT), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
il = [float(x) for x in re.findall(r"I:\s*(-?[0-9.]+) LUFS", loud)]
tp = [float(x) for x in re.findall(r"Peak:\s*(-?[0-9.]+) dBFS", loud)]
lra = [float(x) for x in re.findall(r"LRA:\s*([0-9.]+) LU", loud)]
integrated = il[-1] if il else float("nan")
true_peak = tp[-1] if tp else float("nan")
gate("G1_loudness", math.isfinite(integrated) and -15 <= integrated <= -13 and true_peak <= -1,
     f"{integrated:.1f} LUFS integrated, {true_peak:.1f} dBTP" + (f", LRA {lra[-1]:.1f} LU" if lra else ""))

# Stream every frame at reduced resolution for blank/freeze/final-hold checks.
fw, fh = 270, 480
fs = fw * fh
p = subprocess.Popen([str(FF), "-v", "error", "-i", str(OUT), "-map", "0:v:0", "-vf", f"scale={fw}:{fh}:flags=area,format=gray",
                      "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
means, stds, diffs = [], [], []
prev = None
count = 0
while True:
    b = p.stdout.read(fs)
    if not b:
        break
    if len(b) != fs:
        raise RuntimeError("truncated raw frame stream")
    cur = np.frombuffer(b, dtype=np.uint8).astype(np.float32)
    means.append(float(cur.mean())); stds.append(float(cur.std()))
    if prev is not None:
        diffs.append(float(np.abs(cur - prev).mean()))
    prev = cur
    count += 1
err = p.stderr.read().decode(errors="replace")
rc = p.wait()
if rc or err.strip():
    raise RuntimeError(f"raw decode failed: {err[:500]}")
blank = []
full_bleed = []
for i, (sd, mean) in enumerate(zip(stds, means)):
    if sd >= 1.0:
        continue
    # The one full-bleed gold field is the intentional 26.82 s colour-flood match cut,
    # not a missing/blank frame. Verify its colour rather than exempting the timestamp.
    if abs(i / FPS - 26.8) < 0.02 and 180 < mean < 210:
        full_bleed.append(i)
    else:
        blank.append(i)
gate("G2_no_blank_frame", count == frames and not blank,
     f"{count} decoded; {len(blank)} blank; full-bleed colour-flood frame(s): {full_bleed}; minimum std {min(stds):.2f}")

# Runs of near-identical frames before the deliberate resolved hold.
static = [i + 1 for i, d in enumerate(diffs) if d < 0.05]  # frame index i+1
runs = []
if static:
    start = last = static[0]
    for i in static[1:]:
        if i == last + 1:
            last = i
        else:
            runs.append((start, last)); start = last = i
    runs.append((start, last))
hold_start = math.ceil(32.38 * FPS)
pre_runs = [(a, b) for a, b in runs if b < hold_start]
max_pre = max(((b - a + 1) / FPS for a, b in pre_runs), default=0.0)
gate("G2_no_unexpected_freeze", max_pre < 0.50, f"longest pre-hold near-static run {max_pre:.2f} s")
trail = 0
for d in reversed(diffs):
    if d < 0.08:
        trail += 1
    else:
        break
hold_s = trail / FPS
gate("G3_resolved_hold", hold_s >= 1.30 - 1e-6, f"trailing static run {hold_s:.2f} s ({trail + 1} frames)")

# Caption source/timing checks, including the actual canvas chip layout.
timings = {r["verse_key"]: r for r in json.loads((JOB / "timings.json").read_text())["timestamps"]}
translation = json.loads((JOB / "translation.json").read_text())
translation.pop("_meta", None)
verses = json.loads((JOB / "verses.json").read_text())["verses"]
blocks = [b.splitlines() for b in (JOB / "review.srt").read_text().strip().split("\n\n")]
source_ok = len(blocks) == 6 and len(verses) == 6
for block, verse in zip(blocks, verses):
    key = verse["verse_key"]
    times = block[1].split(" --> ")
    expected_ar = " ".join(w["text_qpc_hafs"] for w in verse["words"] if w["char_type_name"] != "end")
    source_ok &= block[2] == f"[{key}]"
    source_ok &= block[3] == expected_ar
    source_ok &= block[4] == translation[key]
    source_ok &= abs(srt_time(times[0]) - timings[key]["start_ms"]) <= 1
    source_ok &= abs(srt_time(times[1]) - timings[key]["end_ms"]) <= 1
gate("G4_caption_sources", source_ok, "QPC Hafs words, Saheeh International and six QF timings match verbatim")

page_json = run(["node", str(HERE / "qa_page.mjs"), str(HERE / "film")], stdout=subprocess.PIPE, text=True).stdout.strip().splitlines()[-1]
page = json.loads(page_json)
layout_ok = len(page["subs"]) == 6 and abs(page["duration"] - 33.70) < 1e-6
layout_rows = []
for q in page["subs"]:
    key = q["id"]
    joined = " ".join(q["lines"])
    c = q["chip"]
    ok = (joined == translation[key] and abs(q["t0"] - timings[key]["start_ms"] / 1000) < 1e-6
          and abs(q["t1"] - timings[key]["end_ms"] / 1000) < 1e-6 and len(q["lines"]) <= 2
          and max(q["widths"]) <= c["w"] - 68 and c["x"] >= 70 and c["x"] + c["w"] <= 1010
          and c["y"] >= 0 and c["y"] + c["h"] <= 1740)
    layout_ok &= ok
    layout_rows.append({"verse": key, "lines": q["lines"], "chip": c, "max_text_width": round(max(q["widths"]), 1), "pass": bool(ok)})
gate("G4_english_canvas", layout_ok, "6/6 verbatim lines, 1–2 lines each, no chip overflow; chips x≥70, right≤1010, bottom≤1740")

# Verify the burned Arabic/reference by differencing the final picture against the Lemo original.
ink_rows = []
ink_ok = True
for key, t in MID.items():
    base = frame(JOB / "picture.mp4", t)
    final = frame(OUT, t)
    d = np.abs(final.astype(np.int16) - base.astype(np.int16)).max(axis=2)
    mask = d > 40
    mask[240:, :] = False
    ys, xs = np.where(mask)
    if len(xs) < 100:
        ink_ok = False
        ink_rows.append({"verse": key, "pass": False, "changed_pixels": int(len(xs))})
        continue
    box = [int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1)]
    ar = mask[:190, :]
    ref = mask[190:240, :]
    ay, ax = np.where(ar)
    ry, rx = np.where(ref)
    ok = (box[0] >= 0 and box[2] <= W and box[1] >= 100 and box[3] <= 240
          and len(ax) >= 100 and len(rx) >= 10)
    ink_ok &= ok
    ink_rows.append({"verse": key, "pass": bool(ok), "ink_bbox": box, "arabic_pixels": int(len(ax)), "reference_pixels": int(len(rx))})
gate("G5_arabic_reference_ink", ink_ok, "all 6 cues have shaped Arabic and [93:x] ink in the reserved y=100–240 band")

# Poster and contact sheet from the actual deliverables.
poster = META / "poster.png"
run([str(FF), "-y", "-v", "error", "-ss", "33.20", "-i", str(OUT), "-frames:v", "1", str(poster)])
times = [0.50, 3.00, 8.00, 12.00, 15.50, 20.00, 24.00, 26.70, 27.10, 29.50, 31.50, 33.30]
thumb_w, thumb_h, label_h = 270, 480, 24
sheet = Image.new("RGB", (thumb_w * 4, (thumb_h + label_h) * 3), "#d8cbb6")
draw = ImageDraw.Draw(sheet)
for i, t in enumerate(times):
    im = Image.fromarray(frame(OUT, t)).resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    x, y = (i % 4) * thumb_w, (i // 4) * (thumb_h + label_h)
    sheet.paste(im, (x, y))
    draw.text((x + 8, y + thumb_h + 5), f"{t:05.2f}s", fill="#43362e")
sheet.save(META / "qa.png")
sheet.save(META / "contact-sheet.jpg", quality=92)

report = {
    "file": str(OUT.relative_to(ROOT)),
    "title": "A Page of Mercy",
    "style": "Lemo Opuscar ipad-sketch / Tablet Sketch Explainer",
    "measured": {
        "duration_s": duration, "frames": frames, "fps": fps, "canvas": f"{W}x{H}",
        "video": f"{v['codec_name']} / {v['pix_fmt']}", "audio": f"{a['codec_name']} {a['sample_rate']} Hz stereo, stream copy",
        "integrated_lufs": integrated, "true_peak_dbtp": true_peak,
        "lra_lu": lra[-1] if lra else None, "decoded_pcm_sha256": output_hash,
        "min_frame_std": min(stds), "mean_frame_std": float(np.mean(stds)),
        "resolved_hold_s": hold_s, "longest_prehold_static_s": max_pre,
    },
    "gates": checks,
    "captions": {"english_layout": layout_rows, "arabic_reference": ink_rows,
                 "readcheck": "readcheck.txt"},
    "visuals": {"footage_used": False, "external_image_assets": False, "renderer": "Lemo Opuscar core/render + adapted ipad-sketch engine",
                 "human_review_required": True, "posting_approved": False},
}
(META / "qa.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
print(f"QA report: {META / 'qa.json'}")
if not all(c["pass"] for c in checks.values()):
    raise SystemExit(1)
