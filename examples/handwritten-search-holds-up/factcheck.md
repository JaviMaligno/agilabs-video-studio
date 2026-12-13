# Fact-check (angle 2)

| Claim | Where | Source |
|---|---|---|
| No AI inside, ordinary code | hook (voice) | Article: hand-written retrieval, "no neural networks"; LSA/SVD is classical linear algebra fitted to the corpus. Reviewed by reel-expert (v1–v3). |
| Query "Too Much Iodine Can Be as Bad as Too Little" | duel | NFCorpus sealed set C, round u1 (repo handwritten-retrieval, scratchpad example_cmp.py) |
| Keyword search top 3: xylitol / Too Much Sitting / facelessness, all relevance 0 | duel | BM25 tuned on the arm's scored set (k1 2.0, b 0.5, stem, title×2), nDCG@10 0.08 |
| AI's code top 3: iodine toxicity / neonatal hypothyroidism / variability of iodine in seaweeds, relevance 2 | duel | Final nfcorpus-u1-fdaec7/021 restricted replay on C, nDCG@10 0.84 |
| Keyword search ranks 9, 16, 17 | duel | Same BM25 run |
| 40 of 40 beat keyword search on unseen searches, "not by much" | forty | analysis-u.md: every arm above BM25 tuned on C (min +0.39); means +2.49 SciFact, +4.28 NFCorpus |
| Runs on an ordinary computer | laptop | Article: "It runs on a CPU, with no GPU and no model download"; containers had 2 CPUs, no GPU |
| Dense-model comparison | omitted | Focus omission, flagged by reel-expert as not an error |
