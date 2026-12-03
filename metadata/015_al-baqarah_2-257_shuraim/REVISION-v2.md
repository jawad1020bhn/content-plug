# Slot 015 v2 · Instagram cut

- **Opening:** the moving train-window view and “Into the light” are visible from the first frame. The first bilingual phrase starts during the existing short audio lead-in; subsequent phrases follow the recitation.
- **Motion:** tapered frame reflections follow emphasized words. A single line-drawn glyph and a five-part progress track respond to phrase changes without covering the footage.
- **Readability:** captions sit higher with more room for the Reels interface. The closing caption keeps both languages distinct. Actual interface overlap may vary by device and post caption length.
- **Footage:** the same highest available 720×1280 rendition of pin `1119214944936118859`, with a fixed crop, no additional zoom, and a 0.55 s return to the opening image. The first seconds of footage play slightly faster than the rest of the shot; the recitation clock is unchanged.
- **Audio:** the approved v1 enhanced AAC is copied with identical payload and timestamps. No added sound effects or music.
- **Production:** OpenCV/libass/FFmpeg. MotionSmith was not available in the session. No live Instagram metrics or posting.

Rebuild with `./setup.sh`, then `.venv/bin/python tools/renderers/quran_v2/build_slot015_v2.py`. The rebuild uses the retained v2 as its exact-audio donor, or masters the source recitation if no prior export is present.
