---
name: explainer-animation
description: Build the scenes of an article explainer video in Remotion - write src/timeline.ts from an approved script, pick and configure animation components (Counter, BarCompare, FlowDiagram, KeyQuote, StatGrid), add a bespoke component with a tested frameState, keep to the vertical safe area and check rendered stills by eye. Use when composing, changing or debugging the scenes of a video made with this plugin.
---

# Explainer animation

Work in the role set out in `article-video` (*The role: a pen and a napkin*): the friend with the
phone in their hand, the pen that keeps moving while you talk.

A video is an ordered list of scenes in `src/timeline.ts`. Three kinds:

- `intro`: the hook card. Its first line is the hook, shown big, its words lighting up as they
  are spoken (it doubles as its own caption).
- `anim`: one animation component from the registry, synced to the scene's narration lines.
- `outro`: the closing card with the AGILabs badge, `javieraguilar.ai` and the article title
  from `SETTINGS.articleTitle`.

## Writing the timeline

```ts
import type { Cuts } from './types.ts';
import { L, anim, intro, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    intro('hook', [say(0.1, 'EN hook line.', 'ES hook line.')]),
    anim(
      'result',
      'BarCompare',
      { bars: [{ label: L('With the reason', 'Con el porqué'), value: 14, display: '14/20', highlight: true },
               { label: L('Without it', 'Sin él'), value: 4, display: '4/20' }], max: 20 },
      [say(0.3, 'First line.', 'Primera línea.'), say(0, 'Second line.', 'Segunda línea.')],
      { min: 4 },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai.', 'Más en javieraguilar.ai.')]),
  ],
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
```

- `say(at, en, es, spoken?)`: one narration line. `at` is the earliest scene second it may
  start; lines never overlap (0.35 s gap), and the scene lasts until its last line ends plus
  1.6 s (`TAIL`; the crossfade eats about 0.6 s of it), or `min`. A short punchline ("Said the
  AI.") gets a `min` of 3-4 s, and a scene whose last element appears as the line ends gets a
  `min` that leaves it complete on screen for at least 1.5 s. `spoken` (`{ en?, es? }`) is what the TTS reads when it differs from the
  caption text (see `narration`).
- **Beats.** The start time of each line in a scene is a beat. Components play step *i* on beat
  *i* (bar *i* grows, node *i* appears, tile *i* pops), so write one line per step you want to
  reveal. Before TTS the beats come from a length estimate; after `npm run tts` they come from
  the real audio, so re-check stills after narrating.
- `L(en, es)`: a bilingual on-screen label. A plain string is used for both languages.
- Scene ids must be unique: line keys (`<scene>-01`, ...) name the audio files.
- **Chapters** (long format): `anim(id, name, props, lines, { chapter: L('The desk', 'La mesa') })`
  starts a chapter. The scene opens with a chapter card, "2 · The desk" (numbered in timeline
  order), over a dark scrim for its first 2 s (`CHAPTER_CARD`, fading over the last 0.4 s). Its
  lines move 1 s later (`CHAPTER_LEAD`): the voice starts on the card and `at` / `min` keep their
  meaning. Set it only on the first scene of each chapter; the same scenes become the YouTube
  chapters that `npm run deliver` writes (the first scene is `0:00 Intro`).
- Run `npm run lint` after every change: length against `targetSeconds` (±20 %), caption cues
  under 0.8 s or over 17 characters/s, and component names missing from the registry.

### The first second

On the early reels about 40 % of viewers left within the first second, so the first frame must
already carry something: the hook card shows the whole hook from frame 0 (no fade-in, unspoken
words dimmed, not hidden) and its line starts at 0.1 s. Never open on an empty background.

**Cold open (optional, under test).** `intro(id, [hookLine], min, { name, props })` plays that
animation from the first frame, usually the video's most striking picture, and lays the whole hook
over it in a dark panel under the stage, each word lighting up as it is spoken. First tried on
`wheres-the-ball-2` (control `wheres-the-ball-3`); make it the default only if the 1 s and 3 s
retention improve.

### Author avatar: cameos and outro

Optional. Put the author's cut-outs in `public/avatar/` as transparent PNGs named
`avatar-<pose>.png` (`amazed`, `sceptical`, `thinking`, `laughing`, `laptop`, `pointing`,
`neutral`) plus a round picture for the outro, and set `avatar: 'avatar/avatar-profile.png'` in
`src/settings.ts`. The outro then shows the avatar above the badge.

A cameo is listed in an anim scene's props:

```ts
anim('result', 'BarCompare', { bars: [...], cameos: [{ pose: 'amazed', at: [1, 'eight'], dur: 2.2 }] }, [...lines]),
```

`at` is a mark, `[line index in the scene, word]`, resolved to the moment that word is spoken
(from the TTS word timestamps; estimated before TTS), or plain scene seconds. The avatar pops up
from the bottom-left corner for `dur` seconds (default 2.4), standing on the bottom safe line
behind the caption box, so it never covers the stage; `side: 'right'` mirrors it, but the
platform's action rail sits there. Check every cameo in a still: the captions must stay readable
on top of it. Two or three per video, never on the intro or the outro.

## Component catalogue

All components receive `t`, `beats`, `dur`, `lang` and `vertical` from the scene; the props
below come from the timeline. Numbers shown on screen use the article's exact form: prefer
`display` / string `value` over computed text whenever the article writes "14/20", "0.0018"
or "83 %".

| Component | Use for | Props |
|---|---|---|
| `Counter` | One headline figure counting up, label underneath | `value: number`, `label: Label`, `prefix?`, `suffix?`, `decimals?` (0-8), `beat?` (index of the beat the count starts on, default 0) |
| `BarCompare` | 2-5 horizontal bars growing one per beat; the highlighted one in the accent gradient | `bars: { label: Label; value: number; display?: string; highlight?: boolean; at?: number }[]`, `max?` (scale top, default the largest value), `unit?` (appended when there is no `display`) |
| `FlowDiagram` | Boxes and arrows appearing in order; a `broken` edge is dashed and muted, with a gap | `nodes: { id; label: Label; at?: number }[]`, `edges: { from; to; label?: Label; broken?: boolean }[]`, `layout: 'vertical' \| 'horizontal'` (use `vertical` for the 9:16 cut) |
| `KeyQuote` | The key sentence, word by word, emphasised words in the accent with an underline | `text: Label`, `emphasis?: string[]` (words or phrases, matched ignoring case and punctuation), `beat?` |
| `StatGrid` | 2-4 figure tiles popping in one per beat | `stats: { value: string; label: Label; at?: number }[]` |

`at` on a bar, node or tile pins it to a scene second instead of its own beat. Steps without
a beat or `at` follow 0.6 s after the previous one. Every component is fitted so it finishes by
the scene end: the last frame always shows the finished state.

To see the whole library: `npm run studio` and open `Gallery-vertical`, or render stills of it.

## Adding a bespoke component

When the script flags a scene "bespoke":

1. **State first, with a test.** Write `src/anim/<Name>.state.ts` with the props type and a pure
   `frameState(props, t, beats, dur)` that returns plain numbers and strings. No Remotion or
   React imports there. Build it on `src/anim/steps.ts` (`sceneTime`, `stepTimes`, `fit`,
   `progress`, `beatAt`, `easeOutCubic`) so it is total: finite values at any `t`, progress
   fields within [0, 1], nothing visible before its first beat, the end state at `t = dur`.
2. Add a case to `CASES` in `test/anim.test.ts` (and a test of its own behaviour), then run
   `npm test`. It checks the state over `t < 0`, every beat, `dur` and past `dur`, with missing,
   late and very short beats.
3. **Draw it** in `src/anim/<Name>.tsx`: call `frameState`, draw inside `<Stage vertical={...}>`,
   use the brand tokens from `src/brand.ts` (`C`, `GRADIENT`, `alpha`) and Inter. No new
   colours or fonts.
4. **Register it** in `ANIMS` in `src/anim/index.ts`. Keep `ANIMS` a plain object literal of
   names: `npm run lint` reads them from the source.
5. Optionally add a sample to `src/Gallery.tsx`. If it is reusable, it belongs back in the
   plugin's template.

**Generated images.** Use the image model (usually the Codex CLI) freely, whenever a scene needs
something new: illustrated backgrounds, characters, objects, props, full scenes, the frames or
layers of an animation. Code draws what must move with the data or the timing (counters, charts,
paths, highlights) and lays the generated art out; it is not a reason to settle for flat shapes
when an illustration would tell the idea better. Keep the brand identity (the robot cast, the
author's avatar, the palette family) and let the video share the cover's look, so the viewer who
taps the cover lands in the same world. Save the assets under `public/`, load them with
`staticFile()`, and check the still.

**Real images first.** When the video names something that exists (a historical event, a
machine, a public person, a paper, a product, a chatbot getting something wrong), show the real
image rather than a drawing: a photo, a screenshot, the paper's page. Animation is for the
mechanism, the metaphor and what has no picture. Mark in the script which real image each scene
uses and its source; prefer public-domain or Creative Commons images (Wikimedia Commons) with a
small credit on screen and in the description, your own screen captures and arXiv pages; avoid
agency photos. A public person appears as their public photo, never as a cast drawing.

**Company logos** come from a logo API (logo.dev): the image endpoint takes only the publishable
key, never the secret one. Keys live outside the repo. The PNG arrives in RGB on white, so place
it on a white card; save it under `public/logos/`.

**Illustrated stories** (a map, a character, a room) are built in layers: background,
transparent character atlas, foreground, and any replay or dream layer, with the motion driven
by the tested frame state, not baked into the art. A frozen illustration behind changing
captions is not the approved action. Reuse the same assets across related scenes so identity,
geography and scale hold, and check continuity on both sides of each transition: where the
character enters and leaves, one-way obstacles, which way it faces, the prop it carries, and
the before/after decision.

## Assets with Codex

- **One call per asset**, in a folder holding the references, with stdin closed so it never waits
  for input: `codex exec --skip-git-repo-check -s workspace-write "<prompt>" < /dev/null` (outside a
  git repository it fails without that flag). Within a minute or two, check
  that it is producing output; several assets run well as parallel calls.
- **Style by reference.** Put the style references in the folder (`ref-style.png`, the avatar's
  identity sheet) and say what they are for: "DRAWING STYLE reference only", so the model copies
  the line and the shading and draws its own subject. Ask for transparent PNGs at the size the
  scene uses.
- **The author's avatar** keeps one identity across every pose: pass the identity sheet and ask for
  the new pose as "IDENTICAL character, changing ONLY <pose / outfit>". A small fix (an eye colour,
  a shade of the T-shirt) is a recolour with Pillow, which keeps everything else exactly as it was.
- **Stories** (1080×1920 images for a reel's story) keep the top third clear for the text the
  author adds in the app.
- **The cover is a designed image, not a frame of the video.** The profile grid shows every reel
  as its cover, so the grid is the account's shop window, and the cover is what someone sees before
  deciding to play. The recipe is the one the reels that took off share:
  - **One strong image that fills the frame and reads with no context**: an object or a scene that
    draws the hook (a birthday cake hung with sleigh bells, a trophy on a pile of exam papers), with
    one focal point, depth and light. Generate it with Codex. The author's avatar or a face is
    welcome when it *is* that image (him singing into a phone). What does not work is reusing the
    video's usual frame: the robot and the avatar on the set, chat windows, captions cut mid
    sentence, a lot of dark empty space.
  - **A headline of two short lines** that raises the question and does not answer it ("Number
    one… at what?", not the result), with one word in the series colour, plus the series label.
  - **Layout.** The grid crops to the central 3:4 band (y 240–1680 on 1080×1920). Ask Codex for
    1080×1920 with the band y 0–760 dark and empty and the subject large and centred below it, pass
    an earlier cover as `ref-style.png` ("style reference only") and tell it to create no other
    file. If the subject sits low and leaves a dark gap under the headline, enlarge the scene
    (`--zoom`).
  - **Compose in code:** `uv run --with pillow python <plugin>/scripts/compose_cover.py scene.png
    out/cover.png --series exp "Can ChatGPT" "hear a *tune*?"` (asterisks mark the coloured word;
    each series keeps its palette and label so the grid reads as a set).
  - **Offer two or three candidates and open them.** Different images or different headlines, laid
    side by side with `--sheet` next to the current cover when there is one, and opened on the
    author's screen. A description of a cover is not a cover; the author picks by looking, and has
    picked the first option as often as the second.
  - **Install the chosen one** as `out/cover.png` in the video's folder and keep the scene it was
    made from. It is the file uploaded as the thumbnail when the reel is created.
  Check the whole grid, not one cover: a template repeated with only the picture changed reads as
  low effort.
- **Show finished candidates.** Each option offered for a choice is rendered and ready to use as
  it is.

## Codex scenes, animated in code

A reel can be built on full illustrated scenes from Codex, but a run of still pictures is a slide
show, not a video. Use the picture for what code draws badly (characters, places, light) and code
for everything that moves or reads. Decide scene by scene what needs motion; not every scene does.

- **Layout.** Draw each scene picture edge to edge on the stage, with a slow push-in, and position
  every overlay in the picture's own pixels inside the same transformed box, so overlays move with
  it.
- **Text is always code.** Generated letters are fake (a "Greek" line comes out as look-alike
  shapes). Ask Codex for BLANK notes, screens, rows and tablets, and typeset the real words on top,
  typed out letter by letter when they are being written in the story.
- **Plates.** When something in a picture has to animate, ask Codex for a plate without it
  ("IDENTICAL, changing ONLY: remove ...; composite only the changed area onto the source pixels")
  and draw that thing in code on top: threads drawing along a path, letters lighting up, a canvas
  that fills band by band.
- **Live faces on blank screens.** For characters with a screen face, ask for plates with the
  screen blank (no eyes, no mouth) and draw the whole face in code: blinks, looks and moods that
  follow the story. Never paint over the original features with patches: some ghost of the old
  eyes always shows and the character ends up with two faces. Rotate each feature about its own
  centre (positions are measured on the tilted head), and move features that sit cramped.
- **Cut-out limbs.** For a gesture (an arm painting), ask for the plate without the limb (a clean
  joint where it was) and for the limb alone at its exact place on flat pure green; key the green
  out and rotate the limb about its joint in code. When the action reveals something (a painting
  appearing), reveal from a copy with the limb removed, or the reveal paints the limb too.
- **Frame swaps only for tiny changes.** Alternating Codex frames reads as motion only when the
  frames differ in a small part (fingertips) and everything else is identical. If the pose of a
  hand or wrist changes between frames, the swap looks broken. Check the drift outside the changed
  area with a pixel diff before using a frame.
- **Cut-outs from the picture.** Elements with a clear outline (thought bubbles) can be cut out
  with a mask (bright outline closed with a morphological closing, then filled) and animated over
  the picture. A cut-out of the picture's own element can only grow over itself, never move away.
- **No dead time.** Anything that fills in (rows, notes, typing) starts with the line that
  introduces it and leaves time to read it; no scene sits still waiting for a cue.
- **No scene change when the picture stays.** Consecutive scenes on the same picture (or the same
  picture with one element changed, like a door bricked up or open) are one shot: blend them, never
  dip to black. Make the push-in continuous across them, carry the overlays' state over (what one
  scene left on screen fades in the next, it does not vanish at the cut) and have both scenes hold
  the same still face during the blend, or the cross-fade shows two pairs of eyes.

## Reels craft (lessons from the cold reads)

- **Draw the concept on frame 0.** The first frame is the thumbnail and decides the first
  second: the thing the hook names, drawn and already moving (a telephone that rings, a chess
  board with pieces moving, a map). Never fade in from empty, never open on text alone.
- **A beautiful scene is not the concept.** A rich animation that only sets the place (a
  landscape, a character walking) does not hold on its own: frame 0 shows the problem the hook
  names, already happening (the rings that may not fit in the pan, the note that is wrong).
  Check at review: with the sound off, does frame 0 already show what the first line claims?
  Does the picture fill the stage rather than sit in a small box between dark bands? Does the
  conflict appear within the first 2 s, not after a calm establishing shot?
- **Check every action at full size, not on a contact sheet.** A thumbnail grid shows that
  something moves, not that it happens: a hand that waves near a button reads as a press in a
  thumbnail and as nothing at full size. For each action the story depends on (a press, a hit, a
  piece that won't fit), pull the frames around it at full resolution and check contact, cause and
  effect: the hand touches the button, the button sinks, the thing it triggers starts after.
- **Give every text room.** No label touches a drawing or another label, none sits in the caption
  band at the bottom of the stage, and a scene uses the whole stage instead of crowding one corner.
  Check the last frame of every scene (when all its texts are on screen) at full size.
- **Frame 0 asks; it never answers.** Show the tension, not the result: no measured numbers, no
  verdict cards, no "before → after" on frame 0. Whatever the narration is about to tell has not
  happened yet (the note is still in the hand, not on the alarm), and what triggers it is drawn
  (the line written twice that sets the alarm off). Make it eye-catching: one big subject that
  fills the stage, in motion, with one strong contrast or mystery (pages slipping out of a proud
  robot's head under a "?"). Two text cards and a small character next to them is a report, not a
  hook. Check at review: could a viewer guess the ending from frame 0? Then it gives the answer
  away.
- **Draw the example's parts and light them as they are named.** A long spoken example is hard to
  hold by ear: put each element on screen as a drawing (the person, the day, the reason, the
  object) and light it on the word that names it. Generate them with Codex in the cast style
  (see *Assets with Codex*).
- **Real data on screen beats numbers in the voice.** Show the actual texts, verdicts and counts
  (the message at every hop, ✓/~/✗ chips from the judge, "18/18 knew who it was for") and keep
  the narration to the story. No decimals spoken.
- **Let the last text of a scene be read.** A scene ends after its last on-screen line has had
  time to be read (about 2–4 s for a full card), not when the voice stops.
- **Pace is fixed.** The voice speed is a house standard. A scene that feels rushed is fixed in the
  script, not by slowing the voice.
- **Fill the screen with meaning, not decoration.** Half an empty screen is a place to draw the
  example, not to repeat the opening.

- **Show what happens, not the code that describes it.** A rule an AI wrote, a program, a
  physics model: draw its behaviour (the path, the stop, the region) rather than typing its code on
  screen. Code appears only when the code itself is the point, and then briefly.
- **People are the cast.** Never draw a generic person in SVG: the author's and the recurring
  characters' cut-outs (`public/avatar/`, and any other cast folder) cover "you", the narrator and
  the bystander. A real third party the video is about (the author of a cited post) is not given a
  cast face: use their own public photo from the cited material, small and round, as the post shows it.
- **A cited post is shown, not retyped.** Capture the public page with a headless browser, remove
  the sign-in modal and the cookie banner in the DOM, crop to the header and the lines that matter,
  and zoom into the lines as the voice names them. Third-party captures stay out of git (ignore
  their folder under `public/`, like the avatar).
- **One picture across lines, no cut.** When several lines describe the same moment (the same
  chat, the same table, the same bridge), keep one picture and advance it: `blend: true` on the
  following scenes, so it carries on without a dip to black. A dip says "new place"; between two
  lines about the same picture it reads as a glitch. Before rendering, walk the timeline pair by
  pair and ask of each join whether the picture changes, and test that the state at the end of one
  scene equals the state at the start of the next.

## Cover (poster)

The cover is what makes someone stop on the feed or the profile grid, so it is designed, not left
to whatever frame `poster: null` happens to pick (that default once gave a warehouse with nothing
happening in it). Design it together with the cold open: frame 0 of the video carries the same
picture, so the cover and the first second promise the same thing.

- **Show the idea, drawn.** For a concept video, the parts of the idea side by side (the four
  kinds of memory, each a drawing). For an experiment video, the striking result as a picture.
  Never a scene from the middle, never a character standing in an empty set.
- **Very little text.** One short title of at most six words (the article's title or a short
  promise), plus one-word labels if the picture has parts. The spoken hook sentence does not go on
  the cover, and neither do explanatory lines under the labels: the drawing shows how each part
  fails or what it does. A first try with a 17-word hook and a line under every label read as a
  wall of text.
- **Open a question, don't answer it.** Show the parts and that something goes wrong with them;
  the video says which and why.
- **Big and few.** Large drawings, high contrast, nothing small that only reads at full size.
- **Thumbnail test.** Read the PNG at full size and again scaled to about 300 px wide (the
  profile-grid size). If a word cannot be read or the idea is not clear in a second, cut text or
  enlarge the drawing.
- **Mechanics.** `npm run deliver` renders the poster from the main composition with
  `noSubs: true`; elements that belong only on the cover (the short title instead of the hook
  panel) are gated on those props, and the video frames keep the spoken hook. Set
  `SETTINGS.poster` to the frame where every part is lit and no word of the hook is mid-highlight.
- **Show it to the author before the final render.** The cover is the one frame everybody sees.

## Vertical safe area (1080x1920)

- Platform UI covers the top ~220 px and the bottom ~380 px; keep 72 px at the sides.
- Animations draw only inside the stage: from y = 280 (below the AGILabs badge) to y = 1280
  (above the two caption rows), 936 px wide. `Stage` / `stageOf()` give you that box.
- Captions sit below the stage, at most two rows of ~32 characters, within ~900 px.

## Scene props are per scene

Long videos render in chunks cached under a key of the scenes they show, props included. Give a
scene only the data it draws: a shared keyframe list goes to each scene as the slice it can reach
(every keyframe up to its last frame when a value integrates from the start, such as a spin angle,
plus the first one after it), never as the whole video's list. Otherwise any change near the end,
or a chapter inserted in a second cut, changes every scene's props and every chunk renders again.
`npm run render -- --plan` shows it before it costs anything. Values that depend on the video's
length (a cap at 600 s, a total) must not freeze or shift what an earlier scene draws.

## Landscape and both formats

Every video has a landscape composition too (`Main-EN-landscape`, 1920x1080; the long YouTube
format lives there). The landscape stage runs from y = 140 to y = 830 and x = 160 to x = 1760;
the captions take the band under it. A drawing laid out for 1080x1920 does not fit there.

- **Design each scene for its format.** Not a squeezed copy: a vertical scene stacks things, a
  landscape one sets them side by side. Draw the parts once and give each format its own layout.
- **`<Canvas vertical={p.vertical}>`** (`src/anim/Canvas.tsx`) is the full-frame SVG in the
  format's own pixels; `place()`, `stageBox()`, `inStage()` and `fitInto()` (`src/anim/canvas.ts`)
  give positions per format:

  ```tsx
  const L = place(p.vertical, {
    v: { robot: { x: 830, y: 560, s: 0.9 }, desk: { x: 140, y: 1000, w: 800 } },
    l: { robot: { x: 1500, y: 260, s: 0.8 }, desk: { x: 420, y: 620, w: 900 } },
  });
  return (
    <Canvas vertical={p.vertical}>
      <Desk {...L.desk} />
      <Robot {...L.robot} />
    </Canvas>
  );
  ```

  `frameState` stays format-free (it returns progress, not pixels), so one state test covers both.
- **Stopgap:** `<Canvas vertical={p.vertical} design="vertical">` fits a vertical-only drawing
  into the landscape stage, scaled down. Nothing overflows, but it is small; port the scene before
  the final render.
- **Keep the captions zone clear** in both formats: nothing below the stage bottom.
- **Check stills in both formats** (`Main-EN-vertical` and `Main-EN-landscape`) for every scene
  you port, and Read them.

## Stills: look at them

Render stills and **Read every PNG** before rendering the video. A clean lint or build does not
show overflow, clipped text or a wrong number.

```bash
npx remotion still src/index.ts Main-EN-vertical out/stills/f0150.png --frame=150
```

Take one still per scene once its last step has played, plus one every ~3 s (every 90 frames
at 30 fps). Before showing a video to the author, also check frame 0 at full size, one frame per
second of the final render, and consecutive frames (about 10 per second) wherever something moves:
broken swaps, ghosts and overlaps only show in motion. Check: AGILabs badge and nothing else as branding, nothing outside the safe area,
no text overflowing its box, every figure equal to the article, and the caption on screen
matching what the animation shows at that moment.

Two more checks before delivery:

- **Must show.** Each item of the script's Must show list appears on screen; note its timestamp.
- **Time to read.** Text on the stage stays long enough to be read (~3.5 words/s plus 1 s), and
  the stage carries something at every moment. `npm run lint` covers the library components;
  bespoke components with their own text are checked here.

## After every render: reel-watcher, then the author

The stills are checked before rendering; the rendered video is checked again before the author
sees it, every time (first render and every re-render). Frame 0, a dip between two scenes with the
same picture, an invented person, a press that never lands: these are the things the author has
pointed at over and over, and a still or a contact sheet did not show them.

1. `npm run review-frames` (add `-- --landscape` for that cut). It writes
   `out/review/main-<voice>-<format>/`: frame 0 and a strip from 0 to 8 s every 0.5 s; for each
   scene change the last frame before it, the middle of the transition and the first frame after
   it, with a measure of whether the picture is the same on both sides and whether it dips; for
   each narration line a frame just before it starts, half way and at its end; contact sheets per
   section; and `index.md` with the time, scene and line on air of every frame plus the images in
   `public/`. Scene and line times come from the timeline; for a video that does not match it,
   `--video <file>` (or `--detect`) finds the scene changes in the video itself.
2. Run the `reel-watcher` agent with the path of that folder and the video folder. It checks the
   closed list of recurring failures on the full-size frames and answers PASS / FAIL / UNSURE per
   item with timestamps.
3. Fix every FAIL in the timeline or the assets, extract the frames it marks UNSURE
   (`ffmpeg -ss <t> -i out/main-en-vertical.mp4 -frames:v 1 <file>.png`) and look at them, then
   re-render and run steps 1-2 again until nothing fails. A FAIL you think is wrong is not skipped
   silently: say so to the author in the summary.
4. Only then open the video for the author, with one line on what the watcher caught and what was
   changed ("watcher: frame 0 showed the verdict, moved to the note in the hand; dip between the
   two chat scenes, now blended"), or "watcher: clean". The author's review of the video stays: he
   still watches it and approves or corrects it, and nothing is scheduled without that approval
   (see `schedule-social-video`).
