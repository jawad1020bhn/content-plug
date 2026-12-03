# Project tools

Run commands from the repository root unless a recipe says otherwise. Start with `./setup.sh` for media dependencies and the [plug-in guide](../plug-ins/README.md) for the motion tools.

- `python3 tools/check_repo.py` verifies the retained exports, catalog rows, SHA-256, source notes, and all posting attachments. It needs no network or media tools.
- `python3 tools/new_video.py --help` scaffolds a new cut.
- [`imports/`](imports/) contains source acquisition and one-off scouting scripts. New research artifacts go to ignored `jobs/imports/`; promote only verified sources and durable provenance to `assets/quran/<slug>/`. Older importers that prepare delivery assets are identified by `fetch_quran_*_assets.py`; review the destination before rerunning one for an existing cut.
- [`renderers/`](renderers/) contains rebuild recipes and shared templates. Some recipes write to `outputs/` or `metadata/`; use a test checkout when comparing with the retained delivery.

## Find a retained cut's recipe

| Cut | Recipe |
|---|---|
| 000 | Historical build notes in the [source pack](../assets/quran/000_surah-maryam_19-30-33_afasy/SOURCE.md) and the [general recipe](../docs/RECIPE.md); no dedicated renderer |
| 001 | [General recipe](../docs/RECIPE.md) and [background preparation](renderers/quran_v2/prepare_slot001_background.sh) |
| 002 | [Verse-card templates](renderers/quran_v2/README.md) |
| 003 v2 | [`build_slot003_v2.py`](renderers/quran_v2/build_slot003_v2.py) |
| 004, 005 v3, 006, 007, 008 | [Source notes](../assets/quran/) and the [general recipe](../docs/RECIPE.md); no standalone renderer for these exact exports |
| 009 v4, 010 v2 | [`build_slot009_v2.py`](renderers/quran_v2/build_slot009_v2.py) with `--version 4` and the selected pin, or [`build_slot010.py`](renderers/quran_v2/build_slot010.py) with `--version 2` |
| 011 Ad-Duha, 011 Ash-Shuraim v3 | [`build_slot011.py`](renderers/quran_v2/build_slot011.py), [`build_slot011_v3.py`](renderers/quran_v2/build_slot011_v3.py) |
| 011 Ali Jaber v6, 012 | [Remotion recipes](renderers/remotion/README.md) |
| 013, 014 | [`build_slot013.py`](renderers/quran_v2/build_slot013.py), [`build_slot014.py`](renderers/quran_v2/build_slot014.py) |
| 015 v2 | [`build_slot015_v2.py`](renderers/quran_v2/build_slot015_v2.py) |

Slot 015's later experiments remain as reference code in [Framewright](renderers/slot015-framewright/README.md) and [The Shutters](renderers/slot015-v12/README.md). They are not retained exports.
