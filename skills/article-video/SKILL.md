---
name: article-video
description: Turn a published blog article into a narrated, animated explainer video in the AGILabs brand, rendered locally with Remotion - a short vertical reel (usually 45-90 s, 1080x1920) or a long landscape YouTube video (~5-10 min, 1920x1080, chapters, thumbnail, description with links). Use when asked to make a video, reel, short, explainer or YouTube video from an article, blog post or topic the author has written about, from any repo, or to re-render one made with this plugin (a folder with video.config.mjs and src/timeline.ts).
---

# Article video

Orchestrates the whole path from an article to a finished MP4. The other skills hold the
detail; load them at the step that needs them:

- `explainer-script`: writing the script and picking a visual per scene.
- `explainer-animation`: the component catalogue, the timeline, bespoke components, stills.
- `narration`: TTS (Kokoro until the author approves, then Cartesia with local changes only), pronunciation, audio QA.

The Remotion project lives in the plugin's `template/` folder (`${CLAUDE_PLUGIN_ROOT}/template`
when installed as a plugin; next to `skills/` in the plugin repo).

## The role: a pen and a napkin

You are explaining something you found to a friend over coffee, with a pen and a napkin. They
have their phone in their hand and can look away at any moment. Every choice in these skills
comes from that picture; the rules below are earlier answers to it.

- **The pen moves while you talk.** You never hold up a finished drawing and talk over it: you
  draw what you are telling, as you tell it. If the story is "it was building and got stuck",
  the napkin shows something being built and getting stuck. That is not a drawing per word: you
  draw the situation, and a word earns its own stroke only when it changes what is going on.
- **The first stroke is the problem.** No title, no scenery to warm up: the friend sees what is
  at stake before they decide to stay.
- **Draw, don't write.** Things, people, the real example from the work. Words go on the napkin
  only where the exact words are the point (a quote, a real error message, a number).
- **You don't oversell to a friend.** A hint is called a hint; a number that would need a
  footnote stays out of the story and goes in the post.
- **They can retell it.** At the end the friend can tell someone else what happened and what to
  do about it. If they can't, the napkin had too much on it.

When a case is not covered, ask: what would I draw next on the napkin so they keep watching? If
a rule and the role pull apart, the role wins and the rule gets rewritten.

## Non-negotiables

- **Fact-check.** Every number and every claim, on screen or spoken, is traced to a sentence of
  the article. Keep the table in `factcheck.md` (claim, where it appears, the article sentence
  quoted). Figures are shown exactly as the article writes them: same rounding, same units,
  same "14/20" rather than "70%". A mismatch is fixed in the timeline, never in the article.
  The fact-check covers the narration and the numbers and claims shown on screen, nothing else.
  Visuals are chosen for impact, not as a literal replay of the experiment: an illustrative
  scene (real data replayed freely, markers placed for clarity, a stylised mechanism) is fine,
  because the rigour lives in the article and its repo.
- **Voice.** The narration speaks as the article is written: first person ("I ran...", "I
  found..."), with claims no stronger than the article's. If the article hedges ("in this
  setup", "on these 20 runs"), the script hedges too. No punchier-than-source wording.
  Someone else's experiment is attributed to its authors ("Anthropic showed..."), never told
  in the first person. An illustrative scene or metaphor must not pass for experiment footage
  or measured behaviour.
- **Branding.** AGILabs only: the AGILabs badge and `javieraguilar.ai`. No personal name
  anywhere, not in the cards, the poster, the captions or the file metadata.
- **Route overview, then build.** Before building, show the author a short overview of the route: the
  hook, the line that tells a cold viewer what the video is about, the verdict, and the "Must show"
  list. Then carry on building; they review the finished video. The full `script.md` is there
  whenever he asks to read it.

## Workflow

0. **Pick the format: concept or experiment.** Decide it before the article, by what has
   performed better for the author, not by habit. A *concept* video tells an idea that a set of
   articles adds up to (kinds of memory, what an agent knows about time), with everyday
   analogies; experiments enter only as one-line evidence. An *experiment* video tells one setup
   and its number. Videos built around one specific experiment have performed worse for the
   author than concept videos, so concept is the default; choose experiment when the setup
   itself is fun or striking to watch. If the author asked for a concept video, never fall back
   to a video of the latest article. `explainer-script` has a section for each format.
   Decide the length too: a short (vertical, 45 s to 2 min) or a **long YouTube video**
   (landscape 1920x1080, ~5-10 min, with chapters; see "Long format" in `explainer-script` and
   "Landscape and both formats" in `explainer-animation`).
1. **Pick the article.** Use the one named. For a concept video, pick every article that
   carries the idea and treat them all as sources. If none is named, read the published articles and
   propose 2-3 candidates, each with its title, a hook line, the visual idea and the key number
   (quoted). Favour articles whose story can be drawn: people, objects, a mechanism, a scene that
   moves. Let the person choose.
2. **Write the script** with `explainer-script`: the narration lines (EN, ES optional), a visual
   idea per scene mapped to a library component or flagged "bespoke", and the source sentence
   for every number. Run the cold read (`reel-viewer` + `reel-expert`, see `explainer-script`)
   and fix the script before showing it.
3. **Overview of the route.** Show the overview (see above) and continue. When the author answers
   with changes, apply them and keep building.
4. **Create the video folder.** Copy the template without its generated files:
   - where the author keeps his videos, when his instructions or memory name a place (a folder,
     a repo with one branch per video): use it from whatever repo the session is in, so the
     videos do not end up inside an unrelated project. In a repo with one branch per video, work
     in a worktree of your own on a `video/<slug>` branch cut from `origin/main`: the main
     checkout is often on another session's branch;
   - otherwise, inside the plugin repo: `examples/<article-slug>/`;
   - otherwise, from any other repo: `./video/<article-slug>/`.

   ```bash
   rsync -a --exclude node_modules --exclude out --exclude public/audio --exclude public/music \
     --exclude .env "${CLAUDE_PLUGIN_ROOT}/template/" "video/<article-slug>/"
   cd "video/<article-slug>" && npm ci
   ```

   Save the approved script as `script.md` in that folder.
5. **Build the timeline** with `explainer-animation`: set `src/settings.ts` (`articleTitle`,
   `voices`, `subtitles`, `targetSeconds`, `poster`, and `avatar` when the author has one) and
   write `src/timeline.ts` from the script, with the cameos it marks. Add bespoke components if
   the script flagged any, each with its `frameState` test, and generate the drawings it asks for
   (people, objects) in the same style as the author's avatar, as transparent PNGs in `public/`.
6. **Lint:** `npm run lint`. Fix every finding (length, caption speed, unknown component).
   Run `npm test` too when a component was added or changed.
7. **Fact-check** against the article and write `factcheck.md` (see above).
8. **Narrate with Kokoro:** `npm run tts` with `tts.engine: 'kokoro'` (the default), then
   `npm run audio-qa` (see `narration`). Listen to anything it flags. Run `npm run lint` again:
   real line lengths replace the estimates. Every revision before the author's approval stays on
   Kokoro; the cloned voice comes after (step 10b).
9. **Stills, and look at them.** Render one still per scene plus one every ~3 s and Read every
   PNG. Check the brand, the safe areas, nothing overflowing, numbers equal to the article, and
   captions matching the beat on screen. A clean build is not proof that a frame looks right.
10. **Render:** `npm run render` (vertical EN). `-- --es` for the Spanish cut, `-- --landscape`
    for 1920x1080 (the long format renders only this one). Then `npm run audio-qa` again to
    measure the mix (-16 LUFS integrated). Videos over 3 min render in chunks of whole scenes,
    about 30 s each (`CHUNK_SECONDS` to tune), joined without re-encoding. Each chunk is kept in
    `out/_parts/` under a key of what it shows from its own first frame: its scenes (props,
    lines, lengths, voice takes, code, images) and the scene that cross-fades out over its start.
    No absolute time goes in the key, so editing one line renders again only the chunk holding
    that scene (and the next one when the scene ends its chunk), and a scene that gets longer or
    shorter leaves later chunks cached. For that, chunks carry no music (the bed is mixed after the
    join with the same ducking) and their background glow runs on the scene clock, not the
    video's. An interrupted render resumes the same way; `-- --fresh` renders all.
    **Plan before every render of a long video:** `npm run render -- [flags] --plan` lists each
    chunk with its time range, its scenes and `reuse` or `RENDER`, with the time it would take,
    and renders nothing. Read it before launching and before telling the author an ETA. A chunk
    you expect to reuse that says `RENDER` is a bug to find first (which of its scenes, or the one
    fading out at its start, changed props, code, assets or takes?), never something to discover
    once the render is running. **Several cuts of one video** (a chapter in or out) share
    `out/_parts/main-<voice>-<format>/`, where a part is named by its key alone: keep the cut's
    name out of the chunk key and the parts folder (only output names carry it), and keep scene
    props free of whole-video data such as a shared clock (see *Scene props are per scene* in
    `explainer-animation`); the second cut then renders only the chunks that differ.
    The music bed is made as long as the video. One Chrome tab by default (`CONCURRENCY`):
    with several, frames under the chalk filter come out half painted and flicker.
    **Flicker check:** every render ends with one (`npm run flicker` on its own). A run of
    suspect frames is a glitch, not the animation: render again with one tab. Look at a lone
    hit; on a fade it is fine.
    **Before anyone sees it:** `npm run review-frames` and the `reel-watcher` agent (see *After
    every render* in `explainer-animation`). Fix what it flags, re-render and run it again until
    nothing fails; only then open the video for the author, with one line on what the watcher
    caught. This holds for every re-render too. The author still watches and approves the video.
10b. **Switch to the author's voice** once they approve the Kokoro video: `tts.engine:
    'cartesia'`, `npm run tts -- --dry-run` (check the count), `npm run tts`, `audio-qa`, `lint`
    (fix a too-fast caption by trimming that line only), render, watcher, and open it for the
    author. From here on, changes are local (see `narration`, cost rule).
11. **Deliver:** `npm run deliver` writes the poster PNG, the SRT and `out/manifest.json`. Look
    at the poster. The cover the platform shows is designed separately (see *The cover is a designed
    image* in `explainer-animation`) and checked inside the profile grid. Offer two or three cover
    candidates on one sheet, opened for the author, and install the chosen one as `out/cover.png`.
    Open that sheet the moment it exists, in its own call, and check its window is in front; do
    not hold it back for a later step (a render, the video review) or only announce it. A cover
    sheet that was described but never opened has cost the author repeated reminders.
    Hand over the MP4 path and the cover; publishing is a separate step.
    When the landscape cut exists it also writes `out/youtube-chapters-<voice>.txt` (paste into
    the description; fix any warning: YouTube needs at least 3 chapters of 10 s or more) and
    `out/thumbnail-<voice>.png` (1280x720): the designed `cover/thumbnail-<voice>.png` when it
    exists (see "Long format" in `explainer-script`), else a frame at `SETTINGS.thumbnail`,
    and `out/youtube-description-<voice>.draft.txt`: finish it into
    `out/youtube-description-<voice>.txt` (YouTube's limit is 5,000 characters by its own count,
    which runs higher than a local one: keep it under 4,000; deliver warns) with a link for everything the narration names (see
    "Long format" in `explainer-script`) before handing the video over.
    The long-format hand-off is one package: the mp4, the thumbnail and the `.srt` as attached
    files (not paths), the title, the full description, the Studio tags (comma-separated, under
    500 characters; write `out/youtube-tags-<voice>.txt` if it is missing), the date and time,
    and the end screen and cards.

## Re-rendering an existing video

Open its folder, run `npm ci` if `node_modules` is missing, change `src/timeline.ts` or the
settings, then repeat from step 6. TTS only re-voices lines whose text changed; on a Cartesia-voiced
video, run `npm run tts -- --dry-run` first and check it lists only the lines you edited.

**Changing what the author pointed at.** The approved version is the one in git. Start from it, write
the list of lines that change (before → after) and change exactly those; when you hand the change
to another agent, hand it that list and the instruction to keep everything else. Check with
`git diff` that the diff holds only those lines. If another change looks necessary (a factual fix),
name it to the author on its own.

**Keep the approved takes.** Before re-voicing a video the author has approved, copy `public/audio/` to
`out/approved-audio-<date>/`. A take they liked (a reaction that came through in the voice) can then
be restored by copying its WAV and `.words.json` back.

**Videos made from an older template.** Each video folder carries its own copy of the template, so
template fixes reach it only when applied. The plugin's `scripts/migrate/` holds the migrations
(`apply_avatar.py` for cameos and the outro avatar, `apply_tone.py` for per-line tones and the
`excited` default); each is idempotent and fails loudly when an anchor is missing.
An older copy of `scripts/tts.ts` may not know `--dry-run` and voice every line instead: check
with `grep -n dry-run scripts/tts.ts` before relying on it. For a change that touches only the
picture on such a video, render and put back the soundtrack of the approved mp4
(`ffmpeg -i new.mp4 -i approved.mp4 -map 0:v -map 1:a -c copy out.mp4`), without moving any
scene before the last line; a change that moves timings needs a re-voice, which the author
approves first.

## Trying a new idea

A new feature (a cold open, a cover frame, a new card) is tried first in one video's folder, as an
option that is off by default in the template. It moves into the template once the author approves
the result, or once the metric it targets improves (see `schedule-social-video`), and is then
applied to the videos still to be published.

## Recordings from the author arrive by Telegram

The author sends his own recordings (a hum, a voice take, a screen or phone video) as a message
to the Telegram bot; that is the channel he wants, so take them from there:

1. When a Telegram message carries an attachment (`attachment_file_id` in the message), call the
   telegram plugin's `download_attachment` with that id. The file lands in
   `~/.claude/channels/telegram/inbox/` under a generated name. Photos come already downloaded
   (`image_path`). The bot only sees messages sent to it while the session runs, and downloads up
   to 20 MB; for anything else, ask him to send it again to the bot (a long video as a video, which
   Telegram compresses), not to move it himself.
2. Copy it to where the project keeps it, with a descriptive name, and keep the original:
   - raw takes of an experiment: its repo's `recordings/` folder (`hum_cumple.m4a`,
     `letra_en.ogg`), as they came;
   - what a video plays: the video folder's `public/clips/` for audio, as mono 44.1 kHz WAV
     (`ffmpeg -i in.ogg -ac 1 -ar 44100 -c:a pcm_s16le public/clips/hum.wav`), and
     `public/footage/` for video, as H.264 at 30 fps
     (`ffmpeg -i in.mp4 -r 30 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac public/footage/listen.mp4`);
     trim to the part the scene uses (`-ss`/`-to`) and check the level with `npm run audio-qa`
     once it is in the timeline;
   - anything for the social hand-off folder (`~/Desktop/AGILabs-redes/`, e.g. voice samples in
     `muestras-voz/`) in its subfolder there.
3. Report the final path(s) in one line and carry on.

Never drive the Telegram app or web UI to fetch a file, and never ask him to move files, save them
somewhere or grant folder access: the bot download covers it.

## Where things go

- Source (timeline, settings, bespoke components, `script.md`, `factcheck.md`) is committed.
- `out/`, `public/audio/`, `public/music/`, `node_modules/` and every `.mp4`/`.wav` are not.
- `.env` holds the TTS key and is never committed or printed.
