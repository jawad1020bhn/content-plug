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
