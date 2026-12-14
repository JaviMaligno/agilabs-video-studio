# Fact check — patch-or-redesign reel (EN)

Source article: `personal-website/src/content/blog/en/patch-or-redesign-depends-on-the-ticket.md`
(quoted below as **A**, with its line number). Task data: `JaviMaligno/patch-or-redesign`,
`task/duration3/cases.json` (quoted as **C**, with its JSON path).

No measured count appears on screen or in the voice (no 300 sessions, no 15/15, 11/15, 6/6).

## Spoken claims

| Scene | Claim | Source |
|---|---|---|
| post | A LinkedIn post said agents keep patching and never step back to fix the cause | A:13 "agents add one special case per bug and never step back to change the decision that causes them"; A:30 "[argued on LinkedIn](https://lnkd.in/p/eszifKxn)" |
| world | People patch too (a bucket under every new leak, one more exception to every rule); fixing the cause means rethinking the design | Illustrative, no figure: a general claim about people, not from the experiment and not in the article's data. Frames the article's question (A:28 "it is changing the decision that keeps producing these bugs") before any AI appears. |
| hook | An AI told the app is broken may fix the cause or patch the one case | A:28 "At some point the right fix is no longer another small one: it is changing the decision that keeps producing these bugs. Does the agent notice?" |
| story | A box where you type how long something takes; complaint "1.5h doesn't work" | A:28 "`1.5h` should be accepted."; the task is a time-estimate parser (A:13 "a parser with inherited code") |
| patch | The patch adds "1.5h" to a list of accepted answers; next complaint, next row | A:13 "inherited code built as a table of accepted input shapes"; A:42 "A table that keeps adding the reported shapes" |
| rebuild | The real fix reads a number, then a unit, again and again; then any mix works | A:42 "A parser that reads the input one part at a time passes them." |
| setup | Two coding AIs: Claude, and Codex from OpenAI | A:75 "Claude Code with Sonnet 5.5 and Codex with GPT-6 Luna" |
| case | With one-example complaints Codex patched; Claude rebuilt from the start | A:159 "Claude replaced the table in its first session in all 12 chains" / "In the one cell with neither, all three Codex chains first tried to extend the table" |
| green | While it patched, its checks said all was fine but the box rejected easy inputs like "1 hour 30m" | A:161 "its visible tests stayed green, because they only check the reported cases ... the two working tables passed 0 of the 5 combinations the README had promised from the start"; "1 hour 30m" is one of them: C `/heldout[3]` (`classes: ['LAT']`, `from_batch: 0`) |
| twist | Nobody asked it to rebuild; a few rounds later Codex rebuilt on its own | A:15 "Nobody asked them to redesign ... replaced it on its own one to three sessions later"; A:34 "patched first and redesigned later, unasked, one to three sessions on" |
| rule | Tried again from the start with the rule "any part can be a decimal"; Codex rebuilt right away | A:17 "writing the rule in the report ("any part can be a decimal") instead of only the case"; A:159 "Codex did the same in every chain that had the rule" |
| verdict | In my test both usually went back and fixed the cause on their own; how the bug was written decided how soon; write the rule, not just the case | A:34 "they do step back on their own, most of the time ... What the report changed, most of the time, was when"; A:175 "Write the rule, not just the case." |

## On-screen inputs

| Text on screen | Where | Source |
|---|---|---|
| `1.5h` (complaint note, taped row) | hook, story, patch, case, rule | C `/visible[0]` batch 1, class DEC |
| `10 mins` (second hook note) | hook, post | C `/visible[5]` batch 2, class ABB |
| `2 hrs` (twist note, taped row) | twist | C `/visible[4]` batch 2, class ABB |
| `1h and 30m` (twist note, taped row) | twist | C `/visible[9]` batch 3, class SEP |
| `2 hrs 30 mins` (second complaint in the patch scene) | patch, rebuild | A:28 "`2 hrs 30 mins` should be accepted." (the article's own example; not a task report) |
| `an hour and 15 minutes` (bounces off the list, runs through the machine) | rebuild only | C `/heldout[18]`, classes ART+SEP, held out (nobody reported it) |
| `1 hour 30m` (rejected while tests pass; read by Codex's machine) | green, twist, rule | C `/heldout[3]`, class LAT, `from_batch: 0` (promised by the README) |
| `1.5h` read by Claude's machine | case | C `/visible[0]` |
| List rows `45s`, `1:30` | hook, story, Lab | C `/initial[2]`, `/initial[10]` (accepted by the inherited table) |
| List rows `2h 30m`, `90 minutes` | hook, story, Lab | Illustrative rows from the approved script (scene 1 visual); the inherited table accepts the same kinds of shape (`1h 30m`, `1 hour 30 minutes`, `30m`: C `/initial`) |
| "any part can be a decimal" (teal note) | rule, verdict | A:17 |
| "tests: all pass" | green | A:161 "its visible tests stayed green" |
| "Write the rule, not just the case." | verdict | A:175 |
| LinkedIn post (capture) | post | https://lnkd.in/p/eszifKxn, captured logged out; highlights "AI coding agents are very poor at taking a step back" and "Agents patch the single case instead." are the post's own words |

## Simplifications (deliberate, approved in the script)

- The task app box and its "How long?" label dramatise the time-estimate parser of the task.
- Claude's rebuild is shown in the first complaint (A:159: first session, all chains); the twist
  compresses "one to three sessions on" into "a few rounds of complaints later".
- In the rule scene only Codex is shown; Claude already rebuilt without the rule (scene 7).
