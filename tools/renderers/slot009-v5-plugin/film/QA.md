# Slot 009 v5 QA

**State: awaiting human review; not approved, uploaded, or published.**

- Export: `outputs/quran-009_aal-e-imran_3-193-194_minshawi_en_1080x1920_v5.mp4`
- Container duration 48.018866 s; picture 48.000 s, 1080×1920, H.264, 30 fps / 1,440 frames. File size 17,725,112 bytes; SHA-256 `4dd490b7c87d8ddfb8825a6e4e299f8f7e36c88a45463fbe422c3f8694df2ab0`.
- Audio: AAC, 44.1 kHz stereo. Its packet-stream SHA-256 (`04e9c8e2e7a263e3ddf978088575d683a70652d99fbc6b7c159193ec8a34be01`) matches v4 exactly.
- Full decode: 1,440/1,440 frames. Exact repeated-frame count: 0. `blackdetect=d=0.01:pix_th=0.08`: no black intervals.
- Opening-to-final-frame grayscale MAE: 0.6082. The final picture uses the existing 0.55 s match-dissolve.
- Poster sampled from the first caption beat and seven-beat / center-cropped 20:9 contact sheet: `metadata/009_aal-e-imran_3-193-194_minshawi/poster_v5.png`, `qa_v5.png`.
- Caption text, timing, layout and recitation are unchanged from v4. Credits remain in sidecars, not burned in.
- The only visual replacement is the new original generated miniature-style green valley and stream. Its final prompt and credit are archived in this project; the old Pinterest background is not used.

The image, audio stream, caption placement and full-speed reel still require human creative review before any publication decision.
