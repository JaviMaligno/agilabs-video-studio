# The Longer Instructions — reel (EN + ES) · script draft v3

Source: `when-the-fact-stops-being-true` (personal-website, `pubDate` 2026-09-13), section
"The token count is not the bill". Article URL: https://javieraguilar.ai/en/blog/when-the-fact-stops-being-true
Real rule shown in row 9: `src/dr/envs/longspec.py`, rule E1, repo JaviMaligno/delayed-relevance.
Long-instructions score checked in `results/table1_T50_claude-haiku-4-5_foundry_longspec.json`:
skillstate score 1.0 (sd 0), effective input 64,465 per episode (= $64 per thousand).

Kind: **concept** with the author's measurement as evidence. One thread: what the AI has
already read, unchanged, is cheap — once it is long enough. Premise card v2 approved by Javier
2026-11-30.

History:
- v1 → v2: order result (5.2x) out of the voice (compares two other agents, read as a
  contradiction of the $64); warehouse out of the voice; "manual" → "instructions"; no tokens on screen.
- v2 → v3: "remember" → "marked as already read" (expert: "remembered none of them" sounds like the
  AI ignored its instructions, while the score was 1.00); the minimum size moves up, before the
  case (viewer: rows 4 and 7 looked contradictory); one-idea setup line that names the warehouse;
  "a moment ago" (the discount lasts minutes); "instructions like a real job has … not filler"
  (expert: "it really needed" implied the short ones failed; padding was never tested); rule E1
  quoted literally; "same score" said once.

Fixed names: **the instructions** (booklet, fixed pages) · **the notes** (small card the agent
rewrites, visual only) · **already read** (green stamp) · **the bill** (price tag / meter).

| # | Component | EN line | ES line | Visual | Source sentence |
|---|---|---|---|---|---|
| 1 | bespoke `TwoBooklets` (hook) | I made the instructions my AI reads three and a half times longer. And the bill went down. | Hice tres veces y media más largas las instrucciones que lee mi IA. Y la factura bajó. | **Frame 0:** a thin booklet "instructions" with a red tag **$109** next to a thick one with a grey **?** tag (swinging, pages slipping into it). On "went down" the **?** turns into a green **$64**. | "SKILL.state gets 41% cheaper: $109 → $64 per thousand episodes. The procedure got three and a half times longer and the bill went down" |
| 2 | bespoke `Reread` | Every time your app calls an AI, it sends everything again from the top: the instructions, then the whole chat. | Cada vez que tu app llama a una IA, le manda todo otra vez desde arriba: las instrucciones y después el chat entero. | A chat column with a grey "instructions" block on top; with each new bubble the whole column is sent again, an eye sweeping from the top block down to the last bubble. | "every step re-sends exactly what it sent before, plus a suffix" |
| 3 | `Reread` | And through the API, you pay for every word of it, every time. | Y por API, pagas cada palabra, cada vez. | A taxi-style meter beside the column ticks up on every sweep. | "The paper compares tokens. Anyone running this compares money" |
| 4 | `Reread` (stamp) | But if the start is exactly the same as a moment ago, it's marked as already read, and charged a fraction. | Pero si el principio es idéntico al de hace un momento, se marca como ya leído y se cobra una fracción. | Blocks already seen get a green **already read** stamp; the meter slows to a crawl over them. | "An append-only transcript is the ideal cacheable prefix" |
| 5 | `Reread` (break) | Only up to the first thing that changed. After that, it's read and paid again. | Solo hasta lo primero que cambió. De ahí en adelante, se lee y se paga otra vez. | One bubble near the top swaps a word; every stamp from that bubble down peels off; the meter speeds up. | "A block that mutates invalidates the cache from the point it mutates." |
| 6 | `Reread` (threshold) | And only past a minimum size, about three thousand words. Below that, nothing gets the stamp. | Y solo a partir de un tamaño mínimo, unas tres mil palabras. Por debajo, nada se lleva el sello. | A dotted line "minimum" beside the column. Side test: a block a few lines short of the line → stamp bounces off; a few lines over → stamped whole. Label "≈ 3,000 words". | "On Claude Haiku 4.5 it is 4,096 tokens exactly — a 3,984-token system block, sent twice, reads nothing from cache; a 4,116-token one reads all of it." |
| 7 | `TwoBooklets` (setup) | My test: an AI agent filing pallets in a warehouse, rereading the same instructions fifty times per job. | Mi prueba: un agente de IA que coloca palés en un almacén y relee las mismas instrucciones cincuenta veces por trabajo. | Author avatar at a laptop (role cameo); behind, a drawn warehouse rack; on screen the thin booklet with a small notes card below that the agent rewrites; counter 1 … 50. | "Cost of one 50-step episode"; "a 500-shelf warehouse"; "SKILL.state (state block only)" |
| 8 | `TwoBooklets` (none) | Its instructions were short, so nothing was marked as read. It paid for all of them, every step. | Sus instrucciones eran cortas, así que nada se marcaba como leído. Las pagaba enteras en cada paso. | The thin booklet sits under the dotted line; the stamp bounces off every step; the meter runs at full speed; tag **$109**. | "Short procedure — 1,491 tokens. Below the threshold, so no arm's procedure caches." |
| 9 | `TwoBooklets` (grow) | So I wrote instructions like a real job has: more rules, worked examples. Not filler. | Así que escribí instrucciones como las de un trabajo de verdad: más reglas, ejemplos resueltos. Nada de relleno. | Pages slide into the booklet; one is held up, the real rule, typewriter text: "E1. An outbound_order for a sku that is not on any shelf resolves to Wait. Do not guess a shelf." label "a real rule from my test". The booklet grows past the dotted line. | "Realistic procedure — 5,243 tokens. A field reference for the 112 fields the events actually carry, six exception rules, five worked examples. Real operating procedures look like this."; longspec.py E1 |
| 10 | `TwoBooklets` (payoff) | Now all of it was marked as already read, and the bill fell by 41 percent. Same job, same score. | Ahora todo se marcaba como ya leído, y la factura bajó un 41 por ciento. Mismo trabajo, misma nota. | The **already read** stamp thumps onto the thick booklet; the meter crawls; tags **$109 → $64**, small "per 1,000 jobs", stamp **−41 %**; small check "score 1.00 → 1.00". Author avatar, amazed (reaction cameo). | "SKILL.state gets 41% cheaper: $109 → $64 per thousand episodes."; longspec results: skillstate score_mean 1.0 |
| 11 | `KeyQuote` (verdict, `confident`) | Shorter isn't always cheaper. What's cheap is what the AI has already read, unchanged. | Más corto no siempre es más barato. Lo barato es lo que la IA ya ha leído, sin cambios. | Card: "Put what never changes first. Past a certain length, it's stamped." / "Lo que no cambia, primero. A partir de cierto tamaño, se sella." | "Measure the bill, not the token count, and put your mutating block after whatever you want cached." |
| 12 | outro | More at javieraguilar.ai | Más en javieraguilar.ai | Outro card. | — |

## Must show
- $109 vs ? at frame 0; $64 on "went down".
- The "already read" stamp landing, and peeling off from the first change down.
- The minimum size: a few lines short → no stamp; a few over → stamped whole.
- One real rule from the long instructions, literal.

## For the caption (not in the voice)
- Input cost per 1,000 jobs of 50 steps, Claude Haiku 4.5 with prompt caching on (the discount
  lasts minutes). The minimum size depends on the model (4,096 tokens on Haiku 4.5, ≈3,000 words).
  3 runs per setup.
- Score 1.00 for the agent shown, with short and long instructions.
- The fall is for the agent that keeps only notes instead of the whole chat; the agent that
  rereads the whole chat went from $152 to $162.
- Order: an agent that keeps the whole chat and puts its changing notes in front of it cost 5.2x
  more than the same chat without them ($849 vs $162), same score of 1.00 — and in front is where
  the paper's own template puts them.
- With the short instructions, the paper's 7.5x saving in tokens was 1.4x in money; with the long
  ones, 3.4x became 2.5x.

## Length
EN ≈ 165 words incl. outro → ~65-70 s at 2.5 words/s plus pauses. ES ~15 % longer.
