// The Exponential Time Hypothesis Fell Twice — the long YouTube explainer (EN, landscape, 9 chapters).
// Narration from script.md v0.2, rows 1-81 in order, verbatim. It carries everything the two
// shorts said (the dinner party; the wall and the minus sign), told on the same dinner.
//
// Component contract (each bespoke component reads `mode` and the scene's beats, one per line):
//   DinnerParty     cold (intro) | stamp | intro | check | closer | endtail
//   TwoPapers       papers (rows 3-5) | doors (row 46)
//   ExpanderCut     build | clustered | tangle | wall
//   Subtraction     subtract (rows 39-43) | expand (rows 44-45)
//   CrossingRewrite grid (row 47) | rect (rows 48-53)
//   Interpolate     curve (rows 60-63) | swaps (rows 64-65)
//   Octonions       ladder (rows 56-58 + two lines on i, j, k and the Fano plane) | table (row 59)
//   Growth          the P vs NP scene (row 67): n², then the bet's exponential
import type { Cuts, Scene, Tone } from './types.ts';
import { anim, intro, say, videos, type Spec } from './narrate.ts';
import { handOverAt } from './timing.ts';

const CONFIDENT: Tone = { emotion: 'confident' };
const CURIOUS: Tone = { emotion: 'curious' };
const AMAZED: Tone = { emotion: 'amazed' };

/** What the TTS reads where the caption keeps digits or symbols. */
const SPOKEN: [RegExp, string][] = [
  [/That's 3-SAT:/g, "That's three sat:"],
  [/3-SAT/g, 'three-SAT'],
  [/10\^10,000|10¹⁰⁰⁰⁰/g, 'ten to the ten thousand'],
  [/2¹⁰⁰/g, 'two to the hundred'],
  [/\bOn 26 October\b/g, 'On the twenty-sixth of October'],
  [/\b1818\b/g, 'eighteen eighteen'],
  [/\b1843\b/g, 'eighteen forty-three'],
  [/\b1898\b/g, 'eighteen ninety-eight'],
  [/\b1999\b/g, 'nineteen ninety-nine'],
  [/\b1971\b/g, 'nineteen seventy-one'],
  [/\b2019\b/g, 'twenty nineteen'],
  [/\b70%/g, 'seventy percent'],
  [/\babout 1\.3\b/g, 'about one point three'],
  [/\bOpus 5\.5\b/g, 'Opus five point five'],
  [/\b40 million\b/g, 'forty million'],
  [/\bmore than 800\b/g, 'more than eight hundred'],
  [/\b49 pages\b/g, 'forty-nine pages'],
  [/\b6 bits\b/g, 'six bits'],
  [/10\^80|10⁸⁰/g, 'ten to the eighty'],
  [/\b000 to 111\b/g, 'zero zero zero to one one one'],
  [/\bSt Petersburg\b/g, 'Saint Petersburg'],
  [/\bthe 1\.3 per friend\b/g, 'the one point three per friend'],
  [/\babout 1\.9\b/g, 'about one point nine'],
  [/\b1\.65\b/g, 'one point six five'],
  [/\bunder 1\.4\b/g, 'under one point four'],
  [/\btowards 1\b/g, 'towards one'],
  [/\bfor 1, 2, 4 and 8\b/g, 'for one, two, four and eight'],
  [/e₁/g, 'e one'],
  [/e₂/g, 'e two'],
  [/e₄/g, 'e four'],
  [/\b12-digit\b/g, 'twelve-digit'],
  [/\b31-digit\b/g, 'thirty-one-digit'],
  [/\bat 100\b/g, 'at a hundred'],
  [/\b1, 2, 4 and 8\b/g, 'one, two, four and eight'],
  [/\bis 2\./g, 'is two.'],
  [/\ba base of 1\b/g, 'a base of one'],
  [/\btowards 1\b/g, 'towards one'],
  [/\bnear 1\b/g, 'near one'],
  [/\bnever to 1\b/g, 'never to one'],
  [/"/g, ''],
];

/** One narration line (EN only): `say` with the spoken form worked out from SPOKEN. */
const s = (at: number, en: string, tone?: Tone): Spec => {
  const spoken = SPOKEN.reduce((t, [re, to]) => t.replace(re, to), en);
  return say(at, en, '', spoken !== en ? { en: spoken } : undefined, tone);
};

const scenes = (): Scene[] => [
  // ── 0 · Intro. Cold open: the dinner already on screen, chips flickering, "?" over the list.
  intro('coldopen', [s(0.1, 'Four friends, three conditions for a dinner. Is there one guest list that works for all of them?', CURIOUS)], 4, {
    name: 'DinnerParty',
    // Frame 0 already shows the first list checked (✓ ✓ ✗), not three blank cards.
    props: { mode: 'cold', lead: 1.0 },
  }),
  anim('bethook', 'DinnerParty', { mode: 'cold' }, [
    s(0.8, 'That little puzzle is the reference hard problem of computer science. For twenty-seven years, a famous bet said that however clever you got, its cost would always explode exponentially.'),
  ], {}),
  anim('papers', 'TwoPapers', {
    mode: 'papers',
    marks: { minus: [1, 'minus'], tag: [1, 'borrowed'], puzzle: [2, 'puzzle'], bet: [2, 'bet'], wall: [2, 'wall'], sign: [2, 'sign'], words: [2, 'two'] },
    cameos: [{ pose: 'laptop', at: [2, 'read'], dur: 2.6 }] }, [
    s(0.2, "On 26 October, OpenAI and Anthropic each published a proof that the bet is wrong, within hours of each other. Both were found by AI models the labs haven't released.", AMAZED),
    s(0, 'They hit the same wall, and they got through it the same way: with a minus sign. One of them borrowed it from 1818.'),
    s(0, "I read both papers. Here's the puzzle, the bet, the wall, the minus sign, and a paragraph at the end of one paper that ends in two words."),
  ]),

  // ── 1 · The dinner party
  anim('dinner', 'DinnerParty', { mode: 'intro', enter: 2.6 }, [
    s(0.2, "Say you're organising a dinner, and your friends have sent conditions."),
    s(0, '"Ana comes, or Bea doesn\'t."'),
    s(0, '"Carlos or Diego, at least one."'),
    s(0, '"Not Ana, Bea and Carlos together."'),
    s(0, 'Each friend is a yes or a no. Each condition names at most three friends.'),
  ], { chapter: 'The dinner party' }),
  anim('sat', 'DinnerParty', { mode: 'stamp', lead: -0.8 }, [
    s(0.2, "Is there a guest list that meets every condition at once? That's 3-SAT: can all the conditions be satisfied together?"),
  ], { min: 7 }),
  anim('cook', 'Translate', {}, [
    s(0.2, 'It looks like a parlour puzzle, and it is the puzzle. In 1971 Stephen Cook showed that a huge family of problems can be translated into it: timetables, delivery routes, checking a chip for bugs, Sudoku.'),
    s(0, "Solve 3-SAT fast, and you'd solve all of them fast."),
  ]),
  anim('check', 'DinnerParty', { mode: 'check' }, [
    s(0.2, 'What makes it hard is an asymmetry. Checking a guest list is easy: one pass over the conditions.'),
  ], { min: 7 }),
  anim('finding', 'Doubling', {}, [
    s(0.2, 'Finding one is another matter: every friend you add doubles the lists to try.'),
    s(0, "With thirty friends, that's about a billion lists."),
    s(0, 'With a hundred, a million computers, each checking a billion lists a second,'),
    s(0, 'would need some 40 million years.'),
    s(0, 'So the real question has always been: how much better than "try them all" can you do?', CURIOUS),
  ]),

  // ── 2 · The bet
  // The yes/no tree enters after the chapter card: cut what already breaks a condition, guess deep, step back.
  anim('prune', 'SearchTree', { enter: 2.5 }, [
    s(0.2, "The best algorithms don't try everything. They prune, guess cleverly, and backtrack."),
  ], { chapter: 'The bet', min: 8 }),
  anim('factor', 'BaseDial', { mode: 'factor' }, [
    s(0.2, 'But each extra friend still multiplies the work by a fixed factor, the base.'),
  ]),
  anim('bases', 'BaseDial', { mode: 'bases' }, [
    s(0.2, 'For trying everything, the base is 2.'),
    s(0, 'Forty years of very clever work brought it down to about 1.3.'),
  ]),
  anim('digits', 'BaseDial', { mode: 'digits' }, [
    s(0.2, "That sounds small, and it's enormous."),
    s(0, "With a hundred friends, it's a 12-digit number instead of a 31-digit one."),
    s(0, 'But nobody got the base anywhere near 1.'),
  ]),
  anim('eth1999', 'BaseDial', { mode: 'eth1999' }, [
    s(0.2, 'In 1999 Russell Impagliazzo and Ramamohan Paturi turned that experience into a bet: the Exponential Time Hypothesis.'),
  ]),
  anim('eth', 'BaseDial', { mode: 'eth' }, [
    s(0.2, 'The base can be lowered, but never to 1. However clever you are, every extra friend costs at least some fixed multiplier.'),
  ]),
  anim('built', 'Stack', { mode: 'built' }, [
    s(0.2, 'And people built on it. Claude searched the literature for Anthropic\'s paper and found more than 800 papers with at least one result proved only by assuming the bet.'),
  ]),
  anim('williams', 'Stack', { mode: 'williams' }, [
    s(0.2, "In 2019 Ryan Williams, one of the field's leading experts, gave it a 70% chance of being true. Most of the field would have put it higher."),
  ]),
  anim('nofloor', 'BaseDial', { mode: 'nofloor' }, [
    s(0.2, "So breaking the bet doesn't need a base of 1. It needs a base with no floor: one that keeps sliding towards 1 as the dinner grows. And every algorithm hit the same wall first."),
  ]),

  // ── 3 · The wall
  anim('build', 'ExpanderCut', { mode: 'build' }, [
    s(0.2, 'Draw each condition as a dot. When two conditions mention the same friend, join them with a line: that friend ties them together.'),
  ], { chapter: 'The wall', min: 6 }),
  anim('clustered', 'ExpanderCut', { mode: 'clustered' }, [
    s(0.2, 'The natural shortcut is divide and conquer: split the drawing in two, try every answer for just the friends on the lines that cross the split, and solve each half on its own. Every crossing friend doubles the work.'),
    s(0, "If your friends form two groups that barely know each other, only a few lines cross, and that's enormously faster."),
  ]),
  anim('tangle', 'ExpanderCut', { mode: 'tangle' }, [s(0.2, "But you don't get to choose your friends.")], { min: 3.5 }),
  anim('wall', 'ExpanderCut', { mode: 'wall' }, [
    s(0.2, 'In the hard puzzles, the drawing is tangled everywhere: every way of cutting it in half crosses a big share of all the lines.'),
    s(0, "That's the wall. However you plan the cuts, you pay for every crossing friend, and the cost stays exponential. Earlier ideas only lowered the base."),
    s(0, "To get through, you'd have to stop paying for every crossing friend: some costs would have to cancel out instead of adding up. And as long as an algorithm only tries answers and checks them, every answer it tries adds to the bill: nothing can cancel."),
  ], {}),

  // ── 4 · Count, don't decide
  anim('backwards', 'DinnerParty', { mode: 'cold', enter: 3.1 }, [s(0.2, 'So both papers do something that sounds backwards.')], { chapter: 'Counting with minus signs', card: 3.1, min: 4.5 }),
  // The dinner carries on (no text-only card): the tug goes on and "stop deciding · start counting" lands.
  anim('count', 'DinnerParty', { mode: 'count' }, [
    s(0.2, "They don't ask whether a guest list works. They ask how many guest lists work, exactly."),
    s(0, "That's more than you need: a count tells you whether a list exists, and much more. But a count is a sum, and you can rearrange a sum: nothing forces the pieces in the middle to be positive."),
  ]),
  anim('subtract', 'Subtraction', { mode: 'subtract' }, [
    s(0.2, 'Where would a negative number come from? From subtraction, the same as at school.', CURIOUS),
    s(0, 'Take "Ana comes, or Bea doesn\'t". Counting the lists that meet it is awkward: an "or" ties the two friends together.'),
    s(0, 'So count all the lists, minus the ones that break it.'),
    s(0, 'A list breaks it only when Ana stays home and Bea comes. And an "and" splits cleanly, one friend at a time.'),
    s(0, 'Four lists, one breaks it: four minus one, three.'),
  ], { min: 4 }),
  anim('expand', 'Subtraction', { mode: 'expand', marks: { head: [0, 'sum'], name: [0, 'principle'], total: [2, 'total'], far: [2, 'expensive'] } }, [
    s(0.2, 'Do that for every condition: all the lists, minus the ones that break the first, minus the ones that break the second, then add back the lists subtracted twice and so on. The count becomes a long sum, some pieces added, some subtracted. That is the inclusion–exclusion principle.'),
    s(0, 'Each piece is still a count, and an easy one: breaking a condition pins its friends down, one at a time. But there are far too many pieces.'),
    s(0, "So both papers rewrite the sum into other pieces, ones that don't count guest lists on their own and can even be negative. Only the total has to stay the count. That freedom is what lets the expensive pieces, the ones tying far corners of the drawing together, cancel out."),
  ], { min: 4 }),
  anim('doors', 'TwoPapers', { mode: 'doors' }, [s(0.2, "That's the move both labs share. Then each one made it in its own way.")], { min: 7 }),

  // ── 5 · An identity from 1818 (Claude's route)
  // grid (4 beats): big dots, every pair linked; one line zoomed, two copies "must match"; rows merge
  // then columns merge, the lines inside each going grey; the diagonals light amber and stay.
  anim('grid', 'CrossingRewrite', { mode: 'grid' }, [
    s(0.2, "Claude's proof stays with the drawing. It bundles the conditions into big dots, so that every two big dots share some friends, and lays the big dots out on a grid."),
    s(0, 'Each big dot keeps its own copy of the answers for its friends. Every line is a check: for the friends two big dots share, their two copies must match.'),
    s(0, "The grid isn't a map of anything. It just gives two ways to split the drawing: merge each row into one part, or each column. Merge the rows, and a line between two big dots in the same row stays inside one part: it crosses nothing and adds nothing to the bill. Merge the columns, and the same goes for a line inside a column."),
    s(0, 'But most lines are diagonal: they join a different row and a different column. They cross the split whichever way you cut, and every crossing friend doubles the work. Those are the expensive ones.'),
  ], { chapter: 'An identity from 1818' }),
  anim('rect', 'CrossingRewrite', { mode: 'rect' }, [
    s(0.2, 'Take one rectangle of the grid. Its two diagonals are two checks across it.'),
    s(0, "The algorithm takes the friends two big dots share three at a time; we'll see why three. Write yes as 1 and no as 0: the top-left corner's copy is a string, x, and it must match v, the bottom-right corner's copy of the same three friends. Likewise y must match u."),
    s(0, "Merge the rows, and the top row has to pass both strings down: three bits each, six in all, and every bit doubles the work. That's the expensive part."),
    s(0, 'Here comes the identity. Score a match as 1 and a mismatch as 0. It rewrites the two diagonal checks as two pieces added together: a row piece plus a column piece.'),
    s(0, "In the row piece, the two corners of each row get a tie, worth plus one or minus one depending on their two strings, read from a table of signs we'll meet in a moment. Then one three-bit check of all four corners together. Merge rows, and only those three bits cross."),
    s(0, 'The column piece is tied only along the columns, with the same four-corner check. Merge columns, and only those three bits cross.'),
    s(0, "Neither piece counts guest lists: with ties of minus one inside, either can come out negative. Only the two together give the count back. That's the freedom from the last chapter at work: it lets the expensive diagonal checks split into pieces that are each cheap in one direction."),
  ], { min: 4 }),
  // bridge (1 beat): 3 bits → the eight values 000…111; a match as a sum of eight; two sums of eight multiplied.
  anim('bridge', 'Octonions', { mode: 'bridge' }, [
    s(0.2, "Where does an identity like that come from? Here's the link: a three-bit string has eight possible values, 000 to 111. So a match is a sum over those eight: for each value, one if x and v both take it, zero if not. And two matches multiplied are a product of two sums of eight terms."),
  ], { min: 4 }),
  anim('degen', 'Octonions', { mode: 'ladder' }, [
    s(0.2, "That's the shape of an identity Ferdinand Degen presented in St Petersburg in 1818: multiply two sums of eight squares, and you get a sum of eight squares again. Claude uses its version for pairs instead of squares."),
    s(0, 'Multiply it out, and a crowd of mixed terms appears. They all cancel in pairs, one plus, one minus. That only works with the right rulebook of signs.'),
    s(0, "With two squares it's school algebra, and one of the two squares carries a minus: that's the complex numbers' rule, i squared equals minus one. The first rulebook where order matters is the quaternions': i times j is k, but j times i is minus k. Swap the order, and the sign flips."),
    s(0, "Eight squares need the octonions', found by John Graves in 1843: seven new units besides 1, and this triangle as their rulebook. Follow an arrow: e₁ times e₂ gives e₄. Go against it, e₂ times e₁, and you get minus e₄."),
  ], { min: 4 }),
  anim('octonions', 'Octonions', { mode: 'table' }, [
    s(0.2, 'Degen\'s signs are that same table, before anyone had named the octonions. Claude\'s signs are, in the paper\'s words, "the table of signs of the multiplication of the octonions".'),
    s(0, "And that's the table the row piece's ties come from: read a row's two strings as two of these units, multiply them, and the sign in that cell is the tie."),
  ], { min: 4 }),
  // bill (1 beat): groups of three friends marked row/column; the paper's count 6 + 6 = 12 → 3 + 6 + 1 + 1 = 11.
  anim('bill', 'Octonions', { mode: 'bill', marks: { eleven: [0, 'eleven'], twelve: [0, 'twelve'] } }, [
    s(0.2, "But halving a piece doesn't halve the bill. A real term mixes the two kinds of piece, one group of three friends at a time, so whichever way you merge, some groups are cheap, some still pay full price, and the bookkeeping costs a little extra. Per group of three friends, the paper counts eleven bits where two crossings used to cost twelve."),
  ], { min: 25.5 }),
  // hurwitz (1 beat): boxes 1, 2, 4, 8 (0, 1, 2, 3 bits); 2 and 4 "no saving"; 8 "11/12".
  anim('hurwitz', 'Octonions', { mode: 'hurwitz' }, [
    s(0.2, "Why eight? Hurwitz proved in 1898 that identities like this exist only for 1, 2, 4 and 8 squares. By the paper's count, two or four save nothing. Eight saves that twelfth. And eight values is three bits: that's why the friends go three at a time."),
  ], { min: 21 }),
  // again (1 beat): "11/12 of the crossing bits"; level 1 rows merge, then level 2 and 3, each smaller.
  anim('again', 'CrossingRewrite', { mode: 'shrink' }, [
    s(0.2, 'Eleven twelfths of the crossing bits. Then the algorithm does it all again, one level down, on the merged pieces, and again, as long as the dinner is big enough.'),
  ], { min: 4 }),
  anim('levels', 'BarCompare', {
    bars: [
      { label: 'Level 0 (try everything)', value: 2, display: '2' },
      { label: 'Level 2', value: 1.92, display: '≈ 1.92', highlight: true },
      { label: 'Level 5', value: 1.65, display: '≈ 1.65', highlight: true },
      { label: 'Level 10', value: 1.38, display: '≈ 1.38', highlight: true },
    ],
    max: 2,
    marks: { bar1: [1, 'second'], bar2: [1, 'fifth'], bar3: [1, 'tenth'] },
  }, [
    s(0.2, "This cost is measured per bit on the lines, a different ruler from the 1.3 per friend, so the numbers can't be compared directly. On this ruler, trying everything has a base of 2."),
    s(0, 'The first level gains nothing; after that, each level cuts the exponent by a twelfth, and the base heads towards 1: about 1.9 by the second level, 1.65 by the fifth, under 1.4 by the tenth. A bigger dinner allows another level, and then another.'),
  ]),
  anim('perfriend', 'BaseDial', { mode: 'perfriend' }, [
    s(0.2, 'And for a hard puzzle, the bits on the lines can be kept in proportion to the number of friends. So a base per bit that slides towards 1 is a base per friend that slides towards 1 too. That\'s a base with no floor, and that\'s what breaks the bet.'),
    s(0, "So in Claude's proof, what broke the bet is a saving of one twelfth, taken from the octonions' multiplication table and repeated level after level."),
  ]),

  // ── 6 · Deform, then read back (OpenAI's route)
  anim('curve', 'Interpolate', { mode: 'curve' }, [
    s(0.2, 'OpenAI went through the same minus sign by a different door.'),
    s(0, 'Written as arithmetic, a condition is a small formula in the friends\' ones and zeros, like the "all, minus the ones that break it" we saw. Inside every condition, OpenAI replaces each friend by a blend of friends, weighted by numbers that depend on a dial, T. At T equals zero, the blend is just that friend: the original problem, and the count you want, hard to get.'),
    s(0, 'At T equals one, two, three and a few more, the blends are chosen so the friends fall into small groups that barely interact, like friend groups that barely know each other. There, the count is cheap.'),
    s(0, 'Because the weights are polynomials in T, the result is a polynomial in T of known degree. A few cheap readings pin that curve down exactly, and you read off its value at zero.'),
  ], { chapter: 'Deform, then read back' }),
  // swaps (5 beats): groups exchanging members; a swap a,b: sum stays (+1), difference flips (−1);
  // dots zigzagging +1/−1 by parity; a bell curve under them; the polynomial follows the zigzag only in
  // the window, tails "paid separately".
  anim('swaps', 'Interpolate', { mode: 'swaps' }, [
    s(0.2, 'The catch: each easy point needs a different grouping, and one set of blends has to produce all of them without the degree blowing up. That\'s the hard part, and OpenAI builds the blends out of swaps, which move friends from one grouping to another.'),
    s(0, 'A swap hides a sign: swap two things, and their sum stays put while their difference flips. Plus one, minus one.'),
    s(0, 'Apply many swaps at once, and the sign depends on how many parts flipped: plus for an even number, minus for an odd one. The construction needs a second polynomial, this time in how many parts flipped, that copies that zigzag.'),
    s(0, 'A polynomial that zigzags everywhere needs a high degree, and a higher degree means more readings, which is the expensive part. But how many parts flip is like counting heads in many coin tosses: it almost always lands near the middle.'),
    s(0, "So OpenAI's polynomial only zigzags there, in a narrow window under the bell curve, and pays separately for the few cases outside. Those plus and minus ones are the signs that let the pieces cancel. Nothing is approximated."),
  ], { min: 4 }),

  // ── 7 · Same wall, same minus sign
  anim('bounds', 'Rhyme', { mode: 'bounds' }, [
    s(0.2, "Side by side, the two proofs land on the same form of running time, the same formula. Either that's a coincidence, or a hint about where this family of tricks runs out."),
  ], { chapter: 'Same wall, same minus sign', min: 6 }),
  anim('held', 'Rhyme', { mode: 'held' }, [s(0.2, 'Both solve a harder problem so they can use signed numbers. In the world where every number counts guest lists, nobody broke the bet.')], { min: 10 }),

  // ── 8 · What changes, and what doesn't
  anim('faster-q', 'KeyQuote', { text: 'Does your software get any faster?', emphasis: ['faster'], at: 2.6 }, [
    s(1.8, 'So, does your software get any faster?', CURIOUS),
  ], { chapter: "What changes, and what doesn't", min: 6 }),
  anim('faster', 'Ruler', { marks: { far: [1, 'past'], atoms: [1, 'atoms'], hundred: [1, 'just'] } }, [
    s(0.2, "No. Anthropic's paper is blunt."),
    s(0, 'Its bound only beats trying every list past 10¹⁰⁰⁰⁰ friends. The whole observable universe has about 10⁸⁰ atoms. With just 100 friends, trying all 2¹⁰⁰ lists is already impossible.'),
  ]),
  anim('pvsnp', 'Growth', {}, [
    s(0.2, 'P versus NP, the million-dollar question, is untouched.'),
    s(0, 'It asks for work that grows like a polynomial, n squared or n cubed, far gentler than anything here.'),
    s(0, 'And the speed-up only reaches problems that translate without growing much.'),
  ], { min: 4 }),
  anim('shelf', 'Stack', { mode: 'shelf' }, [
    s(0.2, 'What changed is a shelf of theorems. Every "if the bet holds, then…" is still true, but results in more than 800 papers lost their support. Some stand on other grounds; much of it now needs a new reason to be believed.'),
  ]),
  anim('circuits', 'Circuit', {}, [
    s(0.2, 'And one gain came for free, in one of the most stuck corners of the field.'),
    s(0, 'Think of a chip as a web of logic gates. Proving that some problem needs a big chip, more gates than any clever design can save, is one of the hardest things to prove.'),
    s(0, "Ryan Williams showed that a fast enough SAT algorithm yields exactly that kind of proof. The old speed-ups weren't the right kind. These are. So both papers get one: for some problem in a certain very hard class, the best known was about three gates per input. Now no fixed number of gates per input is enough."),
  ], { min: 6 }),

  // ── 9 · A proof that fits in a prompt
  // Chapter 9 is one picture (ProofLayers): the Lean files, the gap people check, the paragraph for
  // models, the prompt, and the three layers a proof now comes in.
  anim('lean', 'ProofLayers', { mode: 'lean' }, [s(0.2, 'Both proofs are checked line by line by Lean, a program that verifies mathematics mechanically.')], { chapter: 'A proof that fits in a prompt', card: 2.9, min: 6 }),
  anim('review', 'ProofLayers', { mode: 'review' }, [
    s(0.2, 'But no machine checks that the file states what the paper claims. People check that, and OpenAI reportedly handed its result to reviewers including Impagliazzo and Paturi, the two who made the bet in 1999.'),
  ]),
  anim('paragraph', 'ProofLayers', { mode: 'paragraph' }, [
    s(0.2, "One more detail stays with me. At the end of Anthropic's notes there's a single paragraph, written for AI models."),
  ], { min: 4 }),
  anim('prove', 'ProofLayers', { mode: 'prove' }, [
    s(0.2, 'It ends: "Prove it."'),
    s(0, 'They say Claude Opus 5.5 can rederive the result, in a weaker form, from that paragraph alone.', AMAZED),
  ], { min: 4 }),
  anim('layers', 'ProofLayers', { mode: 'layers' }, [s(0.2, 'So a proof now comes in three layers: 49 pages for people, a Lean file for the checker, and one paragraph for a model.')], { min: 7 }),
  anim('verdict', 'ProofLayers', { mode: 'verdict' }, [
    s(0.2, 'Two labs, the same week, the same bound. The bet is false, pending the human review now under way.', CONFIDENT),
  ], { min: 8 }),
  // Recap: four tiles with drawings (dinner, base dial with its floor, tangle, minus sign), each lit on
  // the word that names it.
  anim('closer', 'Recap', {
    marks: { dinner: [0, 'puzzle'], bet: [0, 'bet'], wall: [0, 'wall'], minus: [0, 'minus'] },
  }, [
    s(0.2, 'The puzzle was a dinner. The bet said its cost would always explode. The wall was the tangle, and the way through was a minus sign: stop deciding, start counting, and let the pieces cancel.', CONFIDENT),
  ], { min: 13.5 }),
  // YouTube end screen: 18 s without narration (plugin rule), dinner dimmed, avatar pointing at the
  // free upper right, site and credits in a low band.
  anim('endscreen', 'DinnerParty', { mode: 'endtail' }, [], { min: 18 }),
];

/**
 * A dinner scene that crossfades in from another tugging dinner scene picks up the tug where the
 * last one hands over, so the two pictures in the fade are the same (no doubled friends or cards).
 */
const TUGGING = new Set(['cold', 'count']);
const chainTug = (list: Scene[]): Scene[] =>
  list.map((sc, i) => {
    const prev = list[i - 1];
    const mode = (sc.anim?.props as { mode?: string } | undefined)?.mode;
    const pmode = (prev?.anim?.props as { mode?: string; lead?: number } | undefined)?.mode;
    if (!prev || sc.anim?.name !== 'DinnerParty' || prev.anim?.name !== 'DinnerParty') return sc;
    if (!TUGGING.has(mode ?? '') || !TUGGING.has(pmode ?? '')) return sc;
    const plead = (prev.anim.props as { lead?: number }).lead ?? 0;
    const lead = +(plead + handOverAt(prev)).toFixed(3);
    // Mutate so the next scene in the chain reads the updated lead.
    (sc.anim.props as { lead?: number }).lead = lead;
    return sc;
  });

const build = (): Cuts => ({ main: chainTug(scenes()) });

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
