# Slot 016 sources — Ad-Duha 93:6–11

- **Recitation:** Sheikh Yasser Al-Dosari (Yasser ad-Dussary), Hafs Murattal, Quran Foundation
  chapter-reciter 97. The source chapter is the same QuranicAudio `093.mp3` retained at
  `assets/quran/011_ad-duha_93-4-5_ad-dussary/093.mp3` (47.0545 s). This slot uses the unused
  remainder: source 15.62–47.00 s, with 0.8 s lead and a 1.5 s tail. No other slot uses these ayat.
- **Arabic:** QPC Hafs `text_qpc_hafs`, Quran Foundation `by_chapter/93`, paired with
  `UthmanicHafs1Ver18.ttf` and rendered by libass with `shaping=1`. No ASR, no machine translation,
  no wording edits.
- **English:** Saheeh International, Quran Foundation resource 20, verbatim. The footnote marker in
  93:10 was display markup only and is not part of the wording.
- **Timing:** QF `chapter_recitations/97/93?segments=true`, valid for this exact chapter file.
  Film time = 0.8 s lead + (source time − 15.62 s). Verse boundaries were checked against the
  waveform (93:6 onset at 15.75 s after the 15.35–15.70 s pause; 93:11 decay to the noise floor).
- **Audio treatment:** `quran_audio_polish.py --wet 0.08 --predelay 50 --target-lufs -14.5
  --ceiling -1.5`. Final measured: −14.6 LUFS integrated, −3.8 dBTP, native pitch and pace.
  No music, no scene sound.
- **Visuals:** *A Page of Mercy*, original pencil-and-colour motion graphics; **no footage, no
  external image or video asset**. Built in the Lemo Opuscar Tablet Sketch Explainer (`ipad-sketch`)
  style: six drawings resolve on one cream page. Libass composites canonical Arabic and verse
  references. The rejected *The Quiet Dawn* treatment is not reused. Rebuild recipe:
  `tools/renderers/slot016-v2/render.sh`.
- **Fonts:** KFGQPC HAFS Uthmanic Script and Cormorant Garamond (existing licensed assets); Caveat
  Bold/Medium handwritten labels (SIL OFL 1.1).

Human review of the Arabic and translation is required before posting.