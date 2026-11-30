# Slot 011 v5 — Remotion composition

A 1080×1920 composition for Al-Baqarah 2:22 with Sheikh Ali Abdullah Jaber. It uses the same
Pinterest footage and finalized v4 audio, but the visuals are rebuilt in Remotion. The React timeline
reads the verified v4 phrase map. Only display line breaks change; the Arabic and English text do not.

From the repo root, run `./setup.sh`, then:

```sh
cd tools/remotion-slot011
npm ci
npm run prepare-media
npm run studio                           # opens the Slot011V5 composition in Remotion Studio
npm run check                            # TypeScript validation
npm run render -- --still                # renders six review frames to the ignored jobs directory
npm run render                           # renders the MP4 and cover to the repo's standard locations
```

Use `REMOTION_OFFLINE_CHROMIUM=1 npm run render` on Linux x64 if Remotion's browser download host is
blocked (as in Arena). This uses the pinned npm Chromium and its bundled compatibility libraries. On
unrestricted systems the default Remotion browser is preferred.

`prepare-media` conforms the original clip to the timeline, extracts frame zero for the match dissolve,
and stages the local fonts and v4 audio. Studio plays the conformed video; the exporter uses its numbered
frames so that headless rendering does not depend on random-access H.264 decoding. Remotion renders
the visual track; FFmpeg copies the existing
AAC packets to the final MP4 without re-encoding. The `public/` folder is generated and ignored.
The official `remotion-best-practices` skill is installed at `.agents/skills/` in the repository root.

## V6: Living Atlas

V6 uses no footage. `src/terrain.ts` creates the elevation field, shaded triangular facets, cliff
strata, contour lines and watershed. `src/Atlas.tsx` moves a shared camera through four visual states:
land and sky, precipitation, growth, and the final engraved view. It is driven solely by frame and
recitation landmarks, with no external imagery or generated audio. The design draws on the installed
Tazm `red-relief`, `blue-grid`, `glow-world`, and `claude-reel-maker` skills and `motion-20` reference.

```sh
npm run prepare-atlas                           # v4 audio and local fonts; no footage required
npm run studio                                 # select Slot011V6
npm run render-atlas -- --still                 # six QA stills
npm run render-atlas                            # full MP4 and cover
```

Use `REMOTION_OFFLINE_CHROMIUM=1` for the Arena render as above. The v5 assets remain optional and can
be staged separately with `prepare-media` when opening Slot011V5.

## Slot 013: Ayat al-Kursi — Celestial Atlas

`Slot013Kursi` is a 1080×1920, 30 fps composition for Al-Baqarah 2:255 with Sheikh Ali Abdullah
Jaber. It uses no footage: `src/KursiArt.tsx` draws a procedural celestial atlas / astrolabe
(graduated rings, counter-rotating rete, parallax star fields, an expanding knowledge network,
an earth horizon and a closing seal ring) and `src/Kursi.tsx` lays out the header, the nine
waqf caption beats, the progress rail and the credits-safe footer. A shared virtual camera moves
through four movements and the living core reads the 30 fps recitation envelope.

```sh
npm run prepare-kursi        # trims silence, masters audio, exports envelope + cues + edit.json
npm run studio               # select Slot013Kursi
npm run check
REMOTION_OFFLINE_CHROMIUM=1 npm run render-kursi -- --still   # review stills
REMOTION_OFFLINE_CHROMIUM=1 npm run render-kursi              # full MP4 + cover
```

The picture mux copies the mastered AAC packets without re-encoding. QA:
`.venv/bin/python tools/remotion-slot011/qa-kursi.py` from the repo root.
