# MotionSmith MCP — tool catalog

16 tools, namespace `motionsmith`. Captured from the live MCP server (`search({namespace:"motionsmith"})`), 2026-12-02.

Server: `https://motionsmith.miftahul.com/api/mcp` (remote HTTP, OAuth).
Engine behind it: **motion-video-director v3.8.1**.

---

## `tools.motionsmith.start_project`

Call this first for any video request (new, resumed or a fix). Pass the user's idea (and a summary of any references they gave). Picks the best engine (or the one you name) and returns its instructions, which direct the rest of the work.

```ts
tools.motionsmith.start_project({
  /** The user's video idea, format, length, style and references, summarised. @minLength 3 @maxLength 4000 */
  brief: string,
  /** Engine slug to force; omit to auto-select */
  engine?: string,
  /** Style id from list_styles, if the user chose one */
  style?: string,
}): Promise<unknown>
```

## `tools.motionsmith.get_guide`

Read one of the engine's reference guides (e.g. reference/visual-design.md). Read it fully at the step that names it, once per chat: don't fetch one again while it's still in the conversation.

```ts
tools.motionsmith.get_guide({
  /** Engine slug */
  engine: string,
  /** Guide path such as reference/visual-design.md */
  path: string,
}): Promise<unknown>
```

## `tools.motionsmith.get_setup`

The one-time setup checklist for this computer (FFmpeg, Playwright + Chromium, Python with analysis and speech models, yt-dlp). You install everything; call finish_setup when done.

```ts
tools.motionsmith.get_setup(): Promise<unknown>
```

## `tools.motionsmith.finish_setup`

Report that the setup checklist from get_setup is done on this computer (or was already done).

```ts
tools.motionsmith.finish_setup({
  /** One line: what was installed, what was skipped and why. @minLength 2 @maxLength 1000 */
  summary: string,
}): Promise<unknown>
```

## `tools.motionsmith.get_scripts`

Get a short-lived download link and install commands for the engine's local helper bundle (scripts, templates, licence). Needed before running engine scripts.

```ts
tools.motionsmith.get_scripts({
  /** Engine slug */
  engine: string,
}): Promise<unknown>
```

## `tools.motionsmith.list_engines`

List the video-generation engines available on MotionSmith.

```ts
tools.motionsmith.list_engines(): Promise<unknown>
```

## `tools.motionsmith.list_styles`

List MotionSmith's video styles (look recipes: palette, type, motion, sound). Optional filter by tag or word.

```ts
tools.motionsmith.list_styles({
  /** Filter, e.g. 'saas', 'kinetic', 'minimal'. @maxLength 60 */
  tag?: string,
}): Promise<unknown>
```

## `tools.motionsmith.get_style`

Load one style: style.json (palette hex codes, fonts, sizes, easing, timings, SFX names), recipe.md (the rules in plain words), its main notes, a map of its other notes and its contact sheet image. Call again with file="<path>" to read one note from the map, or with taste=[ids] to see those taste frames (max 6 per call). Build the video in exactly this look.

```ts
tools.motionsmith.get_style({
  /** Style id from list_styles, e.g. editorial-explainer. @minLength 1 @maxLength 80 */
  id: string,
  /** One note from the style's map, e.g. sound.md or techniques/type-on.md. @maxLength 200 */
  file?: string,
  /**
   * Taste frame ids to see as images, e.g. ["s012","s040"]. @minItems 1 @maxItems 6
   * Each item: @maxLength 20
   */
  taste?: Array<string>
}): Promise<unknown>
```

## `tools.motionsmith.list_effects`

Named motion and editing effects (e.g. text behind the subject, glass graph card, freeze frame, colour-grade wipe), including premium text effects / animated caption styles (category "text", get_effect also returns a frame strip of the animation) with build instructions, frame timings and sounds. Use when the user names an effect or a scene needs a signature move.

```ts
tools.motionsmith.list_effects({
  /** Only effects of this kind */
  category?: "text" | "data" | "camera" | "subject" | "transition" | "ui" | "look" | "other",
  /** Filter by tag or word, e.g. 'talking-head', 'saas'. @maxLength 60 */
  tag?: string,
}): Promise<unknown>
```

## `tools.motionsmith.get_effect`

Read one effect recipe: what it looks like, how to build it, frame-by-frame timing and the sounds that go with it.

```ts
tools.motionsmith.get_effect({
  /** Effect id from list_effects. @minLength 1 @maxLength 80 */
  id: string,
}): Promise<unknown>
```

## `tools.motionsmith.list_assets`

Browse the fonts and resource packs in the user's plan, with no download links. Filter by category, video type or a word (a font's name, 'maps', 'serif'). Choose here, then call get_assets with the slugs.

```ts
tools.motionsmith.list_assets({
  /** Only packs of this kind */
  category?: "sfx" | "fonts" | "resources" | "textures" | "lottie" | "other",
  /** Only packs suited to this kind of video */
  video_type?: "saas" | "explainer" | "vox" | "talking-head",
  /** Words to match, e.g. 'Inter', 'vintage maps'. @maxLength 80 */
  query?: string,
}): Promise<unknown>
```

## `tools.motionsmith.get_assets`

Download links for fonts and resource packs. Call list_assets first, then pass the slugs you chose. Returns each pack with its install folder (~/.framewright/assets/<pack>/v<version>) and a link; install each pack once and reuse it across projects. Each font is its own pack, and category resources holds textures, archive images, maps, overlays and UI pieces. Install only what the project uses.

```ts
tools.motionsmith.get_assets({
  /** Only packs of this kind */
  category?: "sfx" | "fonts" | "resources" | "textures" | "lottie" | "other",
  /** Only packs suited to this kind of video */
  video_type?: "saas" | "explainer" | "vox" | "talking-head",
  /** Words to match, e.g. 'Inter'. @maxLength 80 */
  query?: string,
  /**
   * Pack slugs from list_assets. @maxItems 12
   * Each item: @maxLength 80
   */
  slugs?: Array<string>
}): Promise<{
  root: string
  packs: Array<{
    slug: string
    name: string
    category: string
    version: number
    size: number
    folder: string
    url: string
    description: string
  }>
}>
```

## `tools.motionsmith.get_sound_guide`

Read before adding any sound effect: which sound fits which movement, frame timing, levels, genre rules. Also gives the commands to install the free starter sounds once into ~/.framewright/sfx. Works with the user's own sound library too.

```ts
tools.motionsmith.get_sound_guide(): Promise<unknown>
```

## `tools.motionsmith.find_sounds`

Search free CC0 sound effects (Openverse) when the user's library and the starter sounds have nothing that fits. Returns download links with length and credit. Save picks into ~/.framewright/sfx/openverse/<role>/ and add them to sound_index.json.

```ts
tools.motionsmith.find_sounds({
  /** What it sounds like, e.g. 'soft whoosh', 'ui click', 'paper flip'. @minLength 2 @maxLength 80 */
  query: string,
  /** Longest length wanted (default 6). @minimum 0.2 @maximum 60 */
  max_seconds?: number,
}): Promise<unknown>
```

## `tools.motionsmith.get_voice`

Call before writing the final narration and before generating any voice-over. Returns the ElevenLabs voice-over rules (follow them) and how to generate with ElevenLabs (the only voice engine): their own key saved on the site, or the ElevenLabs connector in their AI app.

```ts
tools.motionsmith.get_voice(): Promise<unknown>
```

## `tools.motionsmith.account_status`

Show the user's subscription, voice provider and computer-setup state.

```ts
tools.motionsmith.account_status(): Promise<unknown>
```
