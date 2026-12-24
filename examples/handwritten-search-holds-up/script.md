# Script: handwritten-search-holds-up (EN, vertical)

Angle 2, approved by the author on 2026-12-13 (premise "an AI wrote the rules of a search engine, and there is no AI inside it"; option A: the forty runs on screen, one spoken line). Drafts: script-angle2-v1..v4.md. The previous angle (the file-order shortcut) was dropped by the author: "not that interesting for a reels audience, and it turns out irrelevant".

| Scene | Component | EN line | Visual | Source |
|---|---|---|---|---|
| hook | HookDesk (cold open) | I set an AI a test: write a search engine with no AI inside it, just ordinary code. | Cabinet throwing articles, robot with a blank exam, "?" | Article: no neural networks, code you can read |
| duel | Duel | To grade it, I typed in a real search: too much iodine can be as bad as too little. | Query types in; two empty columns | Sealed NFCorpus query (u1, C) |
| duel | Duel | Keyword search grabbed "too much", and found an article on sitting too much. | Keyword column: three real results, ✗ | BM25 tuned (2.0/0.5/stem/title×2), relevance 0 |
| duel | Duel | The AI's code went for iodine: three studies on iodine in seaweed, at the top. | AI column: three real results, ✓ | Final nfcorpus-u1-fdaec7/021, relevance 2 |
| duel | Duel | The keyword search had buried them: ninth, sixteenth, seventeenth. | #9 #16 #17 | Same BM25 run |
| forty | Forty | And it held up on searches it had never seen. Not by much, but every time. | 40 exams stamped A+, "40 of 40" | 40/40 above BM25 tuned on C; +2.49 / +4.28 |
| laptop | Laptop | It runs on an ordinary computer, and you can see what it does. | Avatar with laptop; chips | Article: "It runs on a CPU, with no GPU" |
| verdict | KeyQuote | An AI doesn't have to be the search engine. It can write one you can open and read. | Quote | Article thesis |
| outro | outro | More at javieraguilar.ai | Card | |

**Must show:** the real iodine query and both result lists; the buried ranks; 40 of 40.
