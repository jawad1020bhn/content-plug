MANDATORY before writing or generating any line: apply these ElevenLabs voice-over rules (from motion-video-director's reference/voiceover.md; if you already read that guide in this chat, this is the same text). Match the delivery cues to the model you generate with, so the voice fits the visuals.

# Narration scripting and timing

**MotionSmith default:** you generate the voice yourself through `get_voice` with ElevenLabs (the only voice engine), using the key the user saved in their MotionSmith dashboard (default model `eleven_multilingual_v2`, which has no audio tags: use punctuation for pauses, never bracketed tags). Generate one file per line into `assets/vo/`, check each one, re-generate only bad lines. The paste-ready block in §10a is for when the user wants to generate or record the voice themselves.

Recorded speech or any user-chosen TTS provider is acceptable. The following ElevenLabs-specific examples apply only when that provider is chosen; verify its current supported models/options rather than assume a named model exists. Final timing uses the supplied audio, not estimated word budgets.

> Detailed production guidance: load only for the current task. The SKILL.md entrypoint and current customer/project instructions take precedence. Section numbers below refer to this production manual; use the entrypoint guide table to locate a different topic. Do not assume any installed tool, private library, universal approval or specific narration provider.

## Mandatory output check
Before delivering an ElevenLabs script, apply the "Voice-over writing rules" in `SKILL.md`. The final script must actually contain purposeful supported delivery cues, not merely describe them in notes. Use sparse emotion tags for a verified tag-capable model plus pause punctuation; for an incompatible model or an explicit plain-text request, omit tags and state why outside the script. Keep settings and production directions out of the paste block. When support cannot be verified, disclose provisional model/control assumptions rather than claim verification.

## 10. ElevenLabs voiceover

- Model: choose a currently available model appropriate to the voice and task. Eleven v3 is an example to verify for expressive tagged VO; Multilingual v2 is an example to verify for long reads/PVCs. Do not assume any newer model exists. Verify capabilities and available controls in current official documentation or the active interface.
- **Pauses:** for a model without SSML support, use punctuation: `…` hesitation, `—` short pause, line breaks and short sentences. Use `<break>` only when the selected model explicitly supports it, within its documented limits. Actual pause length depends on the generated take.
- **Audio tags** in square brackets before/after a line: `[excited]` `[whispers]` `[sighs]` `[laughs]` `[curious]` `[sarcastic]` `[thoughtful]` `[surprised]` `[warmly]` `[dramatically]` `[impressed]` `[frustrated sigh]`; be explicit (`[low, gravelly voice]`) so tags aren't read as sound effects. Avoid SFX tags (`[applause]`) in VO.
- Tags must fit the voice's character; test 2–3 takes. CAPS = emphasis (sparingly). Write naturally, like a script.
- **Pronunciation:** use spoken spellings or supported pronunciation dictionaries for brand names/acronyms. Use phonemes only if the selected model supports the documented syntax; do not assume raw IPA in slashes is a universal control. Spell numbers/units as spoken when unsure.
- Generate per scene/paragraph (easier retakes, layering), keep same voice + settings; adjust `speed` instead of rewriting; remove any spoken stage directions in post.
- Example: `[warmly] Most teams lose hours every week… [curious] but what if that just — stopped? [excited] Meet Flow.`

### 10a. Writing the paste-ready ElevenLabs script (deliverable before any build)

**Length → word budget** (natural VO ≈ 2.3–2.6 words/s; leave ≈ 1.5 s at the end for logo/CTA hold):
| Video | Words (VO) | Lines |
|---|---|---|
| 15 s | 30–38 | 4–6 |
| 30 s | 65–75 | 8–12 |
| 45 s | 100–110 | 12–16 |
| 60 s | 135–150 | 16–22 |
| 90 s | 200–220 | 24–32 |
Count the words in the paste block (tags excluded) and state the estimate: `≈ 142 words ≈ 58 s at 2.45 w/s`.

**Writing rules**
- One idea per line; short sentences (≤ 14 words). Line breaks = natural breath pauses; `…` = hesitation; `—` = short beat. Empty line = longer pause between sections.
- Hook in the first line (≤ 3 s, ≤ 8 words). CTA = last line, word-for-word what appears on screen.
- Write numbers, units, symbols, acronyms and URLs **as spoken**: "twenty-four seven", "three x faster", "A-I", "dot com". No emojis, hashtags, markdown, bullets or stage directions in the paste block.
- Tags: max 1 per 1–2 lines, only where the emotion changes; match the voice's character. CAPS on 1 word per section max.
- Brand names/odd words: give a spoken alias spelling ("Notion" → "NOH-shun"), or recommend a pronunciation dictionary if supported by the selected model.
- Model-specific: use punctuation + supported tags for a verified tag-capable model. For models without audio tags, omit bracketed tags because they may be spoken aloud; use SSML only if that exact model supports it. Do not infer support from a model family name alone.
- Keep on-screen keywords (for kinetic type) in a separate list, not in the paste block.

**Deliver this format, adapting controls to the selected model. Values below are placeholders, not universal settings. For an explicit script-only request, return just the clean paste-ready block:**
````
## VO script – <project> (v1)
Target: <requested duration> · <actual spoken word count> words · ≈ <estimated duration> s
Model: <verified model, or clearly labelled provisional assumption>      Voice: <library voice name or description, e.g. "deep, calm male narrator, documentary, American">
Settings: <only controls supported by this model; recommend available values and label unverified values provisional; omit unavailable controls>
Export: <available MP3 format/quality; verify account and interface availability> · one file for the whole script (or one per section if marked)

--- PASTE INTO ELEVENLABS (copy everything between the lines) ---
[thoughtful] Nobody drew this.
Not one line… not one frame.

[curious] So where did it come from?
…
[warmly] Start yours today — link below.
--- END ---

On-screen keywords: NOBODY · DREW · THIS · …
Pronunciation notes: …
Alt hook (variant B): …
````
Replace the abbreviated sample with the complete requested narration; never leave a standalone `…` placeholder or claim the sample meets a full-length word budget. Count the actual delivered words, excluding tags. For tag-capable models, include at least one appropriate delivery tag in a nonempty script unless the user requests plain text; do not add tags mechanically to every line.

Also give a **variant B** of the hook (and CTA if useful) so the user can A/B pick.

**Only if the user generates it themselves, tell them how:** open elevenlabs.io → Text to Speech → choose the model and voice → set the settings → paste the block → Generate 2–3 takes → download the best as MP3 → send it to you / put it in `assets/vo/vo_v1.mp3`. If one line sounds wrong, regenerate only that line (paste it alone with the same settings) and send it as `vo_line07_fix.mp3` — you'll splice it on a pause. Don't edit the text after approval without telling you (timing and captions come from it).

---

Voice-overs are made with ElevenLabs only; never use another TTS engine or a placeholder voice. If the user has the ElevenLabs connector in their AI app, use its text-to-speech tools, one file per narration line in assets/vo/. If not, ask them to connect ElevenLabs in their AI app (Settings → Connectors) and wait. Don't ask for an API key in chat.