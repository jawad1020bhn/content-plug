# Slot 010 sources — Az-Zumar 39:53

- **Recitation:** [Minshawi Murattal, recording 039053](https://audio.qurancdn.com/Minshawi/Murattal/mp3/039053.mp3), Quran Foundation reciter 9. Whole ayah, no time stretch or gain change; 0.55 s of lead silence removed and tail silence padded to 25 s. Original MP3 is retained.
- **Arabic / timings:** [Quran Foundation QPC Hafs and reciter word timings](https://api.quran.com/api/v4/verses/by_key/39:53?words=true&audio=9&fields=text_qpc_hafs&word_fields=text_qpc_hafs), archived in `qf_39-53.json`. Four phrase cards are in `beats010.json`; end-of-ayah number and marginal hizb glyph are represented by the separate ayah reference or omitted from the cards.
- **English:** [Rowwad Translation Center / QuranEnc 39:53](https://quranenc.com/en/browse/english_rwwad/39/53). The footnote marker [15] is omitted on-screen; caption wording is otherwise unchanged. The cover uses an excerpt from the verse, not an extra in-video hook card.
- **Popup:** [Pinterest board K](https://www.pinterest.com/jawed1025t/k/), candidate **010**, pin/media identifier `e1_AfqPShw8bwXQoW1ZpriWAQUldapMdZi7nE5QXT1Gb78O0tRAksu7kw`. Recovered from git blob `33ae4dc41e3a03e01532638aa2140fb2b484e308` at `422b92c177ef5bd40a0761db318d1a7626a553f9`. This is the single gorge waterfall shot at **21.50–42.60 s**, not the barrel-wave segment used in superseded 005 drafts. Source 720×1280 at 60 fps; local window conformed to 30 fps and mapped across 25 s (~0.84×). No source audio or added color grade. Original creator/reuse rights not independently verified.

Rebuild from the repository root after `./setup.sh`:

```sh
.venv/bin/python tools/renderers/quran_v2/build_slot010.py --version 1  # requires the archived v1 clip
```

## v2 — replacement popup

- **Source:** user-supplied Pinterest [pin 1119214944936122501](https://www.pinterest.com/pin/1119214944936122501/) ([short link](https://pin.it/7bsc63iXb)), shared by **Wander With Me**. Blue and white flower field, lone tree, and towering cloud. The imported video track is 10.433 s at 720×1280, 30 fps. Creator and reuse rights are not independently verified.
- **Treatment:** two passes joined by a 0.4 s dissolve and mapped across 25 s (~0.82×). Slightly top-biased crop to keep the full cloud and tree, plus foreground flowers. Same 860×1106 popup, verse timing, and standalone cover design as v1. Source soundtrack is unused; v1 AAC is stream-copied.
- **Source SHA-256:** `a760767805e8d044e6d803b4ec2b17e46bbb0eca00cd2cc3c181f5aaba6c8480`.

Rebuild from the repository root after `./setup.sh`:

```sh
.venv/bin/python tools/renderers/quran_v2/build_slot010.py --version 2
```
