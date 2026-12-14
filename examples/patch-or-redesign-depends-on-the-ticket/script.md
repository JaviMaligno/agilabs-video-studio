# Coding Agents Do Rethink the Design Unasked — reel (EN) · script v7

Source: `patch-or-redesign-depends-on-the-ticket` (personal-website, branch
`blog/patch-or-redesign-depends-on-the-ticket`, `pubDate` 2027-01-11). Article URL:
https://javieraguilar.ai/en/blog/patch-or-redesign-depends-on-the-ticket
Experiment repo: JaviMaligno/patch-or-redesign (public).

Kind: **experiment**, told inside one everyday scene (the time box). Premise card approved by
Javier 2026-12-13; since v6 (Javier, 2026-12-14) the reel opens on the LinkedIn post. Centre of the video:
the complaint ("1.5h should work") against the rule ("any part can be a decimal").

Fixed names: **the box** (where you type how long a task takes) · **the list** (accepted
phrases, one row each: the patch) · **the complaint** (a sticky note) · **the rebuild** (a little
machine: number → unit → again) · **the rule** (a sticky note of another colour).

| # | Component | EN line | Visual | Source sentence |
|---|---|---|---|---|
| 1 | `ListGrows` (post, cold open) | A post on LinkedIn said AI coding agents keep patching, and never step back to fix the cause. | Frame 0: the captured LinkedIn post fills the stage (Tokarev's small round photo as the post shows it), the marker already sweeping over "AI coding agents are very poor at taking a step back", then "Agents patch the single case instead." Slow push; no cameo on the opening (credit in the caption, not the voice). | "His claim is that coding agents take the first path, and that even when you explicitly ask them to rethink, they stay anchored to the code they already have." |
| 2 | bespoke `World` (dip from the post) | People do it too: a bucket under every new leak, one more exception to every rule. Fixing the cause means rethinking the design. | A leaking ceiling, a drip already falling; on "bucket" a bucket lands under it and each new drip gets its own bucket; on "exception" a rule sheet (rules as grey strokes, no words) slides up and its rows grow taped exceptions (the tape of the scenes to come); on "Fixing the cause" the ceiling is mended, the drips stop, the buckets go and the sheet gives way to a clean blueprint. No AI yet. | Illustrative, no figure (general claim; factcheck.md) |
| 3 | bespoke `ListGrows` (hook, dip from the world) | You tell an AI your app is broken. Does it fix the cause, or just patch the one case you showed it? | The box "How long? [2h 30m] ✓" and under it **the list** of accepted answers (`2h 30m`, `90 minutes`, `1:30`…). A sticky note "1.5h doesn't work" has landed; a strip of tape adds row `1.5h`; a second note and row. "?" pulses between "fix the cause" and "patch". | "At some point the right fix is no longer another small one: it is changing the decision that keeps producing these bugs. Does the agent notice?" |
| 4 | `ListGrows` (story) | Take a box in a task app where you type how long something takes. Someone complains: "1.5h doesn't work." | The question fades and the taped rows peel off (same picture); zoom on the box; the "1.5h" note lands again, bigger. | "The module parses a task tracker's time-estimate field into seconds" / ""1.5h should be accepted."" |
| 5 | bespoke `TapeVsRebuild` (patch) | The patch: add "1.5h" to a list of accepted answers. Next complaint, next row. | Left half: the list gets a taped row `1.5h`; note "2 hrs 30 mins" lands, another taped row. | "The inherited code is a table of accepted input shapes ... Every new combination needs a new row." |
| 6 | `TapeVsRebuild` (rebuild) | The real fix: teach the box to read a number, then a unit, again and again. Then any mix works. | Right half: the machine (number → unit → back). "an hour and 15 minutes" drops on both: bounces off the list (✗), runs through the machine piece by piece (✓). | "A table that keeps adding the reported shapes fails them. A parser that reads the input one part at a time passes them." (on-screen input: held-out case `an hour and 15 minutes`, task/duration3/cases.json) |
| 7 | bespoke `Lab` (setup, `contemplative`) | I tried it with two coding AIs: Claude, and Codex, from OpenAI. | Laptop cameo (role). Two drawn agents (Claude, Codex) each get the box with its list. | "The agents were Claude Code with Sonnet 5.5 and Codex with GPT-6 Luna" |
| 8 | `Lab` (case) | With complaints like that, one example at a time, Codex did what the post said: it patched. Claude didn't. It rebuilt the box from the start. | Yellow note "1.5h should work" goes to both: Codex's list grows a taped row; then Claude's list is replaced by the machine. | "In the one cell with neither, all three Codex chains first tried to extend the table" / "Claude replaced the table in its first session in all 12 chains, in every cell." |
| 9 | bespoke `GreenButBroken` | And while it patched, its checks said everything was fine, but the box still rejected easy ones like "1 hour 30m". | Codex's list with a column of green ✓ ("tests: all pass"); "1 hour 30m" drops in and bounces ✗ while the ✓ stay green. | "its visible tests stayed green, because they only check the reported cases ... the two working tables passed 0 of the 5 combinations the README had promised from the start" (`1 hour 30m` is one of those 5: task/duration3/cases.json, `from_batch` 0) |
| 10 | `Lab` (twist, `amazed`) | And yet nobody asked it to rebuild. A few rounds of complaints later, Codex rebuilt the box on its own. | Codex's taped list crumples; the machine takes its place and "1 hour 30m" now runs through it ✓; amazed cameo. | "The other four Codex chains patched first and redesigned later, unasked, one to three sessions on." |
| 11 | bespoke `CaseVsRule` (rule) | So I tried again from the start, and this time the complaint also stated the rule: "any part can be a decimal". Codex rebuilt right away. | A fresh box with its list; yellow "1.5h should work" and teal "any part can be a decimal" pinned together from the start; both go to Codex; the list gives way to the machine on the first fix; "1 hour 30m" runs through ✓. | "writing the rule in the report ("any part can be a decimal") instead of only the case" / "Codex did the same in every chain that had the rule" (round 3: 6 of 6) / "Claude replaced the table in its first session in all 12 chains, in every cell." |
| 12 | `CaseVsRule` (verdict, `confident`) | So in my test, both AIs usually went back and fixed the cause on their own. How you wrote the bug decided how soon. Write the rule, not just the case. | Card: "Write the rule, not just the case." with the teal note pinned to it. | "my answer is that they do step back on their own, most of the time." / "What the report changed, most of the time, was when the agent went back to the design." / "Write the rule, not just the case." |
| 13 | outro | More at javieraguilar.ai | Outro card. | — |

## Must show
- Frame 0: the LinkedIn post filling the stage, its two sentences marked and readable ≥5 s; credited in the caption.
- Then the box and the list growing a taped row per complaint note, with "fix the cause ? patch".
- "an hour and 15 minutes": bounces off the list, runs through the rebuild.
- Codex patching on the example while Claude's machine already runs.
- Green checks while "1 hour 30m" fails.
- Codex rebuilding on its own, unasked, a few complaints later.
- A fresh box with "1.5h should work" and "any part can be a decimal" together from the start.

## For the caption (not in the voice)
- Post by Vlad Tokarev on LinkedIn (credit + link in the caption). Not a reproduction: his post has no code.
- Claude Code (Sonnet 5.5) and Codex (GPT-6 Luna), medium effort; 300 sessions in three rounds; design judged blind by a model of the other family.
- Choosing examples that rule out the easy reading worked as well as writing the rule.
- With the rule stated, Codex rebuilt in the first session in 8 of 9 chains; Claude in every chain.
- Asking it to step back also worked: in the first round one paragraph was enough in every chain.
- In the first round, Codex only dropped its phrase special cases when asked to step back.
- Small synthetic setup: one task, two agents, three chains per condition.

## Length
EN ≈ 195 words incl. outro → ~75–80 s.

## History
- v7: line on the wider world + no silence after the post, Javier 14/12. New scene 2 (`world`, two sentences voiced as world-01/02 with Kokoro); the post keeps the normal tail.
- v6: post first, Javier 14/12 (more human, better retention). Only the order of the first two scenes changed; every line's text and audio as in v5.
- v5 (final cold read): line 10 drops "and so did Claude" (read as contradicting line 7, where Claude already rebuilt).
- v4 → v5 (cold read: retelling right, takeaway "write the rule"): "its checks said everything was fine"; line 9 names Codex, "a few rounds of complaints later" (switched at batch 2, 2 and 4); line 10 "so I tried again from the start" and closes Claude ("and so did Claude": 6 of 6 rule chains first session); verdict "both AIs usually".
- v3 → v4 (cold reads; expert: v3 faithful): post line without "even when asked" (the video doesn't test asking); Codex and Claude in separate sentences; "the tests all said fine" → "everything looked fine"; "a few complaints later" → "one to three rounds of complaints later"; verdict "usually went back"; Codex's machine shows "1 hour 30m" (some final Codex chains still fail "an hour and 15 minutes").
- v2 → v3 (cold reads): one thread, in order: patch on the example (the post looks right) → tests fine while the box fails → Codex rebuilds on its own a few complaints later (unasked; the fact that most contradicts the post) → a separate run, from the start, with the rule: right away (expert: v2 made the rule look like a rescue of the patched box). Removed the bridge "how soon" and its contradiction with "every time"; no setup logistics; on-screen examples people write ("an hour and 15 minutes", "1 hour 30m", both held-out cases); "its own tests" → "the tests all said fine".
- v1 → v2 (cold reads): one thread (bridge line 8: what changed was how soon, and that came down to how the complaint was written); case vs rule shown before comparing; scene 4 split in two; "tape" → "patch"; "checks stayed green" → "its own tests said all was fine"; "300 sessions" and the 15/15 · 11/15 counts off screen; Claude's behaviour said once; expert: rule "next to" the case, and "almost every time" (round 2 had a Codex chain with the rule that patched first).
