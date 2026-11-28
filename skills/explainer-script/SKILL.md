---
name: explainer-script
description: Write the script for a short narrated explainer video of a blog article - hook, setup, experiment, finding, so-what and closing card - with a visual idea per scene mapped to an animation component, caption reading-speed limits and an optional parallel Spanish version. Use when drafting or revising what an article video says, before any scene is built.
---

# Explainer script

Work in the role set out in `article-video` (*The role: a pen and a napkin*): the friend with the
phone in their hand, the pen that keeps moving while you talk.

A script is a short list of scenes. Each scene has one or more narration lines and one visual.
It is written for a viewer scrolling with the sound off, so every line must also work as a
caption.

## Premise card, before any script

The angle is the expensive part to get wrong: arguing it over a v8 script, or over a video
already animated, costs hours. So before writing a single line, write a five-line card:

1. **The question** a non-technical viewer would ask, in their words.
2. **The everyday example** that shows it (one, start to finish).
3. **Frame 0**: what is on screen in the very first frame.
4. **The experiment**: whether it enters, and which part of the question it answers, or "it
   does not enter".
5. **Two concrete examples** that will appear on screen.

Run the card through `reel-viewer` (as five numbered lines) and show it to the author with the
viewer's retelling. The author approves it in one line, or changes it; only then write the script.
In a batch, show the cards of every reel at once.

## Length

- As long as the story needs, no fixed cap: most land between 45 and 90 s. A video that
  explains its point clearly at 80 s beats one cut to 60 s that loses the viewer. Cut lines
  that repeat or add nothing, never the story or the setup.
- Set `targetSeconds` in `src/settings.ts` to the length the script actually needs; lint only
  warns when the cut drifts ±20 % from it.
- The cloned voice reads about 2.5 EN words per second plus pauses: count the words to
  estimate. Spanish runs about 15-20 % longer for the same content.

## Pick the kind of reel first

There is no single mould. Before writing a line, decide what this reel is, from what made the
article worth writing:

- **Experiment**, told as research: "I tried it, here is what happened". Fine when the setup can be
  shown as something that happens (a cart that crashes, a note that gets passed on). It follows
  "Structure" below.
- **Concept**: a question or a phenomenon, explained without the experiment. Often the best fit
  when the article's experiment tests something next to the question that hooks people: then the
  experiment lives in the caption and the article, never shoehorned into the narration. It follows
  "Concept videos" further down and shares everything else (voice, captions, visuals, cold read,
  script format).
- **Everyday**, **curiosity**, **history**, **what's coming**: the same toolkit, a different promise.

`article-video` makes this choice first. The test is not "is it understood?" but "would I want to
watch it?". Rules taken from one reel (add a story, remove the numbers, open with a question) are
checked against the reels that did well before they are applied to the next; none applies
everywhere.

## Structure (experiment video)

1. **Hook, within the first 3 s.** The surprising finding or a concrete question. Never "In
   this video...", "Today I want to talk about...", or a greeting. Intro card.
   - **An opening only opens.** The first line raises the question and stops there; if the second
     line already gives the answer away, the opening has closed itself. Curious phrasing ("What
     happens when…?", "Can an AI…?") over sweeping claims ("Everyone worries that…").
   - **Keep the hook's promise.** The rest of the video answers the question the hook asked. A hook
     about one problem and a body about another is bait-and-switch, however well each half is made.
   - **When the idea comes from someone else** (a post, a tweet, a talk), show their post on screen
     and credit them in the caption; the voice says "a post on LinkedIn asked…", not their name.
2. **The story, right after the hook (~10 s, two or three lines).** The viewer's story, told in
   plain words: a situation they recognise from their own work or life, what goes wrong in it,
   and why it matters to them. The author's own case enters when it is the example that makes
   the viewer's situation concrete. No scripts, conditions, models or numbers yet. A viewer who never read
   the article must know what the video is about before anything technical appears; without
   this, the rest of the video is lost on them, however good it is. Spending ten seconds here is
   always worth it: cut later content before cutting the story.
3. **Setup.** What was being tested and why it matters, in one or two lines.
4. **The experiment in one picture.** The mechanism or design as one visual (a flow, a
   comparison). One idea, not the whole method section.
5. **The finding, with what makes it a finding.** Its size or its contrast, said the way you
   would explain it to a colleague. On screen and in the source sentence, the number as the
   article writes it.
6. **So what.** What the finding means for someone building with it, no stronger than the
   article claims.
7. **Outro card line:** "More at javieraguilar.ai" (ES: "Más en javieraguilar.ai").

## Concept videos

A concept video explains an idea that one or more articles lead to. It does not tell an
experiment: the viewer leaves with a way of thinking, not with a result.

1. **Hook, within the first 3 s:** the idea as a surprising claim or a question ("An AI agent
   forgets the way you do. It just has more places to do it in.").
2. **One everyday example, start to finish.** Pick one concrete situation (a message the agent
   must keep) and follow it through every part of the idea. Parts with no common thread lose
   the viewer; a part the example cannot pass through gets one line or leaves the video.
3. **The parts of the idea, one scene each.** Each part gets its human or everyday counterpart
   and what goes wrong with it, shown as something that happens to the example.
4. **Evidence in one line per part, at most** ("In my test, the summary kept the message").
   Say once, early, what the test is, in one plain sentence, so "in my test" means something.
   Keep the articles' scope words. Contrasting numbers go on screen, with what they count; the
   voice says at most one per scene. Never explain how the test was built.
5. **Verdict:** what the parts add up to and what to do with it, no stronger than the articles.
6. **Outro card line**, as in the experiment format.

Analogies must hold where it matters: say "a bit like yours" when the mechanism differs (a
context window is not human working memory). Give the reel-expert a factual summary of every
article the video draws on, and ask it to check the analogies as well as the numbers. Length
follows the story: about 80 s to 2 min for a short.

## Long format (YouTube)

A long video (landscape, ~5-10 min) is its own format, not a stretched short: the audience
chose to sit through minutes, the intent is to explain a concept well, and the shorts' rules are
inspiration, not a template. Same premise card and cold reads, plus:

- **The concept is the subject; the experiment is a tool.** Follow one everyday example the viewer
  has lived (a correction their AI forgot, a new chat that knows nothing) from the first frame to
  the verdict. The real experiment can be recast as that example, or as a thought experiment: its
  results enter as short "in my tests…" lines, and its numbers are never transferred to the
  example. A video that walks through the experiment's own setup (the warehouse, the arms) loses
  the viewer, however good it is.
- **Tie each concept to something the viewer sees** in the products they use ("compacting
  conversation", "search past chats", the app's "memory"), and say how close the analogy is. The
  cold-read expert checks those analogies as well as the numbers.
- **Chapters, one idea each.** Each opens with a chapter card ("2 · The desk", `chapter` on its
  first scene) and the same titles, in the same order, become the YouTube chapters in the
  description (`npm run deliver` writes them). At least three, each at least 10 s.
- **Cold open with an open loop.** Frame 0 is the viewer's problem already happening; plant a
  question you do not answer ("the one that sounds safest did the worst") and pay it off in a
  named chapter. Do not give away the verdict in the hook.
- **End every chapter on a new question or a surprise**, so the next chapter has a reason to be
  watched.
- **At most two spoken figures per chapter**, each with what it counts ("one decision in six
  hundred", not "one in six hundred"). The rest go on screen.
- **Five fixed names** for the recurring concepts, chosen once and never swapped for synonyms
  ("the summary", never "the gist" or "the notes" for the same thing). List them at the top of
  the script; on screen they are the same labels.
- **The recipe or verdict on screen**, built item by item as it is spoken, and a practical step
  the viewer can take today.
- **The author's voice keeps its authority.** No disclaimers that undercut the author's own
  experience ("I didn't test the apps"); a hedge belongs to a claim the data does not carry, said
  once.
- **Length from the voice.** The cloned voice reads about 2.9 EN words per second at speed 1
  (house standard, never slowed): ~1000 words is about 5.5 min with chapter cards. Set
  `targetSeconds` from the first TTS pass.
- **The title is designed with the thumbnail, as a pair.** On YouTube the title and the
  thumbnail decide the click together, so they are written together, never the article's title
  pasted in. Offer three candidates next to the chosen thumbnail and let the author pick:
  - **Complement, don't repeat.** The thumbnail asks the question in 3-5 words; the title adds
    what it leaves out (who, the stakes, the twist). The same words twice waste the pair.
  - **The searched name first.** Put the term people type (Navier–Stokes, Riemann hypothesis,
    the model's name) in the first half; YouTube search and suggestions read it from there.
  - **Short enough to survive.** At most ~60 characters, so the end is not cut in the feed.
  - **Honest curiosity.** Point at the video's real surprise ("Here's what actually broke");
    never a claim the video itself takes back (if the video says "not in real water", the title
    cannot say water went infinitely fast).
  - Write the chosen title on the first line of `out/youtube-description-<voice>.txt` (the
    author pastes title and description together). A title can be changed after upload; the
    thumbnail and title are the first things to revisit when a video's click-through is low.
- **The thumbnail sells the concept, not the example.** 1280x720, a full-bleed Codex
  illustration with one focal point and a 3-5 word headline set in code (honest clickbait: "Your
  AI has 5 memories."), saved as `cover/thumbnail-<voice>.png`; `npm run deliver` uses it
  instead of a frame. Offer two or three finished candidates, opened side by side.
- **The description links everything the narration names.** Every person, concept, paper,
  repo or news item the voice mentions gets a link, grouped by chapter in the order it comes up,
  after a two-or-three-sentence hook, the article link (`SETTINGS.articleUrl`) and the chapter
  list. `npm run deliver` writes the skeleton to `out/youtube-description-<voice>.draft.txt` with
  the names it hears per chapter; that list is a hint, so read each chapter's narration for the
  concepts too (a "zeta function", a "finite field"). Start from the article's own links; add
  Wikipedia or the official page for what only the video says. Check every URL answers (a 403
  from a news site is usually a bot block, not a dead link). What the video does not name goes in
  a last "More context" block, if anywhere. Save the result as
  `out/youtube-description-<voice>.txt`; deliver warns when its chapters no longer match the render.
  **YouTube caps the description at 5,000 characters** and rejects `<` and `>` in it. Its count
  runs above a local one (a description of ~4,160 characters by a local count was refused as over
  5,000), so deliver warns from 4,000 and on any angle bracket. A long video with a link per concept gets there fast: keep every distinct link and cut
  the prose instead (a two-sentence hook, short link labels, a one-line closing note), and never
  list a source twice (the same statement under two chapters, the announcement in "Sources" and
  again later). Aim for about 3,500 characters so later additions still fit.

- **Leave room for the end screen.** YouTube's end screen (a next-video box and a subscribe
  circle the author places in Studio) covers the last 5-20 s, so the long cut ends with a silent
  tail of 15-20 s after the last line's ending, designed for it instead of a centred credits card
  the boxes would hide. While the channel has few videos: the last story picture stays, dimmed,
  the author's avatar points at the free side, and the site and credits move to a low band; the
  upper right (about 720x400 px) and a circle under it stay free of text and key drawing. Once
  there are three or more videos: a dark card with the avatar and "Keep watching" on the left and
  two video boxes plus the subscribe circle on the right ("next video" and YouTube's "best for
  viewer"). No spoken line in the tail. Check the last frame with the boxes drawn on top before
  the final render; YouTube does not let you swap the file of an uploaded video, so this cannot be
  fixed after upload.

## Voice

- First person, as the article is written: "I gave the planner...", "What I found...".
- Claims as nuanced as the article. Keep its hedges ("on these runs", "in this setup").
- Short spoken sentences. One idea per line. No jargon the article does not explain.
- **Numbers in the voice.** Say them the way you would explaining the result to a colleague:
  naturally, as part of the sentence. The only thing to avoid is reading a table aloud.
- **Clarity beats brevity.** The viewer must understand what was tested before hearing the
  result. If the setup needs another scene to make sense, add it; labels
  scattered over the visual are not an explanation.
- **Key points, loud and clear.** Each key point (what is being tested, what makes the subject
  different, the verdict) gets its own spoken sentence and its own unmistakable on-screen
  moment: a card, a stamp, a big line. The closing must say plainly what the result means
  (good, bad, or "only sometimes"), as the article concludes it.

## What each line carries

The viewer is the protagonist and the author is the guide who has tried something for them. Each
line moves the viewer one step toward the verdict:

- **What was done and what it showed.** The video tells the experiment that happened; the scope
  of the claim comes from the article's own hedges ("on these runs").
- **The weight on the evidence for the verdict.** The strongest result gets the clearest moment;
  the nuance the article keeps is said once, as the article says it.
- **One thread.** Every scene serves the thesis; a detail that opens a second topic stays in the
  article.
- **A bridge before an everyday example.** A short line announces the switch ("Think of a
  delivery."), so the example arrives as a step of the argument.
- **A closing that lands.** The last line before the outro states the verdict in a full sentence
  that sounds like an ending.
- **Lists said the way a person speaks.** Items in an enumeration open with different words.

Text drawn on the stage needs time to be read: about 3.5 words per second plus a second to take in
the stage. `npm run lint` checks it for the library components; for a bespoke component with its
own text, check it in the stills.

## Captions

- Captions are burned in from the narration text, at most two rows of ~32 characters.
- **At most 17 characters per second** on screen (`npm run lint` checks it). A line that reads
  too fast needs fewer words, not a faster voice.
- Write numbers in the caption as the article does. If the TTS should say them differently,
  give the line a spoken form (see the `narration` skill); never change the caption for it.
- Avoid long URLs and code identifiers in narration; they wrap badly and read worse.

## EN and ES

- AGILabs videos are in English by default; don't ask the language again unless the request
  or an existing cut calls for another.
- Write the EN/ES pair together, line by line, so both cuts stay in step. ES is optional: leave
  the ES text empty while a video is EN-only.
- The ES line says the same thing, not a word-for-word translation; keep it as short as EN.

## Visual per scene

Every scene gets a visual idea, mapped to a component from the library (see
`explainer-animation`):

| Visual idea | Component |
|---|---|
| One headline figure counting up | `Counter` |
| Two to five values side by side | `BarCompare` |
| A pipeline, a hand-off, a broken link | `FlowDiagram` |
| The sentence the article hangs on | `KeyQuote` |
| Two to four figures at once | `StatGrid` |
| Hook and close | intro / outro cards |

If no component fits, flag the scene **"bespoke"** with a one-line description of the
animation. Avoid a video that is only text on a gradient: each article gets at least one
visual that shows its mechanism. The catalogue is a toolkit, not a limit: decide first what the
viewer should see happen, then pick the implementation.

**A continuous story.** When the video follows one character or object through the idea, fix
the recurring character, the setting, what changes and how the next action reveals the change,
and keep them across scenes. Test it with the narration hidden: the mechanism should still be
followable; captions should not carry the whole explanation.

**Metaphors.** A visual metaphor can make an invisible process visible (a sleeping explorer
and a dream replay for offline memory review). Narrate or label it as a metaphor when viewers
could take it for what the experiment literally did. Each subject needs its own visual
language; one video's metaphor is not a template for the next.

**Draw it, don't letter it.** When a scene shows people, models, agents, objects or places as
initials, labels or plain text boxes, propose the drawing instead: a caricature for each person
(not a circle with "A"), a small illustration for each object, a stylised terminal rather than a
literal screenshot. Keep text for numbers, quotes and the question on screen. Flag each one in the
script ("Ana, Bea, Carlos, Diego as caricatures") so the assets get made before the build.

**Tone per line (optional).** The narration is voiced `excited` by default. Where a line
reads better in another register, mark it in the script with its emotion: a question
`curious`, a plain statement of method `contemplative` or `confident`, a doubt `skeptical`, a
reveal `amazed` or `surprised`, the verdict `confident` (speed 1.05). A handful per video, on the
lines that carry the change of mood; the rest keep the default (see `narration`).

**Author cameos (optional).** When the video has an author avatar (see `explainer-animation`),
mark 2-3 moments for it in the script: a *role* cameo where the narration says what the author
did ("I trained…", "I labelled…"), or a *reaction* at a reveal (amazed), a failure or dubious
claim (sceptical), a self-deprecating line (laughing). Vary the poses and the moments between
videos; the same formula every time stops reading as personal.

## Cold read before the author sees it

Every draft and every rewrite of a script goes through two subagents in parallel before it is
shown to the author, and the author sees the script already fixed, with a one-paragraph summary of
what they said:

- `reel-viewer`: a generic Reels viewer. Give it **only** the numbered narration with the visuals
  in brackets. It returns its retelling, the lines it lost, the obvious questions, the line where
  it would scroll away, whether anything surprised it, and its best line.
- `reel-expert`: an expert in the field. Give it the script **and the path to the source** (the
  article, plus the paper or result files when there are any). It reads the source itself: a summary
  written by the script's author can carry the same mistake as the script. If it cannot open the
  source, fix that (or use a general agent with read access in the same role) rather than reviewing
  in its place. It flags only errors that change the conclusion; narrative rounding is fine.

**A retelling is not understanding.** A viewer that repeats a line back ("it is expensive because
it crosses between rooms") may only be echoing the wording; the author then watches the video and
understands nothing. Whenever a passage explains a mechanism (why something costs, why a step
works, what an operation means), the cold read has to prove understanding, not agreement:

- **Context, not an excerpt.** Give the viewer the narration from the start of the video up to the
  passage, inline in the prompt (`reel-viewer` has no tools: a file path reaches it as nothing).
  Never an excerpt with a summary of what came before, and never your own explanation of it.
- **Transfer questions.** Ask about a case the script does not state literally, whose answer only
  follows if the mechanism was understood (the other kind of line, the other way of splitting, the
  opposite input). Keep the right answers to yourself and grade them.
- **Own words.** Ask it to explain the mechanism to a friend without reusing the script's phrasing.
- **Facts vs steps.** Ask it to separate the facts it took on trust (a result, a number, "this
  identity exists") from the steps of the reasoning it could not follow. A video never unpacks the
  whole paper: facts on trust are fine. The question is "assuming what is said is true, does the
  argument follow?", and the main steps have to be shown well enough that trusting them is not a
  black box.
- **"No lo sé" is the useful answer.** Tell it so: a lucky guess hides the gap.

The passage passes when the transfer answers are right for the video's reasons and every main step
of the argument is followable. An answer that restates the line, a wrong transfer, or a main step
the viewer could not follow (as opposed to a fact it took on trust) means the passage fails:
rewrite and ask a fresh viewer, not the same one.

**New text in an approved video** (a line you write after the author approved the cut) goes
through this read and then to the author, in writing, before any Cartesia call or render: voicing
an explanation nobody has checked spends the voice budget on text that may not survive.

Read them as signals, not votes: one viewer run varies. Iterate until the viewer stays to the end
(or close) and names something non-obvious as its takeaway. Lessons that came out of these reads:

- **A friendly hook over a technical body does not hold.** The whole video tells one everyday
  story from hook to verdict; the real context (agents, code) can be named once.
- **Do not simplify the finding away.** If the plain version becomes obvious ("the map had no
  fence, so the robot hit the fence"), the script has lost what was surprising. Keep the
  non-obvious part and put it early.
- **Words that draw a picture beat software words**: "the rules of a game", "played games",
  "every move matched" rather than "checks", "tests", "spec", "world model", "planner".
- **Pace is fixed.** Voice speed is a house standard; when a script runs fast, cut words, never
  slow the voice. Leave room for the last on-screen text of a scene to be read.
- **Answer the obvious question in the script** (why does the robot go straight? against whom did
  it lose?) before the viewer asks it.
- **Real examples beat invented ones**, but pick one that reads as an error: an AI "correcting" a
  message with a true fact reads as clever unless the script says what it broke.

- **Keep what is surprising, and say it early.** Find the one non-obvious result before writing
  a line ("the big models kept the message, the small ones broke it, one by cutting the why, one
  by losing the who"). If the cold-read viewer "saw it coming", the script lost it.
- **Fair comparisons.** If the lineup is unbalanced (two models from one company, one from the
  other), balance it before telling it, or the story becomes a brand fight it is not.
- **Name the models** by their real names, and once say which is big and which is small; viewers
  trust names and get lost in "the big one".
- **One example, start to finish.** A second example that appears out of nowhere ("the key under
  the flowerpot" in a video about a dinner message) loses the viewer. Totals go on screen, not in
  the voice ("18 chains per AI" as a caption, "I ran it many times" spoken).
- **Real examples or none.** When the script shows examples of something (invented words, wrong
  answers), they come from a real source: the cited post, the experiment's outputs, the author's own
  material. If the source is not public, draw the slot empty (blank chips, grey bars) rather than
  writing plausible fakes. Small counts found on the way are reported as they are, even when they
  cut against the story; they go in the caption or nowhere, not inflated in the voice.
- **Show one of everything you name.** Every test, task or failure the script names ("a general
  knowledge quiz", "following instructions", "commands it had never seen") gets one concrete,
  real instance on screen or in the voice: a question from the benchmark, an instruction from the
  test set, the command and what it prints. Gather two or three per item from the data (the
  experiment's repo, the public benchmark files) before the v1, and pick the ones that read without
  context. A cold reader asking "like what?" or "give me an example" means one is missing; answer
  it with the instance, not with new wording. An illustrative example that was not in the test
  (a made-up instruction) is not shown as if it were.
- **The viewer can try it.** A concept reel can close by telling the viewer how to test the idea
  themselves today, as long as the test is one they can actually run.
- **Agreed wording stays.** Once the author has agreed a line, it is not rephrased in passing; a
  change is proposed explicitly, with its reason.
- **When an AI's "fix" is factually right** (red wine has sulphites too), the script says what it
  broke ("nobody asked it to decide, and the instruction was gone"), or viewers side with the AI.

## Script format

Write `script.md` as a table, one row per narration line:

| Scene | Component | EN line | ES line | Visual | Source sentence |
|---|---|---|---|---|---|

- "Source sentence" quotes the article for every number and every claim in the line.
- Under the table, a **Must show** list: each thing the author asked to see, in their words. The
  stills check confirms each one with its timestamp before delivery.
- End with the word count (EN) and the estimated length.
- **Cold-viewer check before presenting:** read only the first ~15 s of narration as someone
  who has never seen the article. Can they say, in one sentence, what real situation this is
  about? If not, the story is missing: add it, even if the video gets longer.
- Present the route overview (hook, cold-viewer line, verdict, Must show) and carry on building;
  the author reviews the finished video.
