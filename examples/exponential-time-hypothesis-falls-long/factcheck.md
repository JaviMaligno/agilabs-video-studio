# Fact-check — exponential-time-hypothesis-falls-long (script v0.2)

Source: `personal-website/src/content/blog/en/exponential-time-hypothesis-falls.md` (on main).
Every spoken claim and every number on screen, with the article sentence it rests on.

| Claim | Where | Article sentence |
|---|---|---|
| Dinner, conditions, "is there one guest list…" | rows 1, 6-11; DinnerParty | "Say you are organising a dinner and your friends have sent conditions." … "is there any guest list that meets every condition at once?" |
| The three conditions' wording | DinnerParty cards | figure 1: "Ana comes, or Bea doesn't" / "Carlos or Diego, at least one" / "Not Ana, Bea and Carlos together" |
| Reference hard problem | rows 2, 11 | "That is why it is the reference hard problem of computer science." |
| 27 years | row 2 | description: "refuting a 27-year-old hypothesis" (1999 → 2026) |
| 26 October, within hours, OpenAI and Anthropic | row 3; TwoPapers | "On 26 October two papers appeared within hours of each other." |
| Paper titles | TwoPapers | "*The Exponential Time Hypothesis is False*"; "credited to "Claude" and titled *A 2^o(n) Time Algorithm for 3-SAT*" |
| Found by unreleased models | row 3 | "Both were found by an AI model the labs have not released." |
| 16 Oct, 14M tokens, "no human input"; 17 Oct | TwoPapers meta | "Anthropic's paper dates its discovery to 16 October, "with 14M output tokens and no human input"; OpenAI's manuscript is dated 17 October." |
| 67 / 49 pages; both in Lean | TwoPapers meta, row 78 | table: "Length 67 pages / 49 pages"; "Both come with a proof checked line by line by Lean" |
| Same wall, same way, minus sign; 1818 | row 4 | "Both algorithms run into the same wall … both get through it the same way … letting negative numbers cancel. One of them does it with an identity a Danish mathematician wrote down in 1818." |
| I read both papers | row 5 | "I read both papers" |
| Each friend yes/no, at most three | row 10 | "Each friend is a yes/no decision, and each condition mentions at most three friends." |
| SAT = satisfiability | row 11 | ""SAT" stands for satisfiability: can all the conditions be satisfied together?" |
| Cook 1971; timetables, routes, chip, Sudoku; solve fast → all fast | rows 12-13 | "In 1971 Stephen Cook showed that a huge family of problems (timetables, delivery routes, verifying that a chip has no bugs, Sudoku, …) can be translated into it. Solve 3-SAT fast and you solve all of them fast." (row 13 says "you'd", hedged per the expert: the speed-up does not carry to every problem, row 71) |
| Checking easy, one pass | row 14 | "checking it is trivial: go through the conditions one by one." |
| Doubles; 1,024; ≈ 1 billion; 40 million years | rows 15-17; StatGrid | "With n friends there are 2^n possible lists: with 30 friends, about a billion; with 100, so many that a million computers each checking a billion lists per second would need some 40 million years"; figure 1 "1,024" |
| How much better than try them all | row 18 | "The question since the 1970s has been how much better than "try them all" you can do." |
| Prune, guess, backtrack; base; base 2 | rows 19-20 | "they prune, guess cleverly, and backtrack … each extra variable multiplies the work by a fixed factor, the base. For trying everything the base is 2" |
| 1.334 (Schöning 1999), 1.328 (Liu 2018), 1.308 (PPSZ+Hertli 2014); "about 1.3" | row 21; bars | "Schöning's random walk brought it to 1.334 in 1999, PPSZ with Hertli's analysis to 1.308, Liu's deterministic algorithm to 1.328"; figure 2 years |
| 31 vs 12 digits | row 22 | "2^100 is a 31-digit number, 1.308^100 a 12-digit one" |
| Never near 1 | row 23 | "forty years of very clever work never brought the base close to 1." |
| Impagliazzo & Paturi 1999, ETH | row 24 | "In 1999 Russell Impagliazzo and Ramamohan Paturi turned that experience into a conjecture, the Exponential Time Hypothesis" |
| Lowered, never to 1; fixed multiplier | row 25 | "the base can be lowered but never to 1 … each extra variable will always cost at least that fixed multiplier" |
| 800+ papers, Claude's search, proved only by assuming | row 26; Counter | "a literature search, carried out by Claude, that found more than 800 papers proving at least one result only under ETH or something that implies it" |
| Williams 2019, 70%; field higher | row 27; Counter | "In 2019 Ryan Williams gave two separate estimates: a 70% chance that ETH was true … Most of the field would have put both numbers higher." |
| Base with no floor, sliding to 1 | rows 28, 55 | "the multiplier you pay per extra variable keeps shrinking towards 1 as the problem grows"; "their effective base slides to 1 as n grows" |
| Same wall for every algorithm | row 28 | "the same wall that every SAT algorithm since the 1980s has run into" |
| Dots, links when sharing a friend | row 29 | "Draw each condition as a dot, and join two dots with a line when they mention the same friend." |
| Divide and conquer; two groups → fast | rows 30-31 | "split the drawing in two halves, try every possible answer for just the friends whose lines cross the split … If your friends form two groups that barely know each other, only a few decisions cross the split, and this is enormously faster" |
| Don't choose friends; every cut crosses many | rows 32-33 | "you don't get to choose the friends … every way of splitting the nodes into two halves of comparable size is crossed by a constant fraction of all the edges" |
| Cost stays exponential; earlier ideas lowered the base | row 34 | "takes time 2^Ω(n). Thus earlier divide and conquer ideas only improved the constant in the exponent." |
| Counts can't cancel | row 35 | "counts of solutions are non-negative and cannot cancel." |
| Count, don't decide; harder; sums, not positive | rows 36-38 | "They ask "how many valid guest lists are there?" … in principle much harder … a count is a sum, and a sum is algebra … nothing forces the intermediate terms to be 0 or 1 or even positive" |
| Subtraction, or/and, 4 − 1 = 3 | rows 39-43; Subtraction | "From subtraction, the same as at school … an or ties the two friends together. Count instead all lists, minus the lists that break it. A list breaks it only when Ana stays home and Bea comes, and an and splits cleanly … 4 lists, exactly one … 4 − 1 = 3." |
| Long signed sum; no piece counts; far parts cancel | rows 44-45 | "a long sum of simpler terms with plus and minus signs. No single term is the number of valid lists of anything … choosing which signed pieces to write, so that the ones linking far-apart parts of the problem cancel." |
| Different ways | row 46 | "The two papers then implement it in completely different ways." |
| Big nodes, grid, diagonals | rows 47-48 | "merge clauses into a modest number K of big nodes … place the nodes on a g × g grid. Most edges are diagonals … each rectangle has two diagonals" |
| Rows merged: crossing costs 6 bits (on screen) | row 49; CrossingRewrite | "If you merge each row into one node, a crossing costs 6 bits per block of 3" |
| Two signed pieces; row choice 3 bits; column choice 3 if columns | rows 50-52 | "Read the right-hand side as two terms … That costs 3 bits, half of the 6 … it costs only 3 bits if you merge columns instead." |
| Neither means anything, negative, only sum, cheap in one direction | row 53 | "Neither term means anything combinatorially, they take negative values, and only their sum is a count. But each term is cheap in one direction." |
| 11/12, recursion | rows 54-55 | "the cheaper direction pays at most 11/12 of what was there before. Then it … recurses." "One level shrinks e by a factor of 11/12. Repeat it and e goes to zero" |
| Bars 1, ≤ 0.94, ≤ 0.72, ≤ 0.47 | levels BarCompare | bound e_ℓ ≤ 1.12 (11/12)^ℓ: ℓ=2 → 0.941, ℓ=5 → 0.725, ℓ=10 → 0.469; figure 4 caption "under 0.47 by level 10". (The short showed 0.73 for level 5; 1.12·(11/12)^5 = 0.7249, so 0.72 here.) |
| Never zero, below any target | row 55 | figure 4 caption: "It never reaches zero at any fixed level, but it gets below any δ you name" |
| Degen 1818 St Petersburg, eight squares | row 56 | "the product of two sums of eight squares is again a sum of eight squares. Ferdinand Degen presented it to the St Petersburg Academy in 1818" |
| Graves 1843, octonions; quote | row 57 | "John Graves found it again in 1843 … the octonions, the eight-dimensional cousin of the complex numbers"; "the table of signs of the multiplication of the octonions" |
| Hurwitz 1898, 1/2/4/8; only eight saves | row 58 | "Hurwitz proved in 1898 that such identities exist only for 1, 2, 4 and 8 squares … only eight leaves a gain" |
| Octonions' table broke ETH | row 59 | "So the thing that broke ETH is the multiplication table of the octonions, used to cut bits on a grid." |
| Different door, interpolation; H(0) = count | rows 60-61 | "through a different door: interpolation … H(0) = #F" |
| Easy points split into small groups sharing a few numbers | row 62 | "the variables split into small groups that interact only through a few shared "measurements" … At those points the expensive problem becomes cheap." |
| Polynomial of known degree, exact | row 63 | "Because H is a polynomial of known degree, its values and a few derivatives at the easy points determine it completely … Interpolation here is not an approximation" |
| Swaps, ±1 (sum stays, difference flips) | row 64 | "permutation matrices Π_s that exchange two group labels … each with eigenvalues +1 and −1" (lay reading of the eigenvalues, per the expert review) |
| Window under a bell curve; outside paid separately | row 65 | "interpolates (−1)^j only on a short window of j values, centred where a binomial distribution puts almost all of its mass. Inside the window the construction is exact; the few directions outside it are paid for with explicit measurements." |
| Same bound; coincidence or barrier | row 66; StatGrid | table: 2^O(n/√log n) (OpenAI, sparse) / 2^O(m/√log m) (Anthropic, clause count); "either a coincidence or a hint about where the natural barrier for this family of techniques sits" |
| SWAP = I − 2·singlet; ±1 | row 67; StatGrid | ""Per bit, SWAP = I − 2·singlet", the physicist's way of writing a swap as the identity minus a signed correction"; "swap operators with eigenvalues ±1" |
| Non-negative world: bet held | row 68 | "The non-negative world, where every intermediate number counts solutions of something, is exactly where ETH was true." |
| Nothing faster; 10^10,000; brute force impossible at 100 | rows 69-70 | "Nothing changes in practice … beats the 2^n of brute force only once n > 10^{10 000} … brute force is already impossible at n = 100" |
| P vs NP untouched; n²; reductions | row 71 | "P vs NP is untouched … with work growing like n^2 or n^3 … polynomial-time reductions can blow up the number of variables … For problems with reductions that keep the size linear, it does transfer" |
| Shelf of theorems | row 72 | "Everything proved "under ETH" … has lost its hypothesis. Some of it survives on weaker foundations … now needs a new reason to be true or turns out to be false." |
| Circuit lower bound free | row 73 | "Circuit lower bounds are one of the most stuck areas of complexity theory, and this one came out as a side effect." |
| Lean; OpenAI's Lean bound weaker | row 74; StatGrid | "Bound proved in Lean: weaker … / the main theorem as stated" |
| README quote; reviewers incl. Impagliazzo & Paturi (reportedly) | row 75; KeyQuote | "Lean checks the proofs, but no machine checks that this file says what the paper says"; "according to the coverage, OpenAI handed its result to outside reviewers that include Impagliazzo and Paturi themselves" |
| Paragraph for AI models, "Prove it."; Opus 5.5 rederives weaker form | rows 76-77 | "a section titled "The key idea, in condensed form interpretable by AI models". It is a single paragraph. It starts "The exponential time hypothesis is false!" … ends "Prove it." … Claude Opus 5.5 at high effort can rederive the refutation, in its weaker O(2^δn) form, from that paragraph alone." |
| Three layers | row 78 | "a 49-page paper for people, a Lean development for the kernel, and a one-paragraph hint for a model" |
| Verdict | row 79 | "Two labs, the same week, the same bound."; "ETH is false, twice, independently, with formal proofs, pending the human review that is now under way." |
| Wall / minus sign / count | row 80 | "The wall was the expander, and the way through was a minus sign. Both algorithms count instead of decide" |
| 70-to-30 against, one leading expert | row 81 | "a result that one of the field's leading experts, in 2019, put at 70-to-30 against." |

## Added after Javier's review (2026-11-26)

| Claim | Where | Source |
|---|---|---|
| Top row passes x and y, 3 bits each, 6 in all; row choice: a single 3-bit string crosses | rect-02, rect-04, CrossingRewrite packets | "a crossing costs 6 bits per block of 3: the top row has to tell the bottom row both x and y" / "the two rows only need to agree on the single 3-bit string x ⊕ y = u ⊕ v. That costs 3 bits" |
| Quaternions: i·j = k, j·i = −k; complex: i² = −1 | degen-03, Octonions ladder | Standard algebra; Baez, "The Octonions" (2002), linked in the article's sources |
| Octonions have 7 imaginary units; Fano plane as their multiplication rule, e₁·e₂ = e₄ | degen-04, Octonions ladder | Baez (2002), §2.1, convention e_i e_{i+1} = e_{i+3}; table computed from it and tested (norm multiplicative, test/anim.test.ts) |
| Ladder 1, 2, 4, 8 = reals, complex, quaternions, octonions | Octonions ladder | Article: "Hurwitz proved in 1898 that such identities exist only for 1, 2, 4 and 8 squares"; the algebras are the standard ones (Baez) |
| n² vs the bet's cⁿ (illustrative curves) | Growth | "P vs NP asks whether problems like 3-SAT can be solved in polynomial time, with work growing like n² or n³" |

## F2 scenes (2026-11-26)

| Claim | Where | Source |
|---|---|---|
| One gain came for free, in one of the most stuck corners of the field | circuits-01 | "Circuit lower bounds are one of the most stuck areas of complexity theory, and this one came out as a side effect." |
| A chip as a web of logic gates; proving a problem needs a big chip is very hard | circuits-02, Circuit chip | Same paragraph (circuit lower bounds, Boolean circuits); the gate picture is the standard meaning of a Boolean circuit |
| Ryan Williams: beating brute force on SAT, even slightly, yields circuit lower bounds | circuits-03, label | "Through Ryan Williams's programme, which turns slightly-faster-than-brute-force SAT algorithms into circuit lower bounds" |
| Best known before: about three gates per input (3.1n); now no fixed number per input (no circuits of linear size; OpenAI n√log n) | circuits-03, chart | "both papers get that the class E^NP has no Boolean circuits of linear size. OpenAI's version gives a lower bound of order n√log n. The best known before, over the full binary basis, was 3.1n." Chart curves illustrative |
| Ruler: 100 already impossible, new bound wins only past 10^10,000 | faster, Ruler | "The crossover is beyond 10^10 000 variables" (and the dinner chapter: 100 friends ≈ 40M years) |
| Pile of 800+ papers on the bet; shelf loses its foundation, some on other grounds | built, shelf, Stack | Same claims as the earlier Counter scenes (unchanged narration) |
| Williams 70 / 30 | williams, Stack | Same claim as before (unchanged narration) |
| Same formula 2^O(n/√log n) / 2^O(m/√log m); SWAP = I − 2·singlet; +1/−1 swaps | bounds, rhyme, Rhyme | Same claims as the earlier StatGrid scenes (unchanged narration) |

## Script v3 (Javier's review, 2026-11-27)

Checked by three cold reads (school-maths viewer, mathematician who has not read the papers, expert against the article), three rounds.

| Claim | Where | Source |
|---|---|---|
| A line joins two conditions that mention the same friend; every crossing friend doubles the work | build-01, clustered-01 | "join two dots with a line when they mention the same friend… try every possible answer for just the friends whose lines cross the split" |
| You'd have to stop paying for every crossing friend; counts can't cancel | wall-03 | "To go through the wall you have to stop paying for every crossing bit. And there is no way to do that if every quantity you handle means 'number of solutions'" |
| Big dots, every two share some friends; each keeps its copy; a line checks the copies match | grid-01, grid-02 | "merge clauses into a modest number K of big nodes, so that every pair of big nodes is joined by an edge carrying the same number λ of bits"; the crossing [x = v][y = u] is an equality check between two copies (expert: legitimate reading) |
| Lines inside a row/column are free when rows/columns merge; most lines are diagonal and never free | grid-03, grid-04 | "Most edges are diagonals: they join two nodes in different rows and different columns" |
| Shared friends three at a time; x must match v, y must match u; rows merged → 6 bits | rect-02, rect-03 | "For blocks of 3 bits"; "a crossing costs 6 bits per block of 3: the top row has to tell the bottom row both x and y" |
| 2 × crossing = row piece + column piece, both with the four-corner check; 3 bits in its direction; pieces can be negative, only the sum is a count | rect-04..07 | The identity 2[x=v][y=u] = [x⊕y⊕u⊕v=0](σ(x,y)σ(v,u) + σ(x,u)σ(v,y)); "Neither term means anything combinatorially, they take negative values, and only their sum is a count" |
| 3 bits = 8 values; a match is a sum over the 8 values; two matches = product of two sums of eight; Claude uses the version for pairs | bridge-01, degen-01 | [x=v] = Σ_a [x=a][v=a]. Not in the article: the expert confirmed it is the polarised form of the octonion product (e_x e_y = σ(x,y) e_{x⊕y} gives 2⟨e_x,e_v⟩⟨e_y,e_u⟩ = ⟨e_x e_y, e_v e_u⟩ + ⟨e_x e_u, e_v e_y⟩) |
| Mixed terms cancel in +/− pairs with the right sign rulebook | degen-02 | Standard fact about composition identities (expert: correct, not in the article) |
| (a²+b²)(c²+d²) = (ac − bd)² + (ad + bc)²; complex i² = −1; quaternions ij = k, ji = −k; octonions: seven units besides 1, e₁e₂ = e₄, e₂e₁ = −e₄ | degen-03, degen-04 | Standard algebra (Brahmagupta–Fibonacci identity; Baez, "The Octonions"); the Fano labelling is checked by test/anim.test.ts |
| Degen's signs are the octonion table; "the table of signs of the multiplication of the octonions" | octonions-01 | "Graves found it again in 1843 while showing that the norm of the octonions is multiplicative. The sign function σ … is, in the paper's words, 'the table of signs of the multiplication of the octonions, with the basis elements renamed'" |
| Halving a piece doesn't halve the bill; per group of three, 11 bits where two crossings cost 12 (3 + 6 + 1 + 1) | bill-01 | "the expansion is grouped by how many blocks took the column choice… Per block, the two directions together cost 3 + 6 + 1 + 1 = 11 bits against the 12 of two crossings" |
| Hurwitz 1898: only 1, 2, 4, 8; two or four save nothing, eight saves a twelfth; 8 values = 3 bits | hurwitz-01 | "such identities exist only for 1, 2, 4 and 8 squares … under the simple bit count it uses, only eight leaves a gain: two squares break even, four break even, eight give 11 out of 12" |
| Base per bit: 2 → ≈ 1.92 (level 2) → ≈ 1.65 (level 5) → ≈ 1.38 (level 10); level 1 gains nothing; different ruler from the 1.3 per friend | levels-02, levels-03, bars | "2^e is the base, paid per bit instead of per variable"; e_ℓ ≤ 1.12 (11/12)^ℓ, so 2^0.941, 2^0.725, 2^0.469; level 1 ≈ 1.03 (figure) |
| A bigger dinner allows another level | levels-03 | "each level needs vastly more nodes, K_ℓ = 9K_{ℓ−1}^16 starting from 64" |
| For a hard puzzle the bits can be kept in proportion to the friends, so the per-friend base also slides to 1 | perfriend-01 | "S, the number of bits on the edges, proportional to the size of the formula"; bound 2^O(m/√log m) for sparse formulas, any formula 2^O(n log log n/√log n) (expert: safe wording) |
| OpenAI: each friend replaced by a blend weighted by polynomials in T; T = 0 the original; T = 1…Q small groups; a polynomial of known degree, a few readings, exact | curve-02..04 | "replace each variable occurrence inside each clause by a linear combination of variables whose coefficients are polynomials in T … H(0) = #F … Because H is a polynomial of known degree, its values and a few derivatives at the easy points determine it completely" |
| Blends built from swaps; swap: sum stays, difference flips; sign by parity; a second polynomial copies the zigzag only in a window under a bell curve; higher degree = more readings; outside paid separately; exact | swaps-01..05 | "they must respect a different grouping at each of the Q points … built out of swaps … eigenvalues +1 and −1 … multiplied by (−1)^j … f interpolates (−1)^j only on a short window … where a binomial distribution puts almost all of its mass … the few directions outside it are paid for with explicit measurements"; "low degree in T, or you need too many Taylor coefficients" |
| Same form of running time, 2^O(n log log n / √log n) for 3-SAT | bounds, Rhyme | Article table, "Bound, any formula" (Anthropic's k² is constant for 3-SAT) |
| About 10^80 atoms in the observable universe | faster-02, Ruler | External, standard estimate (not in the article) |
| P vs NP: work growing like a polynomial, n² or n³ | pvsnp-02 | "with work growing like n² or n³" |
| Results in more than 800 papers lost their support; "if the bet holds, then…" stays true | shelf-01 | "more than 800 papers proving at least one result only under ETH" |
| A fast enough SAT algorithm yields a circuit lower bound; the old speed-ups weren't the right kind; for some problem in a hard class, ~3 gates per input before, now no fixed number | circuits-03 | "turns slightly-faster-than-brute-force SAT algorithms into circuit lower bounds … E^NP has no Boolean circuits of linear size … best known before … 3.1n" (the old ones did not give it, since the bound was 3.1n) |
| Reviewers including Impagliazzo and Paturi, the two who made the bet in 1999 | review-01 | "outside reviewers that include Impagliazzo and Paturi themselves"; eth1999 line |
