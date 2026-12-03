# Sound Design Guide for Motion Graphics

Read this before you place a single sound. It tells you **which sound goes with which movement, exactly when it
lands, how loud it sits, and when to use nothing at all**. It works with the CC0 starter set (installed into `~/.framewright/sfx/starter/<role>/`, see `sounds.json`)
and with any library the user already owns: you sort their sounds into the roles below and the rules stay the same.

No music. Sound design here is sound effects only, plus an optional quiet bed (room tone or a soft drone).

---

## 1. The one idea behind good motion sound

Sound is not decoration. **A sound marks a moment the eye should notice.** A top designer gives maybe one sound to
every two or three movements, and makes the important ones (the reveal, the number, the logo) clearly bigger than
the rest. AI sound design fails in two ways: a sound on every single movement (busy, cheap, tiring) or one generic
whoosh repeated everywhere. Avoid both.

Ask for each movement: *would the viewer miss something if this were silent?* If not, leave it silent.

---

## 2. Roles: sort every sound into one

Every library, whatever its folder names, can be mapped onto these roles. When a user has their own library,
build an index first (section 8) that gives each file one role.

| Role | What it sounds like | Typical folder names in other libraries |
|---|---|---|
| `ui-click` | short dry tap, under 0.3 s | Button, Click, Cursor, Select, UI Kit, Mouse |
| `pop` | round bubbly appear sound | Pop, Bubble, Appear, Cartoon, Texter (word pops) |
| `notification` | short tonal ding or two-note chime | Notification, Chime, Alert, Approve, Correct, Melody |
| `error` | short low or dissonant buzz | Error, Negative, Wrong, Deny |
| `typing` | real keyboard strokes | Typing, Keyboard, Texting |
| `tick` | one dry tick, or a run of them | Countdown, List, Count-up, Clock |
| `whoosh` | air moving past, 0.3 to 1 s | Whoosh, Swoosh, Swish, Transition, Wipe |
| `slide` | soft friction of a panel moving | Slide, Swipe, Panel, Drawer |
| `transform` | morphing, stretching, mechanical shift | Transform, Morph, Shape, Mechanical |
| `tonal-sweep` | pitched, airy, harmonic swell (brand feel) | Granular, Granular combo, tonal transitions, Musical transition |
| `sparkle` | bright glittering shimmer | Sparkle, Shimmer, Magic, Twinkle |
| `glitch` | digital crackle, data stutter | Glitch, Flicker, Digital, Data, Corruption |
| `power` | spool up or power down | Power, Charge, Engine, Boot |
| `riser` | builds tension over 1 to 4 s | Riser, Build-up, Swell, Tension |
| `impact` | a hit with weight | Impact, Hit, Slam, Punch, Logo |
| `sub-boom` | very low thump you feel more than hear | Sub, Boom, Bass drop, Low hit |
| `shutter` | camera shutter click | Shutter, Camera, Snapshot |
| `paper` | paper flips, rustles, tears | Paper, Foley, Page |
| `foley` | real objects: wood knock, glass, cloth | Foley, Object, Handling |
| `bed` | room tone, soft drone, ambience | Ambience, BG, Atmosphere, Room tone |

---

## 3. Movement → sound map

Use this as the default. The style you're working in can override it (section 6).

| What happens on screen | Role | Notes |
|---|---|---|
| Cursor clicks a button, toggle flips | `ui-click` | Every real click in a UI demo, but not every hover |
| Icon, badge, sticker or card pops in with a spring | `pop` | Pitch up slightly for each item in a fast sequence |
| Word-by-word or line-by-line text reveal | `pop` (soft) or `tick` | One sound per word only if words land slower than 4 per second; otherwise one sound per line |
| Text types itself / code writes itself | `typing` | Real keystrokes, matched to how fast characters appear |
| List items or bullet points appear one by one | `tick` or soft `pop` | Same sound each time, rising pitch is fine |
| Number counts up (odometer, stat) | `tick` run, then `notification` or `impact` on the final number | Tick density follows the count speed and slows with it |
| Graph line draws itself | `tonal-sweep` or a soft rising `whoosh` | Small `pop` when the dot lands on the end |
| Panel or card slides in | `slide` or short `whoosh` | Sound length about the length of the move |
| Scene transition, wipe, fast pan, zoom-through | `whoosh` | The biggest moves get the biggest whooshes |
| Shape morphs, card unfolds, 2.5D flip | `transform` | |
| Success state, tick mark, "done", approval | `notification` | Bright and short |
| Error, warning, wrong answer | `error` | |
| Logo reveal, title slam, key word lands hard | `impact` + `sub-boom` layered | The one place the mix gets loud |
| Build-up before a reveal | `riser` into `impact` | The riser ends exactly where the impact starts |
| Magical/premium reveal, product shine | `sparkle` or `tonal-sweep` | |
| Digital/AI/tech glitch, data scramble, hacker text | `glitch` | Short. Long glitches tire the ear |
| Freeze frame, snapshot, screenshot | `shutter` | Often with a white flash |
| Paper cut-out, collage, Vox-style map or document | `paper` | Real paper beats any synthetic sound for this look |
| Device turns on, loading starts | `power` | |
| Whole video | optional `bed` | Very quiet, it only stops the gaps sounding dead |

---

## 4. Timing: frame accurate

At 30 fps one frame is 33 ms. Viewers notice a sound that is 2 frames late.

- **Hits, pops, clicks and ticks** land on the frame where the movement *arrives*: the frame the card reaches full size,
  the cursor touches the button, the word appears. Not the frame the movement starts.
- **Whooshes peak at the cut or the fastest point** of the move. Most whooshes build up first, so start the file
  2 to 6 frames *before* the cut. Measure where the file's peak is and align that peak, not the file start.
- **Risers end on the impact.** Place the riser so its loudest end touches the impact's first frame. Cut it there,
  don't let its tail hang over the hit.
- **Typing** follows the characters. If 30 characters appear in a second, use a fast typing run, not 30 separate
  key sounds. Stop the typing on the frame the last character appears.
- **Count-ups**: ticks get further apart as the number eases out. The last tick is the final number.
- **Sequences** (5 icons popping in a row): give each its own pop on its own frame. Never paste one long "multiple
  pops" file and hope it lines up.
- **On a talking voice**, sounds go *between* words or under unstressed syllables, never on top of a stressed word.

Check timing by rendering stills of the frames where sounds land and looking at what is on screen there.

---

## 5. Levels: how loud

Aim the finished video at about **-14 LUFS integrated** with true peak below **-1 dBTP** (Instagram, TikTok and
YouTube all turn louder videos down anyway).

With a voice-over, the voice is king:
- Voice: about -16 to -14 LUFS short-term.
- Small UI sounds (clicks, ticks, pops, typing): **18 to 24 dB below the voice**. Felt, not heard.
- Whooshes and transitions: **10 to 14 dB below the voice**.
- Impacts on a logo or key reveal: up to **6 dB below the voice**, and only where the voice pauses.
- Bed: **28 to 35 dB below the voice**, or none.

Without a voice-over, the effects carry the video: make the impacts and big whooshes the loudest moments, keep UI
sounds about 10 dB under them, and make sure the loudest moment is the most important moment.

Other rules:
- Cut low end (high-pass around 100 to 150 Hz) on clicks, pops and ticks so they don't muddy the mix. Only
  `sub-boom` and `impact` keep their lows.
- Fade every sound's tail out (5 to 20 ms) so nothing ends with a click.
- When two sounds overlap, turn the less important one down 3 to 6 dB rather than letting them fight.
- Vary repeated sounds: pick a different file, or shift pitch by ±1 to 2 semitones and level by ±2 dB.

---

## 6. Density and silence by genre

| Genre | How busy | Signature sounds | Avoid |
|---|---|---|---|
| **SaaS / product launch** | Medium. Clean and precise | `ui-click`, soft `pop`, `slide`, short `whoosh`, `notification`, one `impact` + `sub-boom` on the logo | Cartoon sounds, long risers, glitches unless the product is about AI/data |
| **Vox-style explainer** | Low to medium. Documentary feel | `paper`, `shutter`, `foley`, soft `whoosh` on map moves, `tick` on data, a quiet `bed` | UI clicks, sparkles, big impacts |
| **Flat 2D explainer** | Medium to high, playful | `pop`, `slide`, `whoosh`, `sparkle`, light `transform` | Heavy sub-booms, harsh glitches |
| **3D / 2.5D product** | Low, premium | `tonal-sweep`, `transform`, `sparkle`, deep `whoosh`, `sub-boom` on the hero shot | Lots of small UI sounds, cartoon pops |
| **Ad / promo / hook** | High in the first 2 seconds, then medium | `riser` → `impact` in the hook, fast `whoosh` cuts, `pop` on text | A quiet first second: the hook must sound like something |
| **Talking head with graphics** | Low. The voice carries it | soft `pop` on cards, `whoosh` on zooms, `shutter` on freeze frames | Anything during a stressed word |
| **AI / tech / data** | Medium | `glitch` (short), `typing`, `tick`, `power`, `ui-click` | Paper, organic foley |

**Silence is a tool.** Drop everything for 0.3 to 1 second right before the biggest reveal, then hit it. The
contrast makes the reveal feel twice as big. A video with no silent moments sounds amateur.

---

## 7. Building the track

1. **List the moments.** Go through the composition frame by frame (or its cue list / timeline) and write every
   movement with its frame number.
2. **Choose which get a sound.** Mark the 3 to 5 key moments (hook, main reveal, logo, final call to action) first.
   Then give a sound to every other movement only if it passes the "would they miss it" test.
3. **Pick the role**, then the file (section 3 and the index).
4. **Place by frame**, aligning hits to arrival frames and whoosh peaks to cuts (section 4).
5. **Mix** to the levels in section 5. Duck the effects wherever the voice is speaking.
6. **Render a separate SFX track** (WAV) as well as the final MP4, so the user can change the balance later.
7. **Check**: listen-free checks you can do yourself:
   - measure loudness with `ffmpeg -i out.mp4 -af ebur128 -f null -` (look for about -14 LUFS, peak below -1);
   - export stills at every sound's frame and confirm the right thing is on screen;
   - count sounds per 10 seconds (SaaS: about 8 to 15; Vox: 4 to 8; ad hook: up to 20 in the first 2 seconds);
   - then tell the user exactly which moments to listen to, because you can't hear the result.

---

## 8. Using the user's own sound library

Most users have a library (a paid pack, their own recordings, downloads). Use it before the starter set:

1. Ask where it is, or look for folders of WAV / MP3 / AIFF files.
2. Build an index once, saved next to the project (not inside the user's library):
   `sound_index.json` = a list of `{ file, role, duration_s, tags }`.
   - Use the folder and file names to choose the role (section 2's right column).
   - Read the duration with `ffprobe`.
   - If a name is unclear, measure it: very short with a sharp start is a click/tick/pop; long and rising is a riser;
     strong energy below 100 Hz is an impact or sub-boom.
3. Pick from that index with the rules above. Never copy the user's library files into anything you publish or
   share; only use them inside their own video.

---

## 9. When you need more sounds

In this order:
1. **The user's own library** (section 8).
2. **The starter set**: 69 CC0 sounds listed in `sounds.json` (role, duration, tags, credit, download `url`).
   Install them once into `~/.framewright/sfx/starter/<role>/` (the get_sound_guide tool gives the commands) and reuse.
3. **More sounds from Openverse**: call the `find_sounds` tool (e.g. "short soft whoosh"); it returns CC0 sounds
   with download links. Save them into `~/.framewright/sfx/openverse/<role>/` so later videos can reuse them, and
   add each to `~/.framewright/sfx/sound_index.json` with its credit.
4. **Generate a sound** with the user's own ElevenLabs key (sound effects API) when nothing fits. Describe the
   sound precisely ("short soft UI pop, rounded, 0.3 seconds, no reverb").
5. **Make it in code** with earshot (MIT licence, github.com/Leonxlnx/earshot): it ships about 250 sounds stored as
   code (`earshot sfx list`, `earshot sfx render ID -o x.wav`) and can describe and critique a finished sound track
   (`earshot critique film.mp4`). Useful because you can't listen.
6. For screen recordings and complex motion films, the open "real-sfx" approach (github.com/Clipwing/skills,
   skill `real-sfx`) is a good model: find the moments from the video, place real recordings frame-accurately, and
   output a separate SFX track plus a cue report.

Never use sounds ripped from other people's videos, and never present a pick as "listened to".

---

## 10. Final checklist

- [ ] The 3 to 5 key moments have the strongest sounds, and the logo/reveal is the loudest moment.
- [ ] Hits land on arrival frames, whoosh peaks on cuts, risers end on impacts.
- [ ] No sound on top of a stressed spoken word.
- [ ] At least one deliberate silence before the biggest reveal.
- [ ] No identical sound repeated more than 3 times in a row without variation.
- [ ] About -14 LUFS, true peak below -1 dBTP.
- [ ] SFX track delivered separately; credits listed for any CC0/CC-BY sounds used.


---

## Install ALL the starter sounds (required, once per computer)
Do this before placing any sound. Skip it only if ~/.framewright/sfx/starter already exists. Download every file below (all of them, not only the ones this video needs) to ~/.framewright/sfx/<file>, then write ~/.framewright/sfx/sound_index.json (a list of { file, role, duration_s, tags, credit }) from this table; add the user's own library and find_sounds downloads to the same index later.
macOS / Linux: mkdir -p "$(dirname "$HOME/.framewright/sfx/<file>")" && curl -fsSL "<url>" -o "$HOME/.framewright/sfx/<file>"
Windows: New-Item -ItemType Directory -Force (Split-Path "$HOME\.framewright\sfx\<file>") | Out-Null; Invoke-WebRequest "<url>" -OutFile "$HOME\.framewright\sfx\<file>"
If a link fails, skip it: find_sounds can replace any role.

- starter/ui-click/ui-click-01-ui-click.mp3 · ui-click · 0.6 s · UI click: https://cdn.freesound.org/previews/488/488534_5382295-hq.mp3
- starter/ui-click/ui-click-02-sfx-ui-button-click.mp3 · ui-click · 0.16 s · SFX UI Button Click: https://cdn.freesound.org/previews/253/253168_4404552-hq.mp3
- starter/ui-click/ui-click-03-menu-scroll-selection-sound.mp3 · ui-click · 0.21 s · Menu Scroll/ Selection Sound: https://cdn.freesound.org/previews/200/200469_3293865-hq.mp3
- starter/ui-click/ui-click-04-correct-blips.mp3 · ui-click · 4.18 s · Correct Blips: https://cdn.freesound.org/previews/531/531510_7614679-hq.mp3
- starter/ui-click/ui-click-05-click-tick-wav.mp3 · ui-click · 0.15 s · Click Tick.wav: https://cdn.freesound.org/previews/384/384187_6712901-hq.mp3
- starter/ui-click/ui-click-06-ui-click-wav.mp3 · ui-click · 0.34 s · UI_Click.wav: https://cdn.freesound.org/previews/546/546974_12153167-hq.mp3
- starter/pop/pop-01-pop-made-by-duffybro.mp3 · pop · 2.19 s · Pop (made by DuffyBro): https://cdn.freesound.org/previews/319/319107_5422458-hq.mp3
- starter/pop/pop-02-pop-aif.mp3 · pop · 3.09 s · Pop!.aif: https://cdn.freesound.org/previews/97/97978_1490788-hq.mp3
- starter/pop/pop-03-balloon-pop-christmas-cracker-confetti-c.mp3 · pop · 0.35 s · Balloon Pop / Christmas cracker / Confetti Cannon: https://cdn.freesound.org/previews/458/458398_9159316-hq.mp3
- starter/pop/pop-04-pop-sound.mp3 · pop · 0.24 s · Pop Sound: https://cdn.freesound.org/previews/401/401542_2331641-hq.mp3
- starter/pop/pop-05-3-popping-pops.mp3 · pop · 3.52 s · 3 Popping Pops: https://cdn.freesound.org/previews/188/188381_3501487-hq.mp3
- starter/whoosh/whoosh-01-deep-whoosh-1.mp3 · whoosh · 3.15 s · Deep Whoosh #1: https://cdn.freesound.org/previews/351/351256_2247456-hq.mp3
- starter/whoosh/whoosh-02-swosh-swoosh-whoosh-air-sound-free-high-.mp3 · whoosh · 0.49 s · Swosh swoosh whoosh air sound, free, high quality: https://cdn.freesound.org/previews/60/60026_71257-hq.mp3
- starter/whoosh/whoosh-03-swipe-whoosh.mp3 · whoosh · 0.45 s · Swipe Whoosh: https://cdn.freesound.org/previews/60/60007_71257-hq.mp3
- starter/whoosh/whoosh-04-cartoony-whooshes.mp3 · whoosh · 2.34 s · Cartoony whooshes: https://cdn.freesound.org/previews/142/142348_757844-hq.mp3
- starter/whoosh/whoosh-05-processed-swish-swoosh-whoosh.mp3 · whoosh · 5.8 s · processed swish, swoosh, whoosh: https://cdn.freesound.org/previews/327/327990_4799665-hq.mp3
- starter/whoosh/whoosh-06-13th-whoosh-swing-sound.mp3 · whoosh · 0.52 s · 13th Whoosh Swing Sound: https://cdn.freesound.org/previews/60/60000_71257-hq.mp3
- starter/impact/impact-02-impact-hit-at-soft-but-big-material.mp3 · impact · 1.34 s · Impact Hit at soft but big material: https://cdn.freesound.org/previews/728/728515_2393492-hq.mp3
- starter/impact/impact-04-hit-me-mp3.mp3 · impact · 3.92 s · HIT me.mp3: https://cdn.freesound.org/previews/414/414834_2785350-hq.mp3
- starter/impact/impact-06-metal-impact.mp3 · impact · 1.79 s · Metal Impact: https://cdn.freesound.org/previews/530/530486_2532248-hq.mp3
- starter/sub-boom/sub-boom-01-sub-bass-4-secondsssss-wav.mp3 · sub-boom · 2.44 s · sub bass 4 secondsssss.wav: https://cdn.freesound.org/previews/59/59540_704648-hq.mp3
- starter/sub-boom/sub-boom-02-sub-bass-5-secondsssss-wav.mp3 · sub-boom · 1.91 s · sub bass 5 secondsssss.wav: https://cdn.freesound.org/previews/59/59541_704648-hq.mp3
- starter/sub-boom/sub-boom-03-sub-bass-3-secondsssss-wav.mp3 · sub-boom · 1.33 s · sub bass 3 secondsssss.wav: https://cdn.freesound.org/previews/59/59539_704648-hq.mp3
- starter/sub-boom/sub-boom-04-boom-wav.mp3 · sub-boom · 1.62 s · Boom.wav: https://cdn.freesound.org/previews/269/269099_5021819-hq.mp3
- starter/sub-boom/sub-boom-05-super-low-bass-hit-kick-drum-wav.mp3 · sub-boom · 0.33 s · super low bass hit kick drum wAv: https://cdn.freesound.org/previews/339/339437_2908654-hq.mp3
- starter/sub-boom/sub-boom-06-sub-bass-2-secondsssss-wav.mp3 · sub-boom · 0.79 s · sub bass 2 secondsssss.wav: https://cdn.freesound.org/previews/59/59538_704648-hq.mp3
- starter/riser/riser-01-riser.mp3 · riser · 2 s · Riser: https://cdn.freesound.org/previews/561/561207_10825267-hq.mp3
- starter/riser/riser-02-energy-riser.mp3 · riser · 1.93 s · Energy Riser: https://cdn.freesound.org/previews/522/522095_11537497-hq.mp3
- starter/riser/riser-03-metallic-horror-riser-fx-wav.mp3 · riser · 4.25 s · Metallic Horror Riser FX.wav: https://cdn.freesound.org/previews/545/545798_11961848-hq.mp3
- starter/riser/riser-06-sfx-thrilling-build-up-and-hit-4-made-at.mp3 · riser · 3.83 s · SFX Thrilling Build-Up and Hit 4 (Made at Paradise AIR).wav: https://cdn.freesound.org/previews/367/367667_179538-hq.mp3
- starter/typing/typing-01-keyboard-typing-tapping-wav.mp3 · typing · 4.14 s · Keyboard Typing Tapping.wav: https://cdn.freesound.org/previews/250/250390_10476-hq.mp3
- starter/typing/typing-02-keyboard-typing-001-wav.mp3 · typing · 3.65 s · Keyboard Typing 001.wav: https://cdn.freesound.org/previews/539/539146_6205597-hq.mp3
- starter/notification/notification-01-notification-sound.mp3 · notification · 0.69 s · Notification Sound: https://cdn.freesound.org/previews/235/235911_2391840-hq.mp3
- starter/notification/notification-02-chime-notification.mp3 · notification · 0.32 s · Chime Notification: https://cdn.freesound.org/previews/380/380482_6512973-hq.mp3
- starter/notification/notification-03-doorbell-notification.mp3 · notification · 2.67 s · Doorbell Notification: https://cdn.freesound.org/previews/415/415763_6090639-hq.mp3
- starter/notification/notification-04-phone-notification.mp3 · notification · 1.89 s · Phone Notification: https://cdn.freesound.org/previews/413/413691_3906011-hq.mp3
- starter/notification/notification-05-notification-sound.mp3 · notification · 0.41 s · Notification Sound: https://cdn.freesound.org/previews/583/583554_2463454-hq.mp3
- starter/notification/notification-06-scifi-inspect-sound-ui-or-in-game-notifi.mp3 · notification · 2.47 s · SciFi Inspect Sound, UI, or In-Game Notification 02.wav: https://cdn.freesound.org/previews/657/657950_6142149-hq.mp3
- starter/glitch/glitch-01-glitch-01.mp3 · glitch · 0.4 s · Glitch 01: https://cdn.freesound.org/previews/237/237607_3717478-hq.mp3
- starter/glitch/glitch-02-vhs-glitch.mp3 · glitch · 1.21 s · VHS Glitch: https://cdn.freesound.org/previews/264/264935_2771755-hq.mp3
- starter/glitch/glitch-03-glitch-corruption.mp3 · glitch · 1.34 s · Glitch Corruption: https://cdn.freesound.org/previews/348/348585_5048136-hq.mp3
- starter/glitch/glitch-04-glitched-sound-1-wav.mp3 · glitch · 0.64 s · glitched sound 1.wav: https://cdn.freesound.org/previews/424/424375_7099958-hq.mp3
- starter/glitch/glitch-05-glitch-noise-1-electrical-transmission-p.mp3 · glitch · 1.57 s · Glitch Noise 1 - (Electrical, Transmission, Perturbation...): https://cdn.freesound.org/previews/369/369145_6812364-hq.mp3
- starter/glitch/glitch-06-odd-glitch-wav.mp3 · glitch · 2.68 s · Odd glitch .wav: https://cdn.freesound.org/previews/371/371603_3717478-hq.mp3
- starter/sparkle/sparkle-01-sparkle-loop-wav.mp3 · sparkle · 3.43 s · sparkle loop.wav: https://cdn.freesound.org/previews/165/165834_3025022-hq.mp3
- starter/sparkle/sparkle-02-sparkling-star-01-wav.mp3 · sparkle · 2.8 s · Sparkling Star 01.wav: https://cdn.freesound.org/previews/462/462095_6142149-hq.mp3
- starter/sparkle/sparkle-03-sparkling-star-04-wav.mp3 · sparkle · 4.04 s · Sparkling Star 04.wav: https://cdn.freesound.org/previews/462/462092_6142149-hq.mp3
- starter/sparkle/sparkle-04-sparkling-star-05-wav.mp3 · sparkle · 4.54 s · Sparkling Star 05.wav: https://cdn.freesound.org/previews/462/462096_6142149-hq.mp3
- starter/sparkle/sparkle-05-sparkle.mp3 · sparkle · 2.76 s · Sparkle: https://cdn.freesound.org/previews/578/578803_10522382-hq.mp3
- starter/sparkle/sparkle-06-ll-q1860-eng-arlo-barnes-sparkling.wav · sparkle · 0.94 s · LL-Q1860 (eng)-Arlo Barnes-sparkling: https://upload.wikimedia.org/wikipedia/commons/f/f7/LL-Q1860_%28eng%29-Arlo_Barnes-sparkling.wav
- starter/tick/tick-01-ticking-clock.mp3 · tick · 3.66 s · Ticking Clock: https://cdn.freesound.org/previews/188/188033_3403708-hq.mp3
- starter/tick/tick-02-clock-ticking.mp3 · tick · 5.92 s · Clock ticking: https://cdn.freesound.org/previews/130/130388_2037384-hq.mp3
- starter/tick/tick-03-loopable-ticking-clock.mp3 · tick · 3.99 s · Loopable Ticking Clock: https://cdn.freesound.org/previews/212/212181_140737-hq.mp3
- starter/tick/tick-04-ticking-clock-wav.mp3 · tick · 2.01 s · Ticking Clock.wav: https://cdn.freesound.org/previews/54/54848_673516-hq.mp3
- starter/tick/tick-05-metal-tick-1.mp3 · tick · 0.15 s · Metal tick 1: https://cdn.freesound.org/previews/185/185611_349289-hq.mp3
- starter/slide/slide-04-slide.mp3 · slide · 4.14 s · Slide: https://cdn.freesound.org/previews/370/370737_6827920-hq.mp3
- starter/slide/slide-05-woosh-slide-in-2-longer.mp3 · slide · 0.95 s · Woosh Slide-in 2 (longer): https://cdn.freesound.org/previews/212/212957_3985970-hq.mp3
- starter/shutter/shutter-01-camera-shutter.mp3 · shutter · 0.29 s · Camera Shutter: https://cdn.freesound.org/previews/170/170229_3133582-hq.mp3
- starter/shutter/shutter-02-camera-shutter-click.mp3 · shutter · 1.56 s · Camera Shutter Click: https://cdn.freesound.org/previews/271/271010_2276808-hq.mp3
- starter/shutter/shutter-03-1-100-second-camera-shutter.mp3 · shutter · 0.74 s · 1/100 second camera shutter: https://cdn.freesound.org/previews/213/213180_3635427-hq.mp3
- starter/shutter/shutter-04-c220-camera-shutter-release-wav.mp3 · shutter · 0.97 s · C220 camera shutter release.wav: https://cdn.freesound.org/previews/125/125318_2266204-hq.mp3
- starter/shutter/shutter-05-camera-shutter-analogue-film-slr-1-4-01.mp3 · shutter · 0.67 s · Camera shutter analogue film SLR 1/4 01: https://cdn.freesound.org/previews/338/338220_5450487-hq.mp3
- starter/shutter/shutter-06-camera-shutter-analogue-film-slr-1-4-02.mp3 · shutter · 0.63 s · Camera shutter analogue film SLR 1/4 02: https://cdn.freesound.org/previews/338/338219_5450487-hq.mp3
- starter/paper/paper-01-paper-crumpled-001.mp3 · paper · 3.14 s · Paper Crumpled 001: https://cdn.freesound.org/previews/197/197179_127497-hq.mp3
- starter/paper/paper-02-paper-flip-3-wav.mp3 · paper · 0.5 s · paper flip 3.wav: https://cdn.freesound.org/previews/82/82379_605154-hq.mp3
- starter/paper/paper-03-paper-flip-1-wav.mp3 · paper · 0.44 s · paper flip 1.wav: https://cdn.freesound.org/previews/82/82377_605154-hq.mp3
- starter/paper/paper-04-paper-flip-2-wav.mp3 · paper · 0.5 s · paper flip 2.wav: https://cdn.freesound.org/previews/82/82378_605154-hq.mp3
- starter/paper/paper-05-ripping-paper.mp3 · paper · 1.96 s · Ripping Paper: https://cdn.freesound.org/previews/272/272028_5165013-hq.mp3
- starter/paper/paper-06-papers-flapping-intense-wav.mp3 · paper · 3.67 s · Papers Flapping; Intense.wav: https://cdn.freesound.org/previews/389/389440_5103176-hq.mp3

All starter sounds are CC0 (public domain).

## Required: earshot, so you can check what you can't hear
earshot (MIT, github.com/Leonxlnx/earshot) describes sounds in words, renders ~250 sounds made in code, and scores a finished soundtrack against professional launch films with timestamped fixes. It is required: if ~/.framewright/earshot is missing, install it now (~2 GB, CPU PyTorch + models; tell the user it's a one-time download, don't ask). It needs Python 3.10+ and ffmpeg on PATH (check: ffmpeg -version; if missing: Windows winget install Gyan.FFmpeg, macOS brew install ffmpeg, Linux apt install ffmpeg). Install into ~/.framewright/earshot:
git clone https://github.com/Leonxlnx/earshot ~/.framewright/earshot && cd ~/.framewright/earshot && python -m venv .venv && .venv/bin/python -m pip install torch --index-url https://download.pytorch.org/whl/cpu && .venv/bin/python -m pip install -e ".[mcp]" && .venv/bin/python -m earshot doctor --fetch   (Windows: .venv\Scripts\python; its "problems" line must be empty)
Use: earshot critique final.mp4 (after mixing; fix what it lists), earshot describe file.wav (check a pick), earshot sfx list / earshot sfx render ID -o x.wav (a sound when nothing else fits). Run it as ~/.framewright/earshot/.venv/bin/earshot (Windows: .venv\Scripts\earshot.exe). Then follow get_guide "framewright/sfx.md".