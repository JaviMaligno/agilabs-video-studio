# Video script (narration, numbered; what is on screen in [brackets])

## Intro
1. Four friends, three conditions for a dinner. Is there one guest list that works for all of them? [A dinner table with four friends (Ana, Bea, Carlos, Diego) as drawn portraits; three condition cards on the right; friends walk to a seat (yes) or away from it (no) as each condition pulls them; a "?" on the table.]
2. That little puzzle is the reference hard problem of computer science. For twenty-seven years, a famous bet said that however clever you got, its cost would always explode exponentially. [Same table, the conditions keep moving people in and out without ever settling.]
3. On 26 October, OpenAI and Anthropic each published a proof that the bet is wrong, within hours of each other. Both were found by AI models the labs haven't released. [Two paper cards slide in: OpenAI, Anthropic (Claude).]
4. They hit the same wall, and they got through it the same way: with a minus sign. One of them borrowed it from 1818. [A big minus sign between the cards; a "1818" tag.]
5. I read both papers. Here's the puzzle, the bet, the wall, the minus sign, and a paragraph at the end of one paper that ends in two words. [A route map of five chips, each lighting on the word that names it.]

## Chapter 1 · The dinner party
6. Say you're organising a dinner, and your friends have sent conditions. [Friends walk in.]
7. "Ana comes, or Bea doesn't." [Card slides in; Ana and Bea step towards it.]
8. "Carlos or Diego, at least one." [Card; Carlos and Diego step towards it.]
9. "Not Ana, Bea and Carlos together." [Card; Ana, Bea, Carlos step towards it.]
10. Each friend is a yes or a no. Each condition names at most three friends. [Two friends sit at the table (yes), two stay standing (no), yes/no badges.]
11. Is there a guest list that meets every condition at once? That's 3-SAT: can all the conditions be satisfied together? [The conditions tug people in and out; a "3-SAT · satisfiability" stamp lands on the table.]
12. It looks like a parlour puzzle, and it is the puzzle. In 1971 Stephen Cook showed that a huge family of problems can be translated into it: timetables, delivery routes, checking a chip for bugs, Sudoku. [Icons of those problems flow into the 3-SAT card.]
13. Solve 3-SAT fast, and you'd solve all of them fast.
14. What makes it hard is an asymmetry. Checking a guest list is easy: one pass over the conditions. [Friends walk to one list (Ana yes, Bea no, Carlos yes, Diego no); each card ticks green.]
15. Finding one is another matter: every friend you add doubles the lists to try. [Squares doubling.]
16. With thirty friends, that's about a billion lists. ["≈ 1 billion".]
17. With a hundred, a million computers, each checking a billion lists a second, [A row of computers.]
18. would need some 40 million years. ["40 million years".]
19. So the real question has always been: how much better than "try them all" can you do?

## Chapter 2 · The bet
20. The best algorithms don't try everything. They prune, guess cleverly, and backtrack. [A yes/no search tree; branches that already break a condition get cut.]
21. But each extra friend still multiplies the work by a fixed factor, the base. [A dial labelled "base".]
22. For trying everything, the base is 2. [Dial at 2.]
23. Forty years of very clever work brought it down to about 1.3. [Dial slides to 1.3; bars of famous algorithms.]
24. That sounds small, and it's enormous. With a hundred friends, it's a 12-digit number instead of a 31-digit one. [Two numbers of digits.]
25. But nobody got the base anywhere near 1.
26. In 1999 Russell Impagliazzo and Ramamohan Paturi turned that experience into a bet: the Exponential Time Hypothesis. [Names and "1999 · the bet".]
27. The base can be lowered, but never to 1. However clever you are, every extra friend costs at least some fixed multiplier. [A floor drawn above 1 on the dial.]
28. And people built on it. Claude searched the literature for Anthropic's paper and found more than 800 papers with at least one result proved only by assuming the bet. [A tall stack of papers resting on the bet.]
29. In 2019 Ryan Williams, one of the field's leading experts, gave it a 70% chance of being true. Most of the field would have put it higher. ["70%" on the stack.]
30. So breaking the bet doesn't need a base of 1. It needs a base with no floor: one that keeps sliding towards 1 as the dinner grows. And every algorithm hit the same wall first. [The dial needle sliding towards 1, the floor gone.]

## Chapter 3 · The wall
31. Draw each condition as a dot. When two conditions mention the same friend, join them with a line: that friend ties them together. [Dots and lines appear; a line lights with the shared friend's portrait on it.]
32. The natural shortcut is divide and conquer: split the drawing in two, try every answer for just the friends whose lines cross the split, and solve each half on its own. Every friend on a crossing line doubles the work. [A cut line; crossing lines lit; "×2 per crossing friend".]
33. If your friends form two groups that barely know each other, only a few lines cross, and that's enormously faster. [Two clusters, two crossing lines.]
34. But you don't get to choose your friends. [The drawing tangles.]
35. In the hard puzzles, the drawing is tangled everywhere: every way of cutting it in half crosses a big share of all the lines. [Several cuts, each crossing many lines.]
36. That's the wall. However you plan the cuts, you pay for every crossing friend, and the cost stays exponential. Earlier ideas only lowered the base.
37. To get through, you'd have to stop paying for every crossing friend: some costs would have to cancel out instead of adding up. And as long as every number you handle counts guest lists, nothing can cancel: a count is never negative.

## Chapter 4 · Counting with minus signs
38. So both papers do something that sounds backwards. [The dinner, still tugging.]
39. They don't ask whether a guest list works. They ask how many guest lists work, exactly. [Banner on the table: "stop deciding · start counting".]
40. That's more than you need: a count tells you whether a list exists, and much more. But a count is a sum, and you can rearrange a sum: nothing forces the pieces in the middle to be positive.
41. Where would a negative number come from? From subtraction, the same as at school. [Ana and Bea, four possible lists.]
42. Take "Ana comes, or Bea doesn't". Counting the lists that meet it is awkward: an "or" ties the two friends together.
43. So count all the lists, minus the ones that break it. ["4 − ?"]
44. A list breaks it only when Ana stays home and Bea comes. And an "and" splits cleanly, one friend at a time. [The breaking list crossed out.]
45. Four lists, one breaks it: four minus one, three. ["4 − 1 = 3".]
46. Do that for every condition and multiply out, and the count becomes a long sum of pieces with plus and minus signs. Only the total is the number of guest lists. [A long row of + and − pieces.]
47. But each piece splits easily. The whole work is choosing the pieces so that the ones tying far corners of the drawing together cancel out. [Pairs of pieces cancelling.]
48. That's the move both labs share. Then each one made it in its own way. [Two doors: "Claude: a grid + an identity from 1818", "OpenAI: deform, then read back".]

## Chapter 5 · An identity from 1818 (Claude's route)
49. Claude's proof stays with the drawing. It bundles the conditions into big dots, so that every two big dots share some friends, and lays the big dots out on a grid. [Big dots on a 4×4 grid; lines between every pair, faint.]
50. Each big dot keeps its own copy of the answers for its friends. Every line is a check: for the friends two big dots share, their two copies must match. [Zoom on one line: each end shows its copy as yes/no chips; "must match".]
51. Divide and conquer on a grid means merging each row into one piece, or each column. A line inside a row is free if you merge rows: the merged piece checks it on its own. A line inside a column is free if you merge columns. [Rows merge into bands: lines inside them go grey ("free"); vertical lines stay lit. Then columns merge: lines inside columns go grey.]
52. But most lines are diagonal: they join a different row and a different column. Whichever way you merge, a diagonal leaves its piece, so the answers it checks have to be carried across. Those are the expensive ones. [Diagonal lines light amber and stay lit in both cases.]
53. Take one rectangle of the grid. Its two diagonals are two checks across it. [One rectangle: corners x, y (top), u, v (bottom); two diagonal lines.]
54. The algorithm takes the friends two big dots share three at a time; we'll see why three. Write yes as 1 and no as 0: the top-left corner's copy is a string, x, and it must match v, the bottom-right corner's copy of the same three friends. Likewise y must match u. [yes/no chips at each corner turn into 3-bit strings; "x = v" and "y = u" on the diagonals.]
55. Merge the rows, and the top row has to pass both strings down: three bits each, six in all, and every bit doubles the work. That's the expensive part. [A row cut; x and y packets travel down; "3 + 3 = 6 bits".]
56. Here comes the identity. Score a match as 1 and a mismatch as 0. It rewrites the two diagonal checks as two pieces added together: 2 × (x matches v) × (y matches u) = a row piece + a column piece. [The equation on screen, schematically, with the two pieces drawn under it.]
57. In the row piece, the corners are tied only along the rows, by ties worth plus one or minus one, plus one three-bit check of all four corners together. Merge rows, and only those three bits cross. [Row piece: top and bottom pairs tied, a four-corner check; one 3-bit packet crosses: "3 bits".]
58. The column piece is tied only along the columns, with the same four-corner check. Merge columns, and only those three bits cross. [Column piece: left and right pairs tied; one 3-bit packet across the column cut.]
59. Neither piece is a count. They can be negative. Only their sum is. That's where the minus sign does its work: it lets the expensive diagonal checks split into pieces that are each cheap in one direction. [The "+" glows; "only the sum is a count".]
60. Where does an identity like that come from? Here's the link: a three-bit string has eight possible values, 000 to 111. So a match is a sum over those eight: for each value, one if x and v both take it, zero if not. And two matches multiplied are a product of two sums of eight terms. [3 bits → 8 values: 000 … 111; two sums of eight multiplied.]
61. That's the shape of an identity Ferdinand Degen presented in St Petersburg in 1818: multiply two sums of eight squares, and you get a sum of eight squares again. Claude uses its version for pairs instead of squares. [Degen's identity written out; "1818 · Degen".]
62. Multiply it out, and a crowd of mixed terms appears. They all cancel in pairs, one plus, one minus. That only works with the right rulebook of signs. [Mixed terms appear and vanish in +/− pairs.]
63. With two squares it's school algebra: (a² + b²)(c² + d²) = (ac − bd)² + (ad + bc)². Notice the minus: it's the complex numbers' rule, i squared equals minus one. The first rulebook where order matters is the quaternions': i times j is k, but j times i is minus k. Swap the order, and the sign flips. [Ladder: real 1×1=1, complex i²=−1, quaternions ij=k, ji=−k with the minus lit.]
64. Eight squares need the octonions', found by John Graves in 1843: seven new units besides 1, and this triangle as their rulebook. Follow an arrow: e₁ times e₂ gives e₄. Go against it, e₂ times e₁, and you get minus e₄. [Fano triangle with 7 points; one line lit, a marker runs along the arrows: "e₁·e₂ = e₄", then backwards "e₂·e₁ = −e₄".]
65. Degen's signs are that same table, before anyone had named the octonions. Claude's signs are, in the paper's words, "the table of signs of the multiplication of the octonions". [The full 8×8 multiplication table with its minus signs lit.]
66. But halving a piece doesn't halve the bill. A real term mixes the two kinds of piece, one group of three friends at a time, so whichever way you merge, some groups are cheap, some still pay full price, and the bookkeeping costs a little extra. Per group of three friends, the paper counts eleven bits where two crossings used to cost twelve. [On screen: "two crossings: 6 + 6 = 12 bits" → "3 (cheap piece) + 6 (full price) + 1 + 1 (bookkeeping) = 11". A row of 3-friend groups, some marked "row", some "column"; under a row merge the column ones stay amber; "bill: 11/12".]
67. Why eight? Hurwitz proved in 1898 that identities like this exist only for 1, 2, 4 and 8 squares. By the paper's count, two or four save nothing. Eight saves that twelfth. And eight values is three bits: that's why the friends go three at a time. [Four boxes 1, 2, 4, 8 with "0 bits, 1 bit, 2 bits, 3 bits"; under 2 and 4 "no saving"; under 8 "11/12", lit.]
68. Eleven twelfths of the crossing bits. Then the algorithm does it all again, one level down, on the merged pieces, and again, as long as the dinner is big enough. [The grid shrinks into a smaller grid, repeatedly.]
69. This cost is measured per bit on the lines, a different ruler from the 1.3 per friend, so the numbers can't be compared directly. On this ruler, trying everything has a base of 2. The first level gains nothing; after that, each level cuts the exponent by a twelfth, and the base heads towards 1: about 1.9 by the second level, 1.65 by the fifth, under 1.4 by the tenth. A bigger dinner allows another level, and then another. [Base bars per level, titled "base per bit": 2 (try everything), ≈1.92 (level 2), ≈1.65 (level 5), ≈1.38 (level 10), an arrow continuing towards 1.]
69b. And for a hard puzzle, the bits on the lines can be kept in proportion to the number of friends. So a base per bit that slides towards 1 is a base per friend that slides towards 1 too. That's a base with no floor, and that's what breaks the bet. [The per-bit dial and the per-friend dial of chapter 2 side by side, both needles sliding to 1, the floor gone.]
70. So in Claude's proof, what broke the bet is a saving of one twelfth, taken from the octonions' multiplication table and repeated level after level.

## Chapter 6 · Deform, then read back (OpenAI's route)
71. OpenAI went through the same minus sign by a different door.
72. Written as arithmetic, a condition is a small formula in the friends' ones and zeros, like the "all, minus the ones that break it" we saw. Inside every condition, OpenAI replaces each friend by a blend of friends, weighted by numbers that depend on a dial, T. At T equals zero, the blend is just that friend: the original problem, and the count you want, hard to get. [A friend's portrait turning into a blend of several; the dial T at 0.]
73. At T equals one, two, three and a few more, the blends are chosen so the friends fall into small groups that barely interact, like friend groups that barely know each other. There, the count is cheap. [Easy points light along T.]
74. Because the weights are polynomials in T, the result is a polynomial in T of known degree. A few cheap readings pin that curve down exactly, and you read off its value at zero. [Curve H(T) through the easy points; arrow back to T=0: "exact".]
75. The catch: each easy point needs a different grouping, and one set of blends has to produce all of them without the degree blowing up. That's the hard part, and OpenAI builds the blends out of swaps, which move friends from one grouping to another. [Groups exchanging members.]
76. A swap hides a sign: swap two things, and their sum stays put while their difference flips. Plus one, minus one. [Two values a, b; a+b stays, a−b becomes b−a: "+1", "−1".]
77. Apply many swaps at once, and the sign depends on how many parts flipped: plus for an even number, minus for an odd one. The construction needs a second polynomial, this time in how many parts flipped, that copies that zigzag. [Dots alternating +1, −1, +1, −1 along an axis.]
78. A polynomial that zigzags everywhere needs a high degree, and a higher degree means more readings, which is the expensive part. But how many parts flip is like counting heads in many coin tosses: it almost always lands near the middle. [A bell curve under the dots.]
79. So OpenAI's polynomial only zigzags there, in a narrow window under the bell curve, and pays separately for the few cases outside. Those plus and minus ones are the signs that let the pieces cancel. Nothing is approximated. [The polynomial follows the zigzag only inside the window; tails "paid separately".]

## Chapter 7 · Same wall, same minus sign
80. Side by side, the two proofs land on the same form of running time, the same formula. Either that's a coincidence, or a hint about where this family of tricks runs out. [The two bounds side by side, both "2^O(n · log log n / √log n)", the exponent growing slower than any fixed fraction of n.]
81. Both solve a harder problem so they can use signed numbers. In the world where every number counts guest lists, nobody broke the bet. [Two doors meeting at the minus sign.]

## Chapter 8 · What changes, and what doesn't
82. So, does your software get any faster? ["Does your software get any faster?"]
83. No. Anthropic's paper is blunt. [A ruler of sizes.]
84. Its bound only beats trying every list past 10^10,000 friends. The whole observable universe has about 10^80 atoms. Trying every list is already impossible at 100. [Ruler: "100: already impossible", "10^80: atoms in the universe", "10^10,000: where it starts to win".]
85. P versus NP, the million-dollar question, is untouched. [Graph.]
86. It asks for work that grows like a polynomial, n squared or n cubed, far gentler than anything here. [n² drawn, then the exponential.]
87. And the speed-up only reaches problems that translate without growing much.
88. What changed is a shelf of theorems. Every "if the bet holds, then…" is still true, but results in more than 800 papers lost their support. Some stand on other grounds; much of it now needs a new reason to be believed. [The stack of 800 papers wobbles; some fall.]
89. And one gain came for free, in one of the most stuck corners of the field. [A chip.]
90. Think of a chip as a web of logic gates. Proving that some problem needs a big chip, more gates than any clever design can save, is one of the hardest things to prove. [Gates wiring up.]
91. Ryan Williams showed that a fast enough SAT algorithm yields exactly that kind of proof. The old speed-ups weren't the right kind. These are. So both papers get one: for some problem in a certain very hard class, the best known was about three gates per input. Now no fixed number of gates per input is enough. ["3.1 gates per input" → "no fixed number".]

## Chapter 9 · A proof that fits in a prompt
92. Both proofs are checked line by line by Lean, a program that verifies mathematics mechanically. [A Lean file with ticks.]
93. But no machine checks that the file states what the paper claims. People check that, and OpenAI reportedly handed its result to reviewers including Impagliazzo and Paturi, the two who made the bet in 1999. [Gap between the Lean file and the paper: "no machine checks this"; two magnifying glasses; "Impagliazzo & Paturi · made the bet in 1999".]
94. One more detail stays with me. At the end of Anthropic's notes there's a single paragraph, written for AI models. [The paragraph card.]
95. It ends: "Prove it." ["Prove it." typed.]
96. They say Claude Opus 5.5 can rederive the result, in a weaker form, from that paragraph alone.
97. So a proof now comes in three layers: 49 pages for people, a Lean file for the checker, and one paragraph for a model. [Three stacked layers.]
98. Two labs, the same week, the same bound. The bet is false, pending the human review now under way.
99. The puzzle was a dinner. The bet said its cost would always explode. The wall was the tangle, and the way through was a minus sign: stop deciding, start counting, and let the pieces cancel. [Recap: four tiles with small drawings, lit one by one: the dinner table, the base dial with its floor, the tangled drawing, the minus sign.]
100. ~~In 2019, one of the field's leading experts put this at seventy to thirty against. Now it's something the models can find.~~ (cut 28/11: the video ends on "let the pieces cancel")
