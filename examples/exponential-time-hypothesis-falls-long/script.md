# The Exponential Time Hypothesis Fell Twice — long explainer for YouTube (EN) · script v0.2

Article: exponential-time-hypothesis-falls (javieraguilar.ai, EN, published 2026-10-29).
Concept video, landscape 16:9 (1920x1080), ~9-10 min, with YouTube chapters. EN only.
Spine: the two approved shorts (`personal-website` branch `video/exponential-time-hypothesis-falls`,
`video/exponential-time-hypothesis-falls-1` = the dinner party, `-2` = the wall and the minus sign).
Everything they say is here (rows marked S1/S2), expanded with the article's middle: the
subtraction example, both routes in more depth, what Lean checks and the prompt-sized proof.
The proofs are OpenAI's and Anthropic's (credited to Claude); first person only where the article
gives its own reading ("I read both papers", rows 5, 76).

## v0.2 (2026-11-25)

After the cold read: expert fixes on rows 2, 13, 26, 62, 64, 65, 67, 71, 75, 81 (swap mechanism, Williams is one expert, reviewers are OpenAI's, the window is exact); viewer lost in chapter 5 (bits, strings) and the swaps, so chapter 5 is told as two cords across a rectangle with the bit counts on screen only; rows 28 and 55 say "a base with no floor" (the viewer read "never 1" vs "towards 1" as a contradiction); row 5 plants the "Prove it." open loop paid in chapter 9; row 3 says the models found it.

## Premise

1. **Question (cold viewer):** "AI just solved a famous computer-science problem? What problem,
   and how?"
2. **Everyday example:** the article's dinner party: four friends (Ana, Bea, Carlos, Diego), three
   conditions, "is there one guest list that works?". It runs from frame 0 to the verdict: the
   bet is about guest lists, the wall is drawn from the conditions, the subtraction is done on
   Ana and Bea, the easy points of OpenAI's route are "friends who split into two cliques".
3. **Frame 0:** the four friends with yes/no chips flickering, the three condition cards, a "?"
   over the guest list.
4. **The result** (not the author's experiment): two papers, 26 October, both refute ETH, both
   in Lean; one-line evidence only, no derivations.
5. **On screen:** the three conditions with their ticks; 1,024 / ≈ 1 billion / 31 digits; the
   bases 2 → 1.334 → 1.328 → 1.308; the tangled drawing with the cut lighting crossing links; the
   four Ana/Bea lists with one crossed out, "4 − 1 = 3"; the rectangle x, y / u, v splitting into
   row choice and column choice; the exponent bars per level; the curve H(T) with easy points.

## Five fixed names

**the guest list** (an assignment) · **the conditions** (clauses) · **the bet** (ETH; named
"the Exponential Time Hypothesis" once, row 24, and on the card) · **the wall** (expander:
every cut crosses many links) · **the minus sign** (signed terms that cancel).

## Chapters (YouTube)

0:00 Intro · 1 · The dinner party · 2 · The bet · 3 · The wall · 4 · Counting with minus signs ·
5 · An identity from 1818 · 6 · Deform, then read back · 7 · Same wall, same minus sign ·
8 · What changes, and what doesn't · 9 · A proof that fits in a prompt
(times recomputed after TTS)

## Visual world

Dark stage, brand colours. The dinner party (`DinnerParty`, the four caricatures from the short)
is home: chapters 0, 1, 4 and the end-screen tail. The clause drawing (`ExpanderCut`) is built
from those conditions in chapter 3 and returns, rearranged on a grid, in chapter 5
(`CrossingRewrite`). OpenAI's route gets its own curve (`Interpolate`). Library components for
numbers (BarCompare, StatGrid, Counter, KeyQuote, FlowDiagram). Avatar cameos: thinking (row 15),
amazed (row 56), sceptical (row 69), laptop (row 5).

| # | Ch | Narration (EN) | Visual | Component | Source sentence |
|---|---|---|---|---|---|
| 1 | 0 | Four friends, three conditions for a dinner. Is there one guest list that works for all of them? | Cold open: friends, chips flickering, the three cards, "?" | intro + `DinnerParty` cold (S1) | "Say you are organising a dinner and your friends have sent conditions."; "is there any guest list that meets every condition at once?" |
| 2 | 0 | That little puzzle is the reference hard problem of computer science. For twenty-seven years, a famous bet said that however clever you got, its cost would always explode exponentially. | "3-SAT" stamp; "27 years" | `DinnerParty` stamp | "the reference hard problem of computer science"; "refuting a 27-year-old hypothesis" (description) |
| 3 | 0 | On 26 October, OpenAI and Anthropic each published a proof that the bet is wrong, within hours of each other. Both were found by AI models the labs haven't released. | Two paper cards with their real titles; dates "found 16 Oct · 14M tokens, no human input" / "manuscript 17 Oct" | bespoke `TwoPapers` | "On 26 October two papers appeared within hours of each other." (titles quoted) |
| 4 | 0 | They hit the same wall, and they got through it the same way: with a minus sign. One of them borrowed it from 1818. | A big "−" between the two cards; "1818" tag | `TwoPapers` | "Both algorithms run into the same wall … both get through it the same way: by solving a harder problem than the one asked, and letting negative numbers cancel. One of them does it with an identity a Danish mathematician wrote down in 1818." |
| 5 | 0 | I read both papers. Here's the puzzle, the bet, the wall, the minus sign, and a paragraph at the end of one paper that ends in two words. | Five chapter chips light one by one; the last is a folded note "…" | `TwoPapers` tease · cameo laptop | "I read both papers" |
| 6 | 1 | Say you're organising a dinner, and your friends have sent conditions. | Friends | `DinnerParty` intro (S1) | "Say you are organising a dinner and your friends have sent conditions." |
| 7 | 1 | "Ana comes, or Bea doesn't." | Card 1 | `DinnerParty` | figure 1 wording |
| 8 | 1 | "Carlos or Diego, at least one." | Card 2 | `DinnerParty` | figure 1 wording |
| 9 | 1 | "Not Ana, Bea and Carlos together." | Card 3 | `DinnerParty` | figure 1 wording |
| 10 | 1 | Each friend is a yes or a no. Each condition names at most three friends. | Chips under the friends | `DinnerParty` | "Each friend is a yes/no decision, and each condition mentions at most three friends." |
| 11 | 1 | Is there a guest list that meets every condition at once? That's 3-SAT: can all the conditions be satisfied together? | "3-SAT" stamp, "satisfiability" under it | `DinnerParty` | "That is 3-SAT. "SAT" stands for satisfiability: can all the conditions be satisfied together?" |
| 12 | 1 | It looks like a parlour puzzle, and it is the puzzle. In 1971 Stephen Cook showed that a huge family of problems can be translated into it: timetables, delivery routes, checking a chip for bugs, Sudoku. | Four problems flow into "3-SAT" | `FlowDiagram` horizontal | "In 1971 Stephen Cook showed that a huge family of problems (timetables, delivery routes, verifying that a chip has no bugs, Sudoku, and thousands more) can be translated into it." |
| 13 | 1 | Solve 3-SAT fast, and you'd solve all of them fast. | (same, "fast" lights every box) | `FlowDiagram` | "Solve 3-SAT fast and you solve all of them fast." |
| 14 | 1 | What makes it hard is an asymmetry. Checking a guest list is easy: one pass over the conditions. | List fills, each card ticks | `DinnerParty` check (S1) | "checking it is trivial: go through the conditions one by one." |
| 15 | 1 | Finding one is another matter: every friend you add doubles the lists to try. | Tiles 1,024 · ≈ 1 billion · 31 digits | `StatGrid` (S1) · cameo thinking | "With n friends there are 2^n possible lists"; figure 1 |
| 16 | 1 | With thirty friends, that's about a billion lists. | (tile 2 lit) | `StatGrid` | "with 30 friends, about a billion" |
| 17 | 1 | With a hundred, a million computers, each checking a billion lists a second, would need some 40 million years. | (tile 3 lit) "≈ 40 million years" | `StatGrid` | "with 100, so many that a million computers each checking a billion lists per second would need some 40 million years" |
| 18 | 1 | So the real question has always been: how much better than "try them all" can you do? | "?" over the tiles | `StatGrid` | "The question since the 1970s has been how much better than "try them all" you can do." |
| 19 | 2 | The best algorithms don't try everything. They prune, guess cleverly, and backtrack. | Bars appear | `BarCompare` (S1) | "The best algorithms don't try everything; they prune, guess cleverly, and backtrack." |
| 20 | 2 | But each extra friend still multiplies the work by a fixed factor, the base. For trying everything, the base is 2. | Bar "Try every list 2ⁿ" | `BarCompare` | "each extra variable multiplies the work by a fixed factor, the base. For trying everything the base is 2" |
| 21 | 2 | Forty years of very clever work brought it down to about 1.3. | Bars 1.334ⁿ, 1.328ⁿ, 1.308ⁿ | `BarCompare` | "Schöning … 1.334 … PPSZ with Hertli's analysis to 1.308, Liu's … 1.328" |
| 22 | 2 | That sounds small, and it's enormous: with a hundred friends, it's a 12-digit number instead of a 31-digit one. | "31 digits → 12 digits" | `StatGrid` | "2^100 is a 31-digit number, 1.308^100 a 12-digit one" |
| 23 | 2 | But nobody got the base anywhere near 1. | Bars, a dashed line at 1 | `BarCompare` | "forty years of very clever work never brought the base close to 1." |
| 24 | 2 | In 1999 Russell Impagliazzo and Ramamohan Paturi turned that experience into a bet: the Exponential Time Hypothesis. | Key line | `KeyQuote` | "In 1999 Russell Impagliazzo and Ramamohan Paturi turned that experience into a conjecture, the Exponential Time Hypothesis (ETH)" |
| 25 | 2 | The base can be lowered, but never to 1. However clever you are, every extra friend costs at least some fixed multiplier. | Key line "never to 1" | `KeyQuote` | "the base can be lowered but never to 1"; "each extra variable will always cost at least that fixed multiplier" |
| 26 | 2 | And people built on it. Claude searched the literature for Anthropic's paper and found more than 800 papers with at least one result proved only by assuming the bet. | Counter 800+ | `Counter` (S1) | "a literature search, carried out by Claude, that found more than 800 papers proving at least one result only under ETH or something that implies it" |
| 27 | 2 | In 2019 Ryan Williams, one of the field's leading experts, gave it a 70% chance of being true. Most of the field would have put it higher. | "70%" Williams, 2019 | `Counter` | "In 2019 Ryan Williams gave two separate estimates: a 70% chance that ETH was true"; "Most of the field would have put both numbers higher." |
| 28 | 2 | So breaking the bet doesn't need a base of 1. It needs a base with no floor: one that keeps sliding towards 1 as the dinner grows. And every algorithm hit the same wall first. | The bar shrinks to a sliver; "the wall?" | `BarCompare` | "its effective base slides to 1 as n grows"; "the same wall that every SAT algorithm since the 1980s has run into" |
| 29 | 3 | Draw each condition as a dot. Join two dots when they mention the same friend. | The three cards become dots, links drawn | `ExpanderCut` build (S2) | "Draw each condition as a dot, and join two dots with a line when they mention the same friend." |
| 30 | 3 | The natural shortcut is divide and conquer: split the drawing in two, try every answer for just the friends whose links cross the split, and solve each half on its own. | Clustered drawing, the cut, 2 links glow | `ExpanderCut` clustered | "split the drawing in two halves, try every possible answer for just the friends whose lines cross the split, and for each of those, solve each half on its own." |
| 31 | 3 | If your friends form two groups that barely know each other, only a few links cross, and that's enormously faster. | "2 links cross" | `ExpanderCut` clustered | "If your friends form two groups that barely know each other, only a few decisions cross the split, and this is enormously faster than trying every list." |
| 32 | 3 | But you don't get to choose your friends. | Clusters tangle into a ring | `ExpanderCut` tangle | "The problem is that you don't get to choose the friends." |
| 33 | 3 | In the hard puzzles, the drawing is tangled everywhere: every way of cutting it in half crosses a big share of all the links. | Cut sweeps round, many links glow every time | `ExpanderCut` wall (S2) | "every way of splitting the nodes into two halves of comparable size is crossed by a constant fraction of all the edges" |
| 34 | 3 | That's the wall. However you plan the cuts, the cost stays exponential. Earlier ideas only lowered the base. | "THE WALL" | `ExpanderCut` wall | "any algorithm that fixes one tree of cuts in advance … takes time 2^Ω(n). Thus earlier divide and conquer ideas only improved the constant in the exponent." |
| 35 | 3 | To get through, some of those costs would have to cancel out. And as long as every number you handle counts guest lists, they can't: a count is never negative. | Counts as "+" tokens piling up, none cancels | `ExpanderCut` wall | "there is no way to do that if every quantity you handle means "number of solutions of something", because counts of solutions are non-negative and cannot cancel." |
| 36 | 4 | So both papers do something that sounds backwards. | Dinner again | `KeyQuote` (S2) | "So both papers do something that sounds backwards." |
| 37 | 4 | They don't ask whether a guest list works. They ask how many guest lists work, exactly. | "Counting with minus signs." | `KeyQuote` | "They don't ask "is there a valid guest list?". They ask "how many valid guest lists are there?" and compute the exact number" |
| 38 | 4 | That's a harder problem. But a count is a sum, and you can rearrange a sum: nothing forces the pieces in the middle to be positive. | | `KeyQuote` | "in principle much harder"; "a count is a sum, and a sum is algebra"; "nothing forces the intermediate terms to be 0 or 1 or even positive" |
| 39 | 4 | Where would a negative number come from? From subtraction, the same as at school. | Ana and Bea alone, their four lists | bespoke `Subtraction` | "Where do negative numbers come from …? From subtraction, the same as at school." |
| 40 | 4 | Take "Ana comes, or Bea doesn't". Counting the lists that meet it is awkward: an "or" ties the two friends together. | The card, "or" highlighted | `Subtraction` | "Counting the lists that meet it directly is awkward, because an or ties the two friends together." |
| 41 | 4 | So count all the lists, minus the ones that break it. | "all − broken" | `Subtraction` | "Count instead all lists, minus the lists that break it." |
| 42 | 4 | A list breaks it only when Ana stays home and Bea comes. And an "and" splits cleanly, one friend at a time. | The (Ana no, Bea yes) list crossed out | `Subtraction` | "A list breaks it only when Ana stays home and Bea comes, and an and splits cleanly, one friend at a time." |
| 43 | 4 | Four lists, one breaks it: four minus one, three. | "4 − 1 = 3" | `Subtraction` | "With just Ana and Bea there are 4 lists, exactly one of them breaks the condition, so the count is 4 − 1 = 3." |
| 44 | 4 | Do that for every condition and multiply out, and the count becomes a long sum of pieces with plus and minus signs. No single piece counts anything. Only the total does. | Many signed chips | `Subtraction` expand | "the count becomes a long sum of simpler terms with plus and minus signs. No single term is the number of valid lists of anything; some are negative; only the total is the count." |
| 45 | 4 | But each piece splits easily. The whole work is choosing the pieces so that the ones tying far corners of the drawing together cancel out. | "+" and "−" chips annihilate | `Subtraction` expand | "each term is easy to split into independent pieces … the work of both papers is in choosing which signed pieces to write, so that the ones linking far-apart parts of the problem cancel." |
| 46 | 4 | That's the move both labs share. Then each one made it in its own way. | Two doors: Anthropic, OpenAI | `TwoPapers` doors | "That is the common move. The two papers then implement it in completely different ways." |
| 47 | 5 | Claude's proof stays with the drawing. It bundles the conditions into big nodes, lays them out on a grid, and looks at the expensive links: the ones that cross diagonally. | Dots regroup onto a grid; diagonal links glow | `CrossingRewrite` grid | "merge clauses into a modest number K of big nodes"; "place the nodes on a g × g grid" |
| 48 | 5 | Take one rectangle of the grid. Its two diagonals are two checks that tie opposite corners together, like two cords tied across it. | Rectangle x, y / u, v, two diagonals, "6 bits" (S2) | `CrossingRewrite` rect | "the top-left corner holds a string x that must equal the bottom-right's v, and the top-right holds y, which must equal the bottom-left's u." |
| 49 | 5 | Cut the grid into rows, and both cords cross the cut. That's the expensive part. | Row cut dashed, both diagonals glow "6 bits" | `CrossingRewrite` rect | "If you merge each row into one node, a crossing costs 6 bits per block of 3: the top row has to tell the bottom row both x and y." |
| 50 | 5 | Here comes the identity. It rewrites that crossing as two signed pieces added together. | "2 × crossing = row choice + column choice" | `CrossingRewrite` rect | the identity; "Read the right-hand side as two terms." |
| 51 | 5 | One piece only uses the rows: cut by rows, and it costs half as much. | "row choice · 3 bits" | `CrossingRewrite` rect | "In the first, the row choice, each σ depends only on one row, and the two rows only need to agree on the single 3-bit string … That costs 3 bits, half of the 6." |
| 52 | 5 | The other only uses the columns: cut by columns, and it costs half as much too. | "column choice · 3 bits (columns)" | `CrossingRewrite` rect | "it costs only 3 bits if you merge columns instead" |
| 53 | 5 | Neither piece means anything on its own. They can be negative. Only their sum is a count. But each one is cheap in one direction. | The + glows | `CrossingRewrite` rect | "Neither term means anything combinatorially, they take negative values, and only their sum is a count. But each term is cheap in one direction." |
| 54 | 5 | So whichever way it cuts, part of the cost disappears: it pays at most eleven twelfths of what it paid before. Then it does it again, one level down. | Bars: level 0 "1", level 2 "0.94" | `BarCompare` (S2) | "the cheaper direction pays at most 11/12 of what was there before. Then it groups … and recurses." |
| 55 | 5 | Each level multiplies the exponent by eleven twelfths. It never reaches zero, but it gets below any target you name. That's a base with no floor, and that's what breaks the bet. | Bars to level 5 "0.72", level 10 "0.47" | `BarCompare` | "One level shrinks e by a factor of 11/12. Repeat it and e goes to zero, which is the base going to 1"; figure 4 values |
| 56 | 5 | And the identity? Ferdinand Degen presented it in St Petersburg in 1818: multiply two sums of eight squares, and you get a sum of eight squares again. | Card "1818 · Degen · 8 squares" | `StatGrid` · cameo amazed | "Its classical form says that the product of two sums of eight squares is again a sum of eight squares. Ferdinand Degen presented it to the St Petersburg Academy in 1818" |
| 57 | 5 | John Graves found it again in 1843, with the octonions, the eight-dimensional cousin of the complex numbers. Claude's signs are, in the paper's words, "the table of signs of the multiplication of the octonions". | "1843 · Graves · octonions" | `StatGrid` | "John Graves found it again in 1843 while showing that the norm of the octonions, the eight-dimensional cousin of the complex numbers, is multiplicative."; quote |
| 58 | 5 | Hurwitz proved in 1898 that identities like this exist only for 1, 2, 4 and 8 squares, and the paper shows that only eight leaves a saving. | "1898 · Hurwitz · 1, 2, 4, 8" | `StatGrid` | "Hurwitz proved in 1898 that such identities exist only for 1, 2, 4 and 8 squares"; "only eight leaves a gain" |
| 59 | 5 | So the thing that broke the bet is the octonions' multiplication table, used to cut costs on a grid. | Key line | `KeyQuote` | "So the thing that broke ETH is the multiplication table of the octonions, used to cut bits on a grid." |
| 60 | 6 | OpenAI went through the same minus sign by a different door. | Curve appears | bespoke `Interpolate` | "OpenAI's algorithm uses the same "count, and let terms cancel" idea through a different door: interpolation." |
| 61 | 6 | Take the count and add a dial, T. At T equals zero the problem is the original one: its value is the count you want, and it's hard to get. | Point H(0) on the curve, "the count: hard here" | `Interpolate` (S2) | "At T = 0 every replacement is the original variable, so the deformed sum H(T) satisfies H(0) = #F." |
| 62 | 6 | At T equals one, two, and a few more, it's built to fall apart into small groups that share only a few numbers, like friend groups that barely know each other. There, it's cheap. | Easy points light, each with a tangent mark | `Interpolate` | "At the points T = 1, …, Q, the replacements are designed so that the variables split into small groups"; "exactly the way the clustered formula of the earlier figure would. At those points the expensive problem becomes cheap." |
| 63 | 6 | The curve is a polynomial of known degree, so a few cheap readings at those points pin it down completely, and you read off the value at zero. Exactly, not approximately. | Arrow back to H(0), "exact" | `Interpolate` | "Because H is a polynomial of known degree, its values and a few derivatives at the easy points determine it completely, and you read off H(0). Interpolation here is not an approximation" |
| 64 | 6 | And the minus sign is back. The construction is built from swaps. Swap two things: their sum stays put, their difference flips sign. Plus one, minus one. | "a + b → a + b  (+1)" / "a − b → b − a  (−1)" | `Interpolate` swaps | "It is built out of swaps: permutation matrices Π_s that exchange two group labels at position s, each with eigenvalues +1 and −1." |
| 65 | 6 | OpenAI's polynomial only has to copy those flips for the cases that actually turn up, a narrow window under a bell curve, and it pays separately for the few outside it. Nothing is approximated. | Bell curve, window shaded | `Interpolate` swaps | "OpenAI chooses a polynomial f that interpolates (−1)^j only on a short window of j values, centred where a binomial distribution puts almost all of its mass." |
| 66 | 7 | Side by side, the two proofs land on the same speed, the same formula. Either that's a coincidence, or a hint about where this family of tricks runs out. | Two columns: OpenAI 2^O(n/√log n) · Anthropic 2^O(m/√log m) | `StatGrid` | "The bounds land in the same place, which is either a coincidence or a hint about where the natural barrier for this family of techniques sits." |
| 67 | 7 | And the mechanisms rhyme. Anthropic's notes write a swap as the identity minus a signed correction. OpenAI's is built from swaps that leave some directions alone and flip the others. | "SWAP = I − 2·singlet" (on screen only) / "swaps: +1 / −1" | `StatGrid` | "Per bit, SWAP = I − 2·singlet", the physicist's way of writing a swap as the identity minus a signed correction"; "OpenAI's construction is literally built from swap operators with eigenvalues ±1." |
| 68 | 7 | Both solve a harder problem so they can use signed numbers. In the world where every number counts guest lists, the bet held. | Key line | `KeyQuote` | "The non-negative world, where every intermediate number counts solutions of something, is exactly where ETH was true." |
| 69 | 8 | So, does your software get any faster? | | `StatGrid` · cameo sceptical | "Nothing changes in practice." |
| 70 | 8 | No. Anthropic's paper is blunt: its bound only beats trying every list past 10^10,000 variables. Trying every list is already impossible at 100. | "10^10,000 variables" | `StatGrid` (S2) | "its bound beats the 2^n of brute force only once n > 10^{10 000}"; "while brute force is already impossible at n = 100" |
| 71 | 8 | P versus NP, the million-dollar question, is untouched: it asks for work that grows like n squared, far gentler than anything here. And the speed-up only reaches problems that translate without growing much. | "P vs NP untouched" | `StatGrid` | "P vs NP is untouched. P vs NP asks whether problems like 3-SAT can be solved in polynomial time … far faster than anything in these papers." |
| 72 | 8 | What changed is a shelf of theorems. Everything proved under the bet lost its foundation. Some stands on other grounds; much of it now needs a new reason to be true. | Counter 800+ again, books tipping | `Counter` | "Everything proved "under ETH" … has lost its hypothesis. Some of it survives on weaker foundations … Much of it … now needs a new reason to be true or turns out to be false." |
| 73 | 8 | And one gain came for free: a new lower bound for circuits, one of the most stuck corners of the field, fell out as a side effect. | "circuit lower bound: free" | `KeyQuote` | "Circuit lower bounds are one of the most stuck areas of complexity theory, and this one came out as a side effect." |
| 74 | 9 | Both proofs are checked line by line by Lean, a program that verifies mathematics mechanically. | Two green checks | `StatGrid` | "Both come with a proof checked line by line by Lean, a program that verifies mathematics mechanically." |
| 75 | 9 | But no machine checks that the file states what the paper claims. People check that, and OpenAI reportedly handed its result to Impagliazzo and Paturi themselves. | Quote of the README | `KeyQuote` | "Lean checks the proofs, but no machine checks that this file says what the paper says"; "human review is still under way: according to the coverage, OpenAI handed its result to outside reviewers that include Impagliazzo and Paturi themselves." |
| 76 | 9 | One more detail stays with me. At the end of Anthropic's notes there's a single paragraph, written for AI models. It ends: "Prove it." | The paragraph card, "Prove it." | `KeyQuote` | "a section titled "The key idea, in condensed form interpretable by AI models". It is a single paragraph. … ends "Prove it."" |
| 77 | 9 | They say Claude Opus 5.5 can rederive the result, in a weaker form, from that paragraph alone. | | `KeyQuote` | "The README says that Claude Opus 5.5 at high effort can rederive the refutation, in its weaker O(2^δn) form, from that paragraph alone." |
| 78 | 9 | So a proof now comes in three layers: 49 pages for people, a Lean file for the checker, and one paragraph for a model. | Tiles 49 pages · Lean · 1 paragraph | `StatGrid` | "a 49-page paper for people, a Lean development for the kernel, and a one-paragraph hint for a model" |
| 79 | 9 | Two labs, the same week, the same bound. The bet is false, pending the human review now under way. | Key line | `KeyQuote` (S2) confident | "Two labs, the same week, the same bound."; "ETH is false, twice, independently, with formal proofs, pending the human review that is now under way." |
| 80 | 9 | The wall was the tangle, and the way through was a minus sign: stop deciding, start counting, and let the pieces cancel. | Back at the dinner, the ? becomes a count | `DinnerParty` closer | "The wall was the expander, and the way through was a minus sign. Both algorithms count instead of decide, so that terms can be negative and cancel." |
| 81 | 9 | ~~In 2019, one of the field's leading experts put this at seventy to thirty against. Now it's something the models can find.~~ (cut 28/11) | | `DinnerParty` closer · confident | "the frontier of what they can find now includes a result that one of the field's leading experts, in 2019, put at 70-to-30 against." |
| — | — | (no narration, 18 s) | End screen: dinner dimmed, avatar pointing up-right, site + credits in a low band | `DinnerParty` endtail | |

## Must show

- Everything both shorts showed: the three condition cards and their ticks; the yes/no chips; the
  3-SAT stamp; the 1,024 / ≈ 1 billion / 31-digit tiles; the bases bars; 800+ papers; the tangled
  ring with the cut lighting crossing links; "Counting with minus signs."; the rectangle x, y / u, v,
  6 bits → row choice 3 bits + column choice 3 bits; the exponent bars 1, 0.94, 0.72, 0.47; the
  deform → easy points → read back flow; 10^10,000 variables / P vs NP untouched; "Two labs, the
  same week, the same bound."

## Spoken forms

"3-SAT" → "three-SAT" · "10^10,000" → "ten to the ten thousand" · "1818" → "eighteen eighteen" ·
"1843" → "eighteen forty-three" · "1898" → "eighteen ninety-eight" · "1999" → "nineteen
ninety-nine" · "2019" → "twenty nineteen" · "1971" → "nineteen seventy-one" · "70%" → "seventy
percent" · "P vs NP" → "P versus NP" · "Opus 5.5" → "Opus five point five" · "1.3" → "one point
three" · "26 October" → "the twenty-sixth of October" · "x … v, y … u" letters as is.

## Length

~1,620 words EN → about 9:20 at 2.9 words/s plus chapter cards, plus the 18 s end-screen tail.
