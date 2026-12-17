# Slot 018 sources — Aal-e-Imran 3:195 · Mohamed Siddiq El-Minshawi

Working output: `outputs/quran-018_aal-e-imran_3-195_minshawi_en_1080x1920_v1.mp4`  
Post package: `metadata/018_aal-e-imran_3-195_minshawi/`  
Status: local human-review draft; not approved, posted, or uploaded.

## Recitation and Arabic timing

- Reciter: Mohamed Siddiq El-Minshawi, Murattal; Quran Foundation reciter ID 9.
- Audio endpoint: [QF Minshawi Murattal ayah 3:195](https://audio.qurancdn.com/Minshawi/Murattal/mp3/003195.mp3).
- The staged `recitation_source.mp3` is byte-identical to Slot 009's staged `00319195.mp3` (SHA-256 `3c1b10a6272fb107e217a991d6b515e987f3a5f8b8edff5a03d089f8a3e29bbc`). Slot 009's source report records the QF endpoint, 1,031,233 bytes, and 64.452063 s; the staged copy has the same byte count and duration.
- QF word/timing data: `qf_3-195.json` and `recit_3-195.json`; endpoint [Quran.com verses API](https://api.quran.com/api/v4/verses/by_key/3:195?words=true&audio=9&word_fields=text_qpc_hafs). The 43 QPC word markers span 0.850–63.810 s. The QF pause markers at 20.200–21.400 s and 38.150–44.390 s line up with the source's silence/breath intervals; captions are grouped by phrase and held through natural pauses. The second long pause is intentionally retained, not cut or sped up.
- Arabic is QPC Hafs / UthmanicHafs1Ver18; the separately displayed ayah-end marker is omitted. Word forms are taken directly from the QF JSON.
- Source MP3: 64.452063 s, 44.1 kHz stereo. Two-pass EBU R128 dynamic loudness master (target −14.3 LUFS / −1.5 dBTP); the final AAC measures −14.5 LUFS and −1.4 dBTP. Native pace and pitch; no reverb, music, or added effects. The video has 1,934 frames (64.466667 s), within one 30 fps frame of the 64.452063 s audio; no spoken word or natural recitation pause is cut. Source clip audio is not used.

## English translation

- English Translation - Rowwad Translation Center, QuranEnc `english_rwwad`, version V1.0.22.
- Verse text and the translation's supplied footnote are recorded in `rowwad_3-195.json`; source: [QuranEnc 3:195](https://quranenc.com/en/browse/english_rwwad/3/195) and [translation API](https://quranenc.com/api/v1/translation/aya/english_rwwad/3/195?without_footnotes_symbols=1).
- On-screen wording follows the translation verbatim. Its footnote is kept in the post caption/description: “Men and women are of one another and are equal in the reward of their deeds.” No paraphrase is substituted.

## Background clip

- Selected clip: Pinterest board “K” by Jaqqd (`jawed1025t`), candidate 003; pin/media ID `e1_AfqPShwjWVSKSDgINJT68beHzigf6avEykFzAENj4DueWsoVLy8ncw`, [pin page](https://www.pinterest.com/pin/e1_AfqPShwjWVSKSDgINJT68beHzigf6avEykFzAENj4DueWsoVLy8ncw/).
- Candidate identity is cross-checked against `assets/quran/001_al-baqarah_2-152-153_yasser-ad-dussary/candidates.json` (candidate 003; SHA-256 `11a9cd15b4bab817a5ba449108a677babb2ae5f975b8ae48ced9d129617d6263`) and the board K source record. Original file was recovered from Git blob `e1fe7f44812743617eec55b7cae24b68a89d7895` in the earlier candidate pack.
- Source clip: 6.506507 s, 736×414, 29.97 fps, H.264/AAC. Sampled stills show one continuous grassy hill / large-cloud scene with a small person. It is center-cropped into the rounded portrait popup and looped as forward/reverse ping-pong cycles so identical endpoints meet without crossfade ghosting. Original color is retained; source audio is discarded. The reversed motion and short source loop remain human-review points.
- The clip came from the user-supplied board. The user previously stated “no licence issue” for using clips from that supplied board. That statement is recorded as the basis for this private draft, not as an independently verified public stock license; the original creator and any pin-specific reuse terms remain unverified. Clear rights before public or commercial release.

## Style and review limits

- Simple black surround, rounded scenic popup, serif surah title, QPC Arabic / Rowwad English phrase captions, ayah pill, thin progress filament, and subtle ambience in the Slot 009 v4 layout. No Slot 017 Ukiyo-e direction or new illustrative story.
- Builder: `tools/renderers/quran_v2/build_slot018_v1.py`; `--test-preview` creates ignored preflight images under `jobs/018_aal-e-imran_3-195_minshawi/`.
- Quran Foundation must be credited in the accessible post caption/description; its [Developer Terms](https://api-docs.quran.foundation/legal/developer-terms/) prohibit re-hosting QF recitation files and note that commercial use/redistribution may require a separate written content license. The KFGQPC font's commercial-release terms may also require written approval.
- This package is for human review only. No social upload or publication has occurred; explicit approval is required before any future posting.
