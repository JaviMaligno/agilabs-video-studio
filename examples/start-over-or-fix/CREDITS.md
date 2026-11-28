# Credits: real images (public/real/)

Each image also carries a short credit line on screen where it appears.

| File | What | Source | Author | Licence | Where in the reel |
|---|---|---|---|---|---|
| `public/real/karpathy-post.png` (NOT YET CAPTURED; gitignored) | Cropped capture of the X post behind "let the loop restart": header (name, handle, date) + the lines that state the rule | URL not found in the article or the repos: to be filled by the author | Andrej Karpathy | Third-party post shown with attribution; capture stays out of git | Scene 3 ("A rule that went viral…"): replaces the drawn note from "rule" until the scene ends; credit "@karpathy on X" under the card |

## How to add the capture

1. Open the post in a logged-in browser, crop to the header and the lines that state the rule. The
   card box is 824 × 274 px inside (about 3:1); a wider or taller crop is fitted, centred, on white.
2. Save it as `public/real/karpathy-post.png`. Nothing else to change: the rule scene draws the card
   whenever that file is in `public/` (`getStaticFiles()`), and the drawn note (with its invented
   like/share counters) otherwise.
3. Re-render, `npm run review-frames`, and check the rule scene's frames at full size.
