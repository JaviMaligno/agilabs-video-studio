# Three New Year's resolutions for anyone who uses AI — reel script (EN) · v15 (2026-12-04), final voice (Cartesia)

For Friday 1 January 2027, 18:00 (IG + FB). Concept video, vertical 1080x1920, EN only.
Built first as a Kokoro draft; since 2026-12-04 in the author's Cartesia voice (see "Final voice"). Voice:
Kokoro until the author approved the watched video, then Cartesia; default emotion `excited`, per-line
tones marked in the table. Nothing is uploaded or scheduled from a Kokoro cut.

**v13 (2026-12-03):** the narration is v12, word for word. One change on screen, to answer the cold viewer's
"say it is a list of three in the first second or not at all" without touching the spoken hook: from frame 0
a small tag of the stamp family, "3 AI HABITS FOR 2027" (with a party hat), stays on screen through rows 1–3;
row 4's stamp "HABIT 1 · CHECK THE GOOD NEWS TOO" then lands as the first of the three.

Author's brief (2026-12-03): "vamos con los tres propósitos, pero deberían ser aplicables por mucha
gente, aunque se basen en situaciones técnicas, tiene que ser algo general."
Author's changes (2026-12-03): on v9, habits to KEEP, conceptual only, habit two = another AI
reviews; on v11, habit one lands as a clearly legible stamp during the framing line and the same
stamp format repeats for the other two; habit three states the habit first and what you've been
told after; "from another company" instead of "maker"; the cover must represent the whole set.

Sources (personal-website, `src/content/blog/en/`), only in the fact-check and the caption:
- `the-instrument-fails-in-your-favour.md` (habit one; reel 28, ScaleStory)
- `three-judges-three-rankings.md` (habit two; reel 26, KitchenStory)
- `restart-vs-iterate.md` (habit three; reel 35, RestartStory)

## Premise card

1. **The question:** it's a new year: what should I do differently with the AI I chat with?
2. **The thread:** three habits, each landing as the same rubber stamp ("HABIT n · …") at the moment
   it is named; the three stamps together are the closing and the cover. Each habit keeps the
   picture approved in its own reel: the scale, the cook and a second cook, the tower.
3. **Frame 0:** Javier's avatar in a party hat, delighted on a scale reading −2.0 kg. It asks whether
   you weigh yourself again; it does not answer.
4. **The experiments:** they do not enter the voice (author's decision). No figures on screen.
5. **Two concrete examples on screen:** the scale −2.0 kg / +2.0 kg; the cards "10" (own dish) and
   "6" (second cook), illustrative props, not data.

## Fixed names

"habit", "the good news", "a different AI" / "second opinion", "fix" vs "start over / start fresh"
(one word each; never "patch", "regenerate" or "new chat").

## The stamp (new, one component for the three)

`HabitStamp`: a rubber stamp that slams down across the upper third of the frame, slightly rotated,
big condensed capitals in the brand accent, ink texture, two lines: "HABIT 1" small, the habit large.
Same size, place, angle and sound for the three; it stays to the end of its line and then shrinks
into a corner stack, so by habit three the viewer sees stamps 1 and 2 already collected.
- HABIT 1 · CHECK THE GOOD NEWS TOO
- HABIT 2 · GET A SECOND OPINION
- HABIT 3 · FIX BEFORE YOU RESTART

## Script

| # | Scene | Component (reused from) | EN line | Visual | Source sentence |
|---|---|---|---|---|---|
| 1 | Hook | `ScaleStory` mode `hook` (reel 28) + New Year dressing | New year, and your scale says you lost two kilos. Do you weigh yourself again? *(curious)* | Frame 0. Avatar (party hat) delighted on the scale "−2.0 kg"; small "2027"; confetti only in this scene. | approved narration of reel 28 (v2), metaphor for: "you stop looking when the number confirms." |
| 2 | Hook, turn | `ScaleStory` modes `believe` → `gained` | No. But if it says you gained two, you do. | Top view (feet): "+2.0 kg" in red, he steps off, steps on, pushes the scale to another tile. | "A result that matches your expectation ends the investigation ... A result that contradicts it starts an investigation" |
| 3 | The same with AI | `ScaleStory` modes `ai` → `other` | You do the same with AI: the answer you hoped for, you don't check. | Chat window: "Great plan ✓", he closes the laptop; then "This plan has a problem." and he types "Are you sure?". | same sentences as rows 1–2 (the article is about the author's measuring tools; the reel carries the mechanism over to a chat, as reel 28 does). The voice never says the AI flatters. |
| 4 | Habit 1 (stamp only) + what this is | `ScaleStory` mode `check` + **new** `HabitStamp` | That's the first of three AI habits I'm keeping this year. | He reopens the laptop on "Great plan ✓" and picks up the magnifier. The stamp slams down: **HABIT 1 · CHECK THE GOOD NEWS TOO**, and stays for the whole line (`min: 4`). | stamp: "Audit hardest where the result pleased you." |
| 5 | Habit 2 | `KitchenStory` mode `cooked` (reel 26) + a second cook from the cast + `HabitStamp` | Habit number two: have a different AI review the answer. | Robot cook (chef's hat + party hat) tastes its own dish and holds up a "10". A second cast robot, different colour and shape, walks in with a spoon. Stamp: **HABIT 2 · GET A SECOND OPINION**. | "Never use a judge from a family you're evaluating on a subjective dimension." |
| 6 | Habit 2, why | `KitchenStory` (`Robot`, `Dish`, cards of mode `boards`) | An AI is kind to its own work. A different one, from another company, isn't. | The first cook hugs its dish; the second tastes the same dish, thinks, holds up a "6"; the "10" droops. | "Every judge puts itself higher than the other two put it." (three models from three companies) |
| 7 | Habit 2, limit | `KitchenStory` (same pieces) + cameo `avatar-thinking.png` | It's still a second opinion, not a verdict. *(confident)* | Cards 10 and 6 side by side; the avatar looks at both, then tastes the dish himself. | "Three judges, three different orderings." / "On subjective dimensions, the honest move is not more judges." |
| 8 | Habit 3 | `RestartStory` mode `rescue` (reel 35) + `HabitStamp` | Habit number three: when the AI gets something wrong, tell it what's wrong and let it fix it. | The crooked tower of reel 35; the avatar points at the red block; only that block is lifted out and a new one slides in. Stamp: **HABIT 3 · FIX BEFORE YOU RESTART**. | "Default to iterate with visible tests — don't restart-by-default, and don't hide the feedback." |
| 9 | Habit 3, what you've been told | `RestartStory` mode `hook` (RESTART button, wrecking ball) | You've been told the opposite: wipe it, start fresh. | The big RESTART button; the wrecking ball swings in towards the mended tower. | "when a coding agent's attempt is going badly, don't keep patching the sinking ship — throw the attempt away and let it start fresh." |
| 10 | Habit 3, why | `RestartStory` (`Tower`, `WreckingBall`) | But starting over throws away what already worked. *(confident)* | The ball freezes in mid-air; the good blocks of the tower light up one by one; the ball retreats (`min: 4`). | "What hurts isn't the contaminated context — it's losing the working tree." / "nothing beats keeping the actual code." |
| 11 | Verdict | `HabitStamp` ×3 | Check the good news. Get a second opinion. Fix before you restart. Happy New Year! *(confident, speed 1.05; last sentence excited)* | The three stamps stacked as a New Year list headed "2027", each landing as it is spoken; fireworks; avatar and robot toast. | recap of rows 4, 5–7, 8–10 |
| 12 | Outro | outro card (avatar with party hat) | More at javieraguilar.ai | AGILabs badge, javieraguilar.ai. | — |

Every scene keeps at least 1.6 s of picture after its last word (TAIL 1.6, as reels 24–28).
No figure on screen: scale readings and the cards 10 / 6 are props of the pictures.

## As built (Kokoro draft, 2026-12-03)

Differences from the table above, after the stills and two reel-watcher passes:
- Row 1 (frame 0): the avatar, large, in a party hat, on the scale at −2.0 kg as one subject; the tag
  "3 AI HABITS FOR 2027" at the top; confetti. The chat card of reel 28's hook is not there (the AI is
  not named until row 3).
- Rows 1–4 are four places (bathroom wall, scale from above, chat, the stamp moment): each dips into
  the next; within the kitchen and within the tower the picture carries on.
- Row 3 shows only the good news ("Your plan to open a bar is great ✓", lid closed, "no second look");
  the bad-news half ("This plan has a problem." / "Are you sure?") is not in this cut.
- Row 4: the author (sceptical) at the desk under the stamp, the magnifier over the scale and the chat.
- Rows 5–7: the cooks wear chef's hats, no party hats (the kitchen has bunting); no third cook.
- Rows 9–10: the wrecking ball swings in from the left and freezes mid-swing next to the mended tower.
- Row 11: fireworks only under the stamps; the outro avatar has no hat.

## v14 (2026-12-04): the author's four changes after watching the Kokoro draft

His words: "al principio pasa demasiado tiempo en lo de la escala con un rato callao ... empezar por un frame
rápido de '3 AI habits for 2027' ... Con la bola me dan ganas de que lo destruya ... ese consejo solo es útil en
el caso de que estés atascado tras varias correcciones; a la primera nadie piensa en rehacerlo de nuevo."

Changed lines (everything else is v13, word for word):

| Row | Before | After |
|---|---|---|
| 8 | Habit number three: when the AI gets something wrong, tell it what's wrong and let it fix it. | Habit number three: when you're stuck after several fixes, don't wipe it all yet. Redo just the piece that's wrong. |
| 8, stamp | HABIT 3 · FIX BEFORE YOU RESTART | HABIT 3 · STUCK? REDO THE PIECE FIRST |
| 11 | Check the good news. Get a second opinion. Fix before you restart. Happy New Year! | Check the good news. Get a second opinion. Stuck? Redo the piece first. Happy New Year! |

Rows 9 and 10 keep their words ("You've been told the opposite: wipe it, start fresh." / "But starting over
throws away what already worked."). "Redo", not "fix": the expert's condition (see factcheck.md): on the jobs
where the AI was stuck, one more patch rescued none; throwing out just the bad piece and redoing it did.

Changed pictures:
- **Frame 0** is now a title card of the stamp family, "3 AI HABITS FOR 2027" (bunting, party hats, the three
  stamped icons of cover A: magnifier, spoon, red block), complete at frame 0, on for 0.9 s and whipped away in
  0.2 s; the hook is spoken over it from 0.1 s. The small tag stays at the top through rows 1–3.
- **Opening pace.** Row 2 no longer pushes the scale to another tile (off and back on before the line ends); row
  3 shows the question at once, the answer on "AI", and "no second look" on "don't". No stretch without voice is
  longer than the tail (about 1.15 s between lines). Row 4's line starts at 15.5 s (it was 19.5 s).
- **Row 8.** Three red crosses over the bad block (the failed tries) on "several fixes"; the author points on
  "Redo"; only that block is redone on "piece".
- **Rows 9–10.** The mended wall steps aside to the right. On the left, an identical stuck wall and the RESTART
  button: the button goes down on "wipe", the wrecking ball swings through and, from the frame it touches, the
  whole wall comes down, good blocks included. On "what already worked" the eleven blocks that were fine light
  up among the rubble; a tick lands on the mended wall, which is still standing in the last frame.

## v15 (2026-12-04): two lines, after the author watched v14

His words: "en el hábito 1 no llegas a decir el hábito, dices lo que evitar solo. La que termina en 'not a
verdict' queda muy a medias, di 'so use your judgement as a final decision' o algo así. Por lo demás ok."

| Row | Before | After |
|---|---|---|
| 4 | That's the first of three AI habits I'm keeping this year. | Habit number one: check the good news too. It's the first of three AI habits I'm keeping this year. |
| 7 | It's still a second opinion, not a verdict. | It's a second opinion, not a verdict: the final call is yours. |

The stamp "HABIT 1 · CHECK THE GOOD NEWS TOO" now lands on the spoken habit ("check"); the author tastes the
dish himself on "the final call is yours". Everything else is v14. Expert (2026-12-04): both lines pass,
neither overreaches; "not a verdict" is kept; "the final call is yours" says who decides, not that your
taste is more reliable.

## Final voice (2026-12-04)

The author approved the v15 Kokoro video; the narration is now his Cartesia voice (12 lines voiced once,
default emotion `excited`; `curious` on row 1, `confident` on rows 4, 7, 10 and 11). The Kokoro takes are
kept in `out/kokoro-audio-v15/`. The words are v15, unchanged. What changed with the new timings:
- Row 11 is voiced at speed 0.9 (it was 1.05) so its captions stay under 17 chars/s.
- Captions: a cue spoken faster than 17 chars/s shares the screen with its neighbour when both fit in two
  rows ("Habit number one: check the good news too."; "You've been told the opposite: wipe it, start
  fresh."). Display only.
- Marks re-pinned to the word timestamps: stamp 1 on "check"; the spoon reaches the mouth during "the final
  call is yours"; the ball starts on "wipe" and touches the wall as "wipe it" ends; the working blocks light
  up over "what already worked".

## Must show

- The scale −2.0 kg believed / +2.0 kg weighed again (reel 28), New Year dressing: party hats on
  the avatar and on the robot of the tower and the closing, bunting in the kitchen, "2027", confetti
  in the hook, fireworks in the verdict (never over the stamps).
- From frame 0 to the end of row 3, the tag "3 AI HABITS FOR 2027".
- The three stamps, same look and place, each clearly legible at phone size for at least 3 s; the
  three together at the end.
- The cook's own "10" and the second, visibly different cook's "6"; the avatar tasting himself.
- Only the bad block redone (three crosses over it first); on the other wall the robot hops onto RESTART,
  the wrecking ball touches and the whole wall comes down; the blocks that worked lit among the rubble; the
  mended wall still standing with a tick.
- No personal name anywhere; AGILabs badge and javieraguilar.ai only.

## Cover (must represent the whole set): two concepts for the sheet

- **A · The three stamps.** A paper New Year list headed "2027" with the three stamps as its three
  lines, inked but with the habit text of each covered by a party streamer except the icons
  (magnifier, tasting spoon, one red block); the avatar in a party hat holds the stamp over line
  three. Headline, two lines: "3 AI habits for 2027. / Which do you keep?"
- **B · The three objects.** One composition: the avatar in a party hat stands on the scale, a
  tasting spoon in one hand and the tower's single red block in the other, a cast robot in a party
  hat looking up at him. Headline, two lines: "A scale, a spoon, a block. / 3 AI habits for 2027?"
Both ask without answering and promise three. A reads faster at grid size; B is the stronger
drawing but depends on the headline to say "three".

## Alternatives for habit two (if the author finds it too strong), ranked

1. **Check that what it remembers about you is still true.** Picture: reel 23's pinned note
   (`PinnedNote`, `NoteTrue`, `MemoryStory`, in `examples/the-memory-that-was-true`): a note pointing
   at a door that is no longer there. Source (`the-memory-that-was-true.md`): "None was wrong when
   written. All three described a transitional state." / "a memory recording a stable fact ages
   well; one recording a situation in progress is born with an expiry date." Risk: the article
   audits a coding agent's memory files, not the memory feature of a chat app; it only applies to
   viewers whose AI keeps memories; "check" is the same verb as habit one.
2. **Before you trust a ranking, try the AI on your own task.** Picture: reel 27's `BenchStage`
   (the podium "number one… at what?"). Source (`benchmaxing.md`): "The problem arises when improving
   that score stops being a useful signal of improving what I need." / the METR study it cites
   ("allowing early-2025 AI tools increased completion time by 19%, although participants believed
   they had saved time"). Risk: it is a habit about choosing an AI, not about a conversation; the
   strongest evidence is other people's (METR, The Leaderboard Illusion), the author's own pilot is
   exploratory ("These tests do not turn it into a demonstration").
3. **Look where you paste: it won't tell you it's the wrong chat.** Picture: reel A1's `ChatStory`
   (the electricity bill and the pumpkin curry). Source (`that-was-for-another-chat.md`): "Not one
   reply contains anything like *"was this meant for this conversation?"*" Risk: narrow (24
   conversations read by hand), and it is a caution about the viewer's own slip more than a habit;
   reel A1 airs on 22/12, ten days earlier.
Not proposed: "ask it to show what it actually read" from `confident-about-unreadable-text.md`: that
article is about ciphered text and judges, not about files or images an assistant summarises, so
the habit would not trace to it.

## Caption notes (what left the voice)

- Habit one: across my three studies of 2026, every measuring tool I built broke at least once, and
  every break pointed toward the result I was expecting.
- Habit two: GPT-5.5, Grok-4.3 and Claude Sonnet 4.6 judged each other's answers blind (15 tasks,
  45 comparisons in both orders, 378 judgments). Each rated its own higher than the other two did;
  on taste the gap reached +30 to +48 percentage points, and on taste two judges agreed about as
  often as two coin flips. So: a different company, and a second opinion, not a verdict. If two AIs
  disagree: check what can be checked; on taste, look at what real readers do.
- Habit three: 29 real coding jobs, same number of tries; starting from scratch every time 69%,
  fixing its own work 86%. When starting over may win (not measured): a blank page, or a very long
  conversation.

## Length

EN = 136 words including the outro (counted from the table) → ~54 s at 2.5 w/s; with scene
tails and the stamp holds, estimated cut ≈ 60–65 s. `targetSeconds: 62`.

## Decisions and open points for the author

- Habit one has no spoken sentence of its own: the scale lines, the chat picture and the stamp
  carry it; the closing says it once ("Check the good news").
- Habits two and three are spoken ("Habit number two: …") with the stamp as reinforcement; the stamp
  uses the short form of the closing, so voice, stamp and recap say the same three phrases.
- "The third, you've been told to avoid" left the framing line; row 9 carries it.
- "Not a verdict" stays (expert: without it habit two would overreach, the second AI is not
  neutral either). "From another company" is the measured condition.
- "Fix before you restart" keeps the "before": the article "does not say Karpathy is wrong in
  general".
- "I'm keeping" is the only first-person anchor; "I've tested each of these" is not used.

## Cold reads (2026-12-03)

Twelve viewer rounds (v1–v12), five expert rounds (v1, v3, v8, v10, v12). See the hand-off report
for the last round's key sentences.
