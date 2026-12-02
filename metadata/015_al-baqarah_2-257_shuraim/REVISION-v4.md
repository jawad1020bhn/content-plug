# Slot 015 v4 · Into the Light · MotionSmith Framewright

V4 uses the actual MotionSmith v3.8.0 local render helper from the supplied archive. Only original scene files and the final media are tracked for this revision; the licensed helper is staged privately under `jobs/`. The renderer checked for GPU access, used its CPU fallback, and rendered the complete 765-frame master at full resolution. No hosted MCP request or credentials were needed for the local render.

- **Hook:** the moving landscape and editorial headline are present on frame one. A shallow matte opens around the real train window while the bilingual text starts during the established lead-in.
- **Payoff:** the frame widens and a single warm reflection crosses the picture at “the light” (5.88 s). The aperture and color settle back toward the start on “darknesses” (17.31 s). The camera doesn't cut away from the source or zoom in digitally beyond the viewport scaling.
- **Continuity:** a trace follows the reciter’s own word timings and audio envelope; the segmented rail tracks actual phrase durations. The final picture returns to the opening after the ayah ends.
- **Accessibility and precision:** the original QPC Hafs and Saheeh phrase text is shaped in a separate typography layer, with clearance measured on rendered frames. The approved AAC payload and playback timestamps stay identical to v3. No music or clip audio.
- **Editable layer test:** Framewright independently rendered a 15-frame caption-only ProRes 4444 file with alpha. A complete layer export can be generated locally with the `layers` mode, independently of the social MP4.

Rebuild and QA instructions: [`tools/slot015-framewright/README.md`](../../tools/slot015-framewright/README.md). This is a retention-oriented edit, not a measured retention claim. Nothing has been posted.
