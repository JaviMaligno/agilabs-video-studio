# Script v4 — the-bigger-model-can-be-cheaper (reel, vertical EN)

Kind: everyday/concept (a race); the benchmark enters as evidence, its name only on screen.
Audience: people who build with AI through an API.
v1 → v2 after the cold read: the mechanism is no longer "the cheap one fails and starts over"
(the article says both passed about the same and the board can't say why Sonnet spent more);
"finished job" → "job done right"; benchmark name off the voice; the "I" is introduced before
the counterpoint; the verdict says "on your own work".
v2 → v3 (second cold read): scene 3 says what the extra steps are (the article's "explores, retries or reviews its own work"); the flip is announced ("But it can flip"); 7b explains why 3.5× > 2× (Opus took more turns on short tasks).
v3 → v4: scene 3 "burn far more tokens" (expert: the board measures tokens, not steps); the short case is told in "your app" and the "I" enters only as "in my tests" (viewer: second story).

| Scene | Component | EN line | ES line | Visual | Source sentence |
|---|---|---|---|---|---|
| 1 | bespoke (RaceStart) | Your app hands an AI a long job. One AI costs twice as much per token. Which bill is smaller? *(curious)* | Tu app le pasa a una IA un trabajo largo. Una cuesta el doble por token. ¿Cuál te manda la factura más pequeña? | Frame 0: big robot (tag "2×") and small robot (tag "1×") at a start line; headline "Which one leaves the smaller bill?" | "Opus costs twice as much per token as Sonnet, for every kind of token." |
| 2 | bespoke (RaceStart) | A token is a scrap of text the AI reads or writes. You pay for every one. | Un token es un trocito de texto que la IA lee o escribe. Pagas cada uno. | A receipt printer on each robot ticks one line per token | "The spend per attempt adds up each kind of token times its price" |
| 3 | bespoke (RaceLoop) | On a long job, the cheap one can burn far more tokens: exploring, retrying, checking its own work. | En un trabajo largo, la barata puede gastar muchos más tokens: explorar, reintentar, revisar lo suyo. | Small robot zigzags with many short steps (no tripping, no restart); its receipt grows until it drags on the floor | "every extra step re-reads a growing context, so differences in how much a model explores, retries or reviews its own work add up. Sonnet's 19.4 billion tokens against Opus's 8 are that difference, paid for." |
| 4 | bespoke (RaceFinish) | The expensive one takes fewer, with a shorter receipt. *(confident)* | La cara da menos, con un tique más corto. | Big robot crosses the finish, short receipt | "Sonnet used 19.4 billion tokens; Opus, 8.0 billion." |
| 5a | real image (leaderboard screenshot) | On a public test of long jobs, both scored about the same. | En una prueba pública de trabajos largos, las dos resolvieron más o menos los mismos. | Real screenshot of the Terminal-Bench 4.0 leaderboard, the two Claude Code rows highlighted; robots' tags now read "Opus" and "Sonnet" | "Opus also passed slightly more attempts." (214/330 vs 204/330) |
| 5b | Counter | But the big Claude, Opus, cost 22 dollars per job done right. The smaller one, Sonnet, 36. *(amazed)* | Pero el Claude grande, Opus, costó 22 dólares por trabajo bien hecho. El pequeño, Sonnet, 36. | Big "$22" under the big robot, "$36" under the small one | "On Terminal-Bench 4.0, Claude Code with Opus 5.5 spent \$22 per passed attempt and with Sonnet 5.5 \$36." |
| 6 | BarCompare (receipts) | Sonnet burned more than twice the tokens. | Sonnet gastó más del doble de tokens. | The two receipts side by side, Sonnet's more than twice as long | "Sonnet used 19.4 billion tokens; Opus, 8.0 billion." |
| 7a | bespoke (ShortRace) | But it can flip. Now a short fix the cheap one gets right. | Pero puede darse la vuelta. Ahora un arreglo corto que la barata resuelve. | Avatar at a laptop; a tiny track; the small robot hops to the finish in two steps | "15 shorter bug fixes and features ... all at medium effort and checked by hidden tests"; "On short tasks that the smaller model already solves, expect it to stay cheaper." |
| 7b | bespoke (ShortRace) | In my tests, the big one took more steps there, not fewer. Opus cost three and a half times more. *(skeptical)* | En mis pruebas, ahí la grande dio más pasos, no menos. Opus salió tres veces y media más caro. | Now the big robot's receipt is the long one; "3.5×"; avatar sceptical | "in my runs Sonnet's median run took about 3 minutes and 11 turns, Opus's 7 minutes and 18 turns for the same tasks"; "Opus 3.5 times Sonnet on the short tasks" |
| 8 | KeyQuote (verdict) | Measure the cost per job done right, on your work, failures included. Not the price list. *(confident)* | Mide el coste por trabajo bien hecho, en tu trabajo, fallos incluidos. No la lista de precios. | Card: "Cost per job done right.", avatar pointing | "Don't choose on the price list... Measure cost per accepted task on your own work, with your own acceptance check, harness and effort setting, including the failures." |
| 9 | outro | More at javieraguilar.ai | Más en javieraguilar.ai | Outro card | — |

**Caption (post text, not voice):** Terminal-Bench 4.0 leaderboard, Claude Code at max effort, 330 attempts per model; the same test in another agent flipped the order. My short tasks: Actual, medium effort.

**Must show**
- Frame 0 = the question (two robots at the start, 2× / 1× tags), not the answer; the race (big one short route, small one looping with a receipt dragging on the floor), consistent with the article hero. Not the balance scale.
- Real leaderboard screenshot (rows Opus / Sonnet lit), then $22 vs $36 on the race in the next scene.
- The counterpoint (short job: the cheap one wins).

**Cameos:** avatar at laptop (7a), sceptical (7b), pointing at the verdict (8).

Word count EN ≈ 160 → ~65–70 s with pauses.
