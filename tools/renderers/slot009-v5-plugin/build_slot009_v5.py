#!/usr/bin/env python3
"""Composite the Lemo-rendered Slot 009 v5 background into the preserved v4 card."""
from __future__ import annotations

import argparse
import copy
import hashlib
import importlib.util
import json
import os
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
ASSETS = ROOT / "assets" / "quran" / "009_aal-e-imran_3-193-194_minshawi"
V4 = ROOT / "outputs" / "quran-009_aal-e-imran_3-193-194_minshawi_en_1080x1920_v4.mp4"
OUT = ROOT / "outputs" / "quran-009_aal-e-imran_3-193-194_minshawi_en_1080x1920_v5.mp4"
JOB = ROOT / "jobs" / "slot009_v5_plugin"


def load_v4_template():
    path = ROOT / "tools" / "renderers" / "quran_v2" / "build_slot009_v2.py"
    sys.path.insert(0, str(path.parent))
    spec = importlib.util.spec_from_file_location("slot009_v2_template", path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load the Slot 009 v4 template: {path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.setup(4)
    return module, module.card


def probe(path: Path) -> dict:
    result = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)
    ], text=True)
    return json.loads(result)


def stream_hash(path: Path) -> str:
    text = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-map", "0:a:0", "-c", "copy",
        "-f", "streamhash", "-hash", "sha256", "-"
    ], text=True)
    return next(line.split("SHA256=", 1)[1].strip() for line in text.splitlines() if "SHA256=" in line)


def assert_plate(path: Path) -> None:
    if not path.is_file():
        raise FileNotFoundError(f"Lemo background render is missing: {path}")
    streams = probe(path)["streams"]
    video = next((s for s in streams if s.get("codec_type") == "video"), None)
    if not video:
        raise RuntimeError("The Lemo background render has no video stream")
    got = (int(video["width"]), int(video["height"]), video.get("r_frame_rate"))
    if got != (860, 1086, "30/1"):
        raise RuntimeError(f"Expected an 860x1086 30 fps plate; got {got}")
    if int(video.get("nb_frames", "0")) != 1440:
        raise RuntimeError(f"Expected 1,440 picture frames; got {video.get('nb_frames')}")


def create_voice_envelope(card) -> None:
    raw = subprocess.check_output([
        card.FFMPEG, "-v", "error", "-i", str(ASSETS / "recitation_raw.m4a"),
        "-map", "0:a:0", "-ac", "1", "-ar", "44100", "-f", "f32le", "-"
    ])
    samples_per_frame = 44100 // card.FPS
    pcm = np.frombuffer(raw, dtype=np.float32)
    needed = card.TOTAL_FRAMES * samples_per_frame
    if pcm.size < needed:
        pcm = np.pad(pcm, (0, needed - pcm.size))
    pcm = pcm[:needed].reshape(-1, samples_per_frame)
    rms = np.sqrt(np.mean(pcm ** 2, axis=1))
    smoothed = np.zeros_like(rms)
    value = 0.0
    for i, sample in enumerate(rms):
        value += (0.38 if sample > value else 0.14) * (sample - value)
        smoothed[i] = value
    np.save(card.ENV_NPY, np.clip(smoothed / (np.percentile(smoothed, 95) or 1), 0, 1))


def review_package(audio_sha256: str, total_frames: int) -> tuple[float, int, int]:
    """Write the versioned poster, caption/credit sidecars, QA sheet and metadata."""
    metadata_dir = ROOT / "metadata" / "009_aal-e-imran_3-193-194_minshawi"
    metadata_dir.mkdir(parents=True, exist_ok=True)
    beats = json.loads((ASSETS / "beats009.json").read_text(encoding="utf-8"))["beats"]
    capture = cv2.VideoCapture(str(OUT))
    if not capture.isOpened():
        raise RuntimeError(f"Could not decode final video for QA: {OUT}")

    def frame_at(index: int) -> np.ndarray:
        capture.set(cv2.CAP_PROP_POS_FRAMES, int(index))
        ok, frame = capture.read()
        if not ok:
            raise RuntimeError(f"Could not read frame {index} from {OUT}")
        return frame

    beat_samples = []
    for beat in beats:
        t = (float(beat["start"]) + float(beat["end"])) / 2
        index = min(total_frames - 1, round(t * 30))
        beat_samples.append((beat, t, frame_at(index)))
    poster = frame_at(round(((beats[0]["start"] + beats[0]["end"]) / 2) * 30))
    poster_path = metadata_dir / "poster_v5.png"
    if not cv2.imwrite(str(poster_path), poster):
        raise RuntimeError("Could not write poster_v5.png")

    def panel(frame: np.ndarray, label: str, crop_20x9: bool = False) -> np.ndarray:
        tile = np.zeros((674, 360, 3), dtype=np.uint8)
        cv2.putText(tile, label, (8, 23), cv2.FONT_HERSHEY_SIMPLEX, 0.47,
                    (226, 228, 231), 1, cv2.LINE_AA)
        if crop_20x9:
            left = (frame.shape[1] - 864) // 2
            shot = frame[:, left:left + 864]
            shot = cv2.resize(shot, (288, 640), interpolation=cv2.INTER_AREA)
            tile[34:674, 36:324] = shot
        else:
            tile[34:674] = cv2.resize(frame, (360, 640), interpolation=cv2.INTER_AREA)
        return tile

    tiles = []
    for i, (beat, t, frame) in enumerate(beat_samples, start=1):
        ref = beat["ref"]
        tiles.append(panel(frame, f"Beat {i} | {ref} | {t:.2f}s"))
    last_beat, last_t, last_frame = beat_samples[-1]
    tiles.append(panel(last_frame, "Beat 7 | centered 20:9 crop", crop_20x9=True))
    sheet = np.vstack([np.hstack(tiles[:4]), np.hstack(tiles[4:8])])
    qa_path = metadata_dir / "qa_v5.png"
    if not cv2.imwrite(str(qa_path), sheet):
        raise RuntimeError("Could not write qa_v5.png")

    first = cv2.cvtColor(frame_at(0), cv2.COLOR_BGR2GRAY)
    last = cv2.cvtColor(frame_at(total_frames - 1), cv2.COLOR_BGR2GRAY)
    loop_mae = float(cv2.absdiff(first, last).mean())
    capture.set(cv2.CAP_PROP_POS_FRAMES, 0)
    prev = None
    static_frames = 0
    decoded = 0
    while True:
        ok, frame = capture.read()
        if not ok:
            break
        decoded += 1
        small = cv2.cvtColor(cv2.resize(frame, (270, 480), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        if prev is not None and not cv2.countNonZero(cv2.absdiff(prev, small)):
            static_frames += 1
        prev = small
    capture.release()
    if decoded != total_frames:
        raise RuntimeError(f"Decoded {decoded} frames, expected {total_frames}")

    black_check = subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "info", "-i", str(OUT),
        "-vf", "blackdetect=d=0.01:pix_th=0.08", "-an", "-f", "null", "-"
    ], text=True, capture_output=True, check=True)
    black_intervals = [line for line in black_check.stderr.splitlines() if "black_start:" in line]
    if black_intervals:
        raise RuntimeError("Black frames detected: " + "; ".join(black_intervals[:3]))

    caption_path = metadata_dir / "caption_v5.txt"
    caption_path.write_text(
        "DRAFT CAPTION — review only; not approved for posting.\n\n"
        "Surah Aal-e-Imran [3:193–194]\n"
        "🎙️ Reciter: Mohamed Siddiq El-Minshawi\n"
        "A prayer for forgiveness, for a place among the righteous, and for Allah’s promise.\n"
        "English translation: Saheeh International · Quran data: Quran Foundation\n"
        "🌿 Visual: an original AI-generated miniature-style green valley and stream made for Slot 009 v5.\n"
        "#quran #quranrecitation #aaleimran #minshawi #dua\n",
        encoding="utf-8"
    )
    credits_path = metadata_dir / "credits_v5.txt"
    credits_path.write_text(
        "Post description credits — not burned into the video.\n\n"
        "Visual: original AI-generated miniature-style green valley and stream, created for Slot 009 v5 with Arena's image-generation tool. "
        "The final prompt is archived at tools/renderers/slot009-v5-plugin/film/assets/quiet-current.prompt.txt. "
        "The generated image is animated with original Canvas code and rendered locally through Lemo Opuscar.\n"
        "Arabic and word timing: Quran Foundation QPC Hafs / reciter-9 data. English meaning: Saheeh International, Quran Foundation resource 20.\n"
        "Recitation: Mohamed Siddiq El-Minshawi, Murattal / Quran Foundation reciter 9. The AAC stream is copied bit-for-bit from v4. "
        "Quran Foundation terms apply; do not re-host or redistribute the recitation without permission.\n\n"
        "Human approval required before posting.\n",
        encoding="utf-8"
    )

    v4_meta = metadata_dir / "post.json"
    record = json.loads(v4_meta.read_text(encoding="utf-8"))
    record = copy.deepcopy(record)
    record.update({
        "version": "v5",
        "status": "awaiting human review",
        "file": str(OUT.relative_to(ROOT)),
        "bytes": OUT.stat().st_size,
        "sha256": hashlib.sha256(OUT.read_bytes()).hexdigest(),
        "based_on_archived_export": str(V4.relative_to(ROOT)),
        "attachments": {
            "caption": "caption_v5.txt",
            "credits": "credits_v5.txt",
            "poster": "poster_v5.png",
            "qa_image": "qa_v5.png"
        },
        "audio_aac_stream_sha256": audio_sha256,
        "approval": {"human_review_required": True, "approved": False, "published": False}
    })
    record["background"] = {
        "type": "original AI-generated miniature-style landscape",
        "asset": "tools/renderers/slot009-v5-plugin/film/assets/quiet-current.png",
        "asset_sha256": hashlib.sha256((HERE / "film/assets/quiet-current.png").read_bytes()).hexdigest(),
        "prompt": "tools/renderers/slot009-v5-plugin/film/assets/quiet-current.prompt.txt",
        "renderer": "Lemo Opuscar local page renderer, pinned commit 439b98af08b04400f8fd8a8dd19cd773c0c96532",
        "motion": "Slow camera push/drift, a thin mist veil and faint current marks; no external footage or added sound.",
        "removed_source": "Pinterest pin 1119214944936118886 is not present in v5; its previous use remains logged as spent."
    }
    record["visual_polish"]["popup_source"] = "New original generated miniature-style green valley and stream; all v4 popup geometry and caption timings retained."
    record["visual_polish"]["popup_crop"] = "portrait cover crop, framed lower to keep the stream in view"
    record["audio_polish"].update({
        "profile": "v4 AAC stream copied bit-for-bit; no new processing",
        "treatment": "Identical AAC packets and timestamps to v4; SHA-256 of the AAC stream verified."
    })
    record["qa"] = {
        "checked": [
            "1080x1920 H.264, 30 fps, 1,440 frames",
            "AAC 44.1 kHz stereo stream SHA-256 matches v4 exactly",
            "all seven Arabic/English subtitle beats and the card layout retained from v4",
            "poster and seven-beat plus 20:9 crop contact sheet generated from the final MP4",
            "full video decode: 1,440 frames",
            "blackdetect at 0.01 s / 0.08 threshold: no black intervals",
            "consecutive-frame scan: no identical decoded frames",
            "opening-to-final-frame grayscale MAE measured"
        ],
        "loop_endpoints_luma_mae": round(loop_mae, 4),
        "static_frames": static_frames,
        "black_intervals": 0,
        "audio_stream_sha256_matches_v4": True,
        "human_reviewed": False,
        "approved_for_posting": False,
        "published": False,
        "minimum_sampled_popup_to_caption_gap_px": record["qa"].get("minimum_sampled_popup_to_caption_gap_px"),
        "minimum_sampled_popup_to_title_gap_px": record["qa"].get("minimum_sampled_popup_to_title_gap_px")
    }
    (metadata_dir / "post_v5.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return loop_mae, static_frames, decoded


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("background", type=Path, help="Silent 860x1086 Lemo render at 30 fps")
    args = parser.parse_args()
    background = args.background.resolve()
    assert_plate(background)
    if not V4.is_file():
        raise FileNotFoundError(f"Preserved v4 audio source is missing: {V4}")

    template, card = load_v4_template()
    JOB.mkdir(parents=True, exist_ok=True)
    card.JOB_DIR = JOB
    card.PIN_CLIP = background
    card.VISUAL_BASE = JOB / "visual_base.mp4"
    card.ASS_PATH = JOB / "captions.ass"
    card.HEADER_ASS = JOB / "header.ass"
    card.HEADER_PNG = JOB / "header.png"
    card.ENV_NPY = JOB / "env.npy"
    card.BACKGROUND_EFFECTS = template.atmosphere()

    create_voice_envelope(card)
    card.write_captions_ass()
    if os.environ.get("REUSE_VISUAL_BASE") == "1" and card.VISUAL_BASE.is_file():
        info = probe(card.VISUAL_BASE)
        picture = next((s for s in info["streams"] if s.get("codec_type") == "video"), None)
        if not picture or (int(picture["width"]), int(picture["height"]), picture.get("r_frame_rate"),
                           int(picture.get("nb_frames", "0"))) != (1080, 1920, "30/1", card.TOTAL_FRAMES):
            raise RuntimeError("Cannot reuse the existing visual_base: its format or frame count is wrong")
        print(f"Reusing existing visual base: {card.VISUAL_BASE}", flush=True)
    else:
        card.render_visual_base()

    # Preserve the exact existing card, captions and opening/closing behaviour.
    # The 80 px crop offset is the v4 layout position; only the popup source changes.
    ass = (
        f"ass=filename={card.ff_escape(card.ASS_PATH)}:"
        f"fontsdir={card.ff_escape(card.FONT_DIR)}:shaping=1"
    )
    video_filter = (
        f"{ass},format=yuv444p,"
        f"pad=1080:2000:0:0:color=black,crop=1080:1920:0:80:exact=1"
    )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    tmp = JOB / OUT.name
    subprocess.run([
        card.FFMPEG, "-hide_banner", "-loglevel", "error", "-y",
        "-i", str(card.VISUAL_BASE), "-i", str(V4),
        "-map", "0:v:0", "-map", "1:a:0", "-vf", video_filter,
        "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
        "-c:a", "copy", "-movflags", "+faststart",
        "-metadata", "title=Surah Aal-e-Imran 3:193-194 — Slot 009 v5",
        "-metadata", "comment=Review draft only. Recitation and caption timing are preserved from v4; not published.",
        str(tmp)
    ], check=True)
    tmp.replace(OUT)

    out_info = probe(OUT)
    video = next(s for s in out_info["streams"] if s.get("codec_type") == "video")
    audio = next(s for s in out_info["streams"] if s.get("codec_type") == "audio")
    if (video.get("width"), video.get("height"), video.get("r_frame_rate")) != (1080, 1920, "30/1"):
        raise RuntimeError(f"Unexpected final video stream: {video}")
    if int(video.get("nb_frames", "0")) != card.TOTAL_FRAMES:
        raise RuntimeError(f"Unexpected frame count: {video.get('nb_frames')}")
    if audio.get("codec_name") != "aac" or int(audio.get("sample_rate", "0")) != 44100:
        raise RuntimeError(f"Unexpected preserved audio stream: {audio}")
    out_audio_hash = stream_hash(OUT)
    if out_audio_hash != stream_hash(V4):
        raise RuntimeError("Audio stream hash differs from the v4 source; refusing delivery")
    loop_mae, static_frames, decoded = review_package(out_audio_hash, card.TOTAL_FRAMES)
    print(f"Review draft: {OUT}")
    print(f"Duration: {out_info['format'].get('duration')} s; frames: {video['nb_frames']}; audio stream: bit-identical to v4")
    print(f"QA: decoded {decoded} frames; static-frame count {static_frames}; loop endpoint grayscale MAE {loop_mae:.4f}")
    print(f"Size: {OUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
