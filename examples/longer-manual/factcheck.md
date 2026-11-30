# Fact-check — The Longer Instructions (reel)

Source: personal-website `src/content/blog/en/when-the-fact-stops-being-true.md` (pubDate
2026-09-13), section "The token count is not the bill" (the Update and Corrections banners do not
touch it). Data: repo JaviMaligno/delayed-relevance,
`results/table1_T50_claude-haiku-4-5_foundry_longspec.json` and `src/dr/envs/longspec.py`.

| Claim | Where | Source |
|---|---|---|
| Instructions three and a half times longer | hook (voice) | "The procedure got three and a half times longer and the bill went down" (1,491 → 5,243 tokens = 3.52x) |
| The bill went down; $109 vs $64 | hook tags, short, grow, payoff | "SKILL.state gets 41% cheaper: \$109 → \$64 per thousand episodes." |
| Each call re-sends everything from the top | reread | "every step re-sends exactly what it sent before, plus a suffix" |
| Through the API you pay for every word, every time | reread | "The paper compares tokens. Anyone running this compares money" (input tokens are billed per call) |
| Same start as a moment ago → marked already read, charged a fraction | stamp | "An append-only transcript is the ideal cacheable prefix"; cache discount lasts minutes (Anthropic default 5 min) |
| Only up to the first thing that changed | break | "A block that mutates invalidates the cache from the point it mutates." |
| A minimum size, about 3,000 words | minimum | "On Claude Haiku 4.5 it is 4,096 tokens exactly — a 3,984-token system block, sent twice, reads nothing from cache; a 4,116-token one reads all of it." (4,096 tokens ≈ 3,000 words of English) |
| An agent filing pallets in a warehouse, 50 steps per job | test, "step N of 50" | "a 500-shelf warehouse"; "Cost of one 50-step episode" |
| Short instructions: nothing marked as read | short | "Short procedure — 1,491 tokens. Below the threshold, so no arm's procedure caches." |
| Instructions like a real job: more rules, worked examples, not filler | grow | "Realistic procedure — 5,243 tokens. A field reference for the 112 fields the events actually carry, six exception rules, five worked examples. Real operating procedures look like this." |
| Rule E1 text (literal) | grow card | longspec.py: "E1. An outbound_order for a sku that is not on any shelf resolves to Wait. Do not guess a shelf." |
| −41 % | payoff | "SKILL.state gets 41% cheaper" |
| Same job, same score; score 1.00 → 1.00 | payoff | article T=50 table: SKILL.state 1.00 (short); longspec results: `skillstate.score_mean` 1.0, sd 0.0; effective input 64,465 per episode |
| "per 1,000 jobs" | payoff tag | "per thousand episodes" |
| Verdict: shorter isn't always cheaper; put what never changes first | verdict | "Measure the bill, not the token count, and put your mutating block after whatever you want cached." |

Illustrative, not data: the coin jar (no figures on it), the eye sweeps, the number of chat
bubbles, the "a few lines short / over" blocks.
