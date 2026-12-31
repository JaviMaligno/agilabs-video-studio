# Fact-check — A login is not a lock (reel, EN)

Sources:
- A: "What You Still Need to Know to Ship" — https://javieraguilar.ai/en/blog/what-you-still-need-to-know-to-ship
- B: "If You're Starting From Zero" (same blog)
- C: the author's own account, given for this reel: a list of transactions with the names removed, reachable from the internet with the right link; nobody got in.

| # | Claim | Where | Source |
|---|---|---|---|
| 1 | An app can have a login and still leave its data open | L1–L3; screen: locked front door, open back door | A: "having a login screen and being protected are two different things"; B: "A login screen protects the screen, not the data behind it" |
| 2 | The author left one open | L4 | A: "This is how I found an endpoint sitting open that shouldn't have been" |
| 3 | With the right link, a list of transactions, names taken out, no password | L5; screen: list with covered names, "names removed" | C |
| 4 | Nobody got in | L6 | C |
| 5 | Found by testing the app | L6; screen: the author tries each door | A: "it surfaced during testing, not during any code review" |
| 6 | The AI won't always tell you what you forgot to ask | L7 | A: "the agent won't volunteer it" |
| 7 | Ask whether someone can get the data without logging in, and make it try | L8–L10 | A: "ask 'can anyone call this?'" |

Illustrative, not data: the house, the chat texts, the customers "Ana, Ben, Carla" with 555 numbers.
In the transactions list, amounts and dates are plain bars: no invented figures.
The robot's test on screen is an example, not a recording of what happened to the author.

Rendering again: the author's cut-outs (`public/avatar`) and the audio are git-ignored; copy the avatar in and run `npm run tts` first.
