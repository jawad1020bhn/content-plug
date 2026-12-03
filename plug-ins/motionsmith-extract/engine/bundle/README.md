# Motion Video Director 3.8.0 (MotionSmith edition)

Local helper bundle for the MotionSmith engine `motion-video-director`: scripts, templates and licence. The instructions
(`SKILL.md` and `reference/`) are served live by the MotionSmith MCP server; your AI fetches them with `start_project`
and `get_guide`.

3.8.0: director rules (`reference/director-rules.md`: three easing curves, hold-travel-hold camera with parallax, shot-to-shot transformations, real material only, the Never list); taste pick from a style's `taste/` library; the visual storyboard is the only storyboard the user approves; `templates/design.html` removed (TASTE.md is the single design file).
3.7.1: storyboard frames gate: real full-size key frames of every scene are shown and approved before any preview video or final render.
3.7.0: new guide `reference/scene-flow-captions-qa.md` (smooth scene changes, captions workflow, QA gate before final).

3.6.5: sound effects follow the MotionSmith SFX skill (`framewright/sfx.md`): frame-exact cues mixed by
`framewright/fw-sfx.mjs`, then checked with earshot.

3.6.4: fonts and resources are chosen with `list_assets`, then installed with `get_assets`; the AI follows the user's plan limits.

3.6.3: renders use the GPU whenever one works (Chromium and FFmpeg), every render streams a live log to `renders/logs/`,
the AI reads the whole skill before anything else, and it creates the full project layout and reports what it did.

3.6.2: ElevenLabs is the only voice engine (Voicebox removed); sound effects follow the website's sound guide and MotionSmith's SFX packs are searched first.

3.6.1: removed the MotionSmith timeline editor and scene sliders (no longer part of MotionSmith).

Changes in 3.6.0 (from 3.5.2):
- The AI asks for the project folder first and keeps every file there.
- Computer setup, voice-over, sound effects, fonts, Lottie, styles and effects come from MotionSmith's tools
  (`get_setup`, `get_voice`, `get_sound_guide`, `find_sounds`, `get_assets`, `get_style`, `get_effect`).
- The AI generates the voice itself with ElevenLabs (the key saved in the MotionSmith dashboard). Sound effects follow the website's sound guide and come from MotionSmith's SFX packs first.
- `templates/render/render.js` adds `--layers <ids>` (render only some scenes, for the editable export) and `--alpha` (transparent ProRes 4444 `.mov`, e.g. a captions overlay).
- Shared files live in `~/.framewright/` (models in `~/.framewright/models`).
- Subscriber licence (see `LICENSE.md`).
