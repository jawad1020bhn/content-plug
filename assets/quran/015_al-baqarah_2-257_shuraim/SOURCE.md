# Slot 015 · Al-Baqarah 2:257 · Saud Ash-Shuraim

- **Footage:** [the supplied Pinterest shortlink](https://pin.it/512iBlso2) resolves to [pin 1119214944936118859](https://www.pinterest.com/pin/1119214944936118859/), listed by **Travel**. `pinterest/requested.mp4` is the highest advertised rendition, 720×1280 at 30 fps, 12.733 s, SHA-256 `92ff2f5fe15681699d1bac376c3e350640de92f84ddc5fcbb234644e9f00825f`. The 0.14–12.66 s window is conformed without downsampling or grading, cropped once into the fixed 860×992 rounded window, and retimed over the recitation. No extra zoom, original clip sound, or replacement footage. Original creator and reuse rights not independently verified.
- **Recitation:** [Saud Ash-Shuraim, Hafs Murattal, 2:257](https://audio.qurancdn.com/Shuraym/mp3/002257.mp3). `002257.mp3` is the complete per-ayah recording. A decoded 4478–4505 s excerpt of the [chapter recording](https://download.quranicaudio.com/qdc/saud_ash-shuraym/murattal/002.mp3) was checked against the per-ayah file before being removed from the final source pack. Ten 300 ms mono waveform windows matched at one consistent 1.5036 s offset in the excerpt, with normalized correlations .8434–.9748. QF word timings are relative to `timestamp_from` for the per-ayah file and checked against the waveform; the edit adds a 0.25 s silent lead, preserves the whole spoken ayah, and fades only its quiet tail.
- **Text:** King Fahd Glorious Quran Printing Complex Hafs and Saheeh International (resource 20), via the [Quran Foundation ayah endpoint](https://api.quran.com/api/v4/verses/by_key/2:257?fields=text_qpc_hafs&translations=20). Captions preserve all wording and punctuation, omitting only the Arabic ayah numeral (shown separately) and English footnote markup.
- **Audio:** compared a warmer/lighter profile and a deeper profile. Deep uses a 63 Hz high-pass, 7 dB spectral noise reduction, +2.8 dB warmth at 160 Hz, −2.4 dB at 380 Hz, +2.3 dB at 2.6 kHz, −1.4 dB at 6.2 kHz, 2.35:1 moderate RMS compression, a short dark stereo room send at .23 with 37 ms predelay only on the wet path, and an oversampled limiter. Denoiser and limiter latencies are compensated. No pitch shift, time stretch, music, or clip audio.

Rebuild from the repository root after `./setup.sh`:

```sh
.venv/bin/python tools/renderers/quran_v2/build_slot015.py --audio-only  # compare both audio profiles
.venv/bin/python tools/renderers/quran_v2/build_slot015.py
```
