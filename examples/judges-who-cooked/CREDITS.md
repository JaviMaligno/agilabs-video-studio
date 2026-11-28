# Credits: real images and data (public/real/)

Each real item also carries a short credit line on screen where it appears.

| File | What | Source | Author | Licence | Where in the reel |
|---|---|---|---|---|---|
| `public/real/judge-verdict-subj-error-message.json` | One blind verdict from the "Three Judges, Three Rankings" run: judge claude-sonnet-4-6 compares Response A (claude-sonnet-4-6) and Response B (grok-4.3) on task `subj-error-message` and answers `{"winner": "A", ...}`. Full record: task, both responses, raw reply | https://github.com/JaviMaligno/personal-website/blob/main/experiments/judge-bias/results/cross-family.json (prompt from `JUDGE_TEMPLATE` in `experiments/judge-bias/protocol.py`) | Javier Aguilar (own experiment) | Own work | Scene 3 ("boards"): the card rises on "liked", five verbatim lines cut with "…" (text in `VERDICT`, `src/anim/KitchenStory.state.ts`); the reply highlight and the "A was Claude's own" tag (on "own") are ours |
