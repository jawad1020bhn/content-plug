# Slot 015 v12 · The Shutters

A clean-slate visual edit. The physical train window motivates a bank of animated optical blades, rather than a UI panel or card. Each blade is a projected 3D plane with independently delayed rotation, perspective depth, edge light, and a travelling caustic. The blue bank peels away at the opening; the amber bank opens across “the light”; the cool bank rolls back across “darknesses.” The original landscape continues moving between these three events. There is no title card, page layout, progress rail, or invented verse text.

**Production pipeline:** MotionSmith Framewright rendered three transparent full-resolution graphic passes. FFmpeg composited them over the requested Pinterest source. HyperFrames rendered the final picture and type, using MotionMaxxing’s actual `Motion.film` timeline and measured `softLand` easing for the English line reveals. Both GitHub skills are pinned in `tools/slot015-v12/install-skills.sh` and were installed locally. No hosted service or usage beacon was called.

**Captions and sound:** Exact Saheeh International wording, set larger as the primary caption and revealed by line rather than by letter. Arabic remains a smaller, connected right-to-left line shaped using the King Fahd Complex Ḥafṣ Uthmanic font and the verified QPC Hafs text. The approved Ash-Shuraim audio is muxed unchanged from v11. No effects audio, music, clip audio, or social posting.

Build: `tools/slot015-v12/render.sh final`. QA: `.venv/bin/python tools/slot015-v12/qa.py`.
