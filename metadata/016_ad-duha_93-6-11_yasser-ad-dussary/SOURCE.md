# Slot 016 v2 sources — “A Page of Mercy” · Ad-Duha 93:6–11

- **Recitation:** Sheikh Yasser Al-Dosari (Yasser ad-Dussary), Hafs Murattal, Quran Foundation
  chapter-reciter 97. This is the same 33.68 s mastered recitation used by Slot 016 v1, originally
  cut from source 15.62–47.00 s of the retained QuranicAudio `093.mp3`, with a 0.8 s lead and a
  1.5 s tail. The v2 mux stream-copies that master; decoded PCM is unchanged.
- **Arabic:** QPC Hafs `text_qpc_hafs`, Quran Foundation `by_chapter/93`, paired with
  `UthmanicHafs1Ver18.ttf` and rendered by libass with `shaping=1`. No ASR, no retyping, no machine
  translation and no wording edits.
- **English:** Saheeh International, Quran Foundation resource 20, verbatim. The complete line is
  held for each verse interval in the film's paper-chip subtitle. The footnote marker in 93:10 was
  display markup only and is not part of the wording.
- **Timing:** QF `chapter_recitations/97/93?segments=true`, valid for this exact chapter file.
  Film time = 0.8 s lead + (source time − 15.62 s). The six intervals are 0.80–5.32, 5.45–11.54,
  11.66–17.73, 17.87–21.68, 21.79–26.67 and 26.82–31.49 s.
- **Audio treatment:** unchanged from Slot 016 v1: `quran_audio_polish.py --wet 0.08 --predelay 50
  --target-lufs -14.5 --ceiling -1.5`; measured −14.6 LUFS integrated and −3.8 dBTP. Native pitch
  and pace. No music and no added scene sound under the scripture.
- **Visuals:** *A Page of Mercy*, a new original pencil-and-colour page built with the Lemo Opuscar
  **Tablet Sketch Explainer** style (`ipad-sketch`, pinned plug-in commit `439b98a`). Six drawings
  stand for shelter, guidance, provision, protection, welcome and gratitude. **No footage, human
  figure, depiction of Allah or the Prophet, or external image/video asset.**
- **Type:** KFGQPC HAFS Uthmanic Script for Arabic; Cormorant Garamond for references (both
  existing slot assets); Caveat Bold/Medium (SIL OFL 1.1) for on-page English handwriting. Canonical
  Arabic is composited after the picture, never drawn or animated glyph by glyph.
- **Build:** `tools/renderers/slot016-v2/render.sh`; technical/content QC:
  `tools/renderers/slot016-v2/qa.py`. The rejected *The Quiet Dawn* dawn-world treatment is not
  reused.

Human review of the Arabic and translation is required before posting. Nothing is uploaded
automatically; publication requires explicit user approval.
