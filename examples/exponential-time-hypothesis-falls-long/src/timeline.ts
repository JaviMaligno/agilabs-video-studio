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

const CONFIDENT: Tone = { emotion: 'confident' };
const CURIOUS: Tone = { emotion: 'curious' };
const AMAZED: Tone = { emotion: 'amazed' };

/** What the TTS reads where the caption keeps digits or symbols. */
const SPOKEN: [RegExp, string][] = [
  [/3-SAT/g, 'three-SAT'],
  [/10\^10,000/g, 'ten to the ten thousand'],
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
  anim('papers', 'TwoPapers', { mode: 'papers', cameos: [{ pose: 'laptop', at: [2, 'read'], dur: 2.6 }] }, [
    s(0.2, "On 26 October, OpenAI and Anthropic each published a proof that the bet is wrong, within hours of each other. Both were found by AI models the labs haven't released.", AMAZED),
    s(0, 'They hit the same wall, and they got through it the same way: with a minus sign. One of them borrowed it from 1818.'),
    s(0, "I read both papers. Here's the puzzle, the bet, the wall, the minus sign, and a paragraph at the end of one paper that ends in two words."),
  ]),

  // ── 1 · The dinner party
  anim('dinner', 'DinnerParty', { mode: 'intro' }, [
    s(0.2, "Say you're organising a dinner, and your friends have sent conditions."),
    s(0, '"Ana comes, or Bea doesn\'t."'),
    s(0, '"Carlos or Diego, at least one."'),
    s(0, '"Not Ana, Bea and Carlos together."'),
    s(0, 'Each friend is a yes or a no. Each condition names at most three friends.'),
  ], { chapter: 'The dinner party' }),
  anim('sat', 'DinnerParty', { mode: 'stamp' }, [
    s(0.2, "Is there a guest list that meets every condition at once? That's 3-SAT: can all the conditions be satisfied together?"),
  ], { min: 7 }),
  anim('cook', 'Translate', {}, [
    s(0.2, 'It looks like a parlour puzzle, and it is the puzzle. In 1971 Stephen Cook showed that a huge family of problems can be translated into it: timetables, delivery routes, checking a chip for bugs, Sudoku.'),
    s(0, "Solve 3-SAT fast, and you'd solve all of them fast."),
  ]),
  anim('check', 'DinnerParty', { mode: 'check' }, [
    s(0.2, 'What makes it hard is an asymmetry. Checking a guest list is easy: one pass over the conditions.'),
  ], { min: 7 }),
  anim('finding', 'StatGrid', {
    stats: [
      { value: '1,024', label: 'lists with 10 friends' },
      { value: '≈ 1 billion', label: 'with 30 friends' },
      { value: '100 friends', label: 'a million computers, a billion lists a second each' },
      { value: '≈ 40M years', label: 'to try them all' },
    ],
  }, [
    s(0.2, 'Finding one is another matter: every friend you add doubles the lists to try.'),
    s(0, "With thirty friends, that's about a billion lists."),
    s(0, 'With a hundred, a million computers, each checking a billion lists a second,'),
    s(0, 'would need some 40 million years.'),
    s(0, 'So the real question has always been: how much better than "try them all" can you do?', CURIOUS),
  ]),

  // ── 2 · The bet
  anim('prune', 'DinnerParty', { mode: 'cold', counter: false, enter: 2.2 }, [
    s(0.2, "The best algorithms don't try everything. They prune, guess cleverly, and backtrack."),
  ], { chapter: 'The bet' }),
  anim('factor', 'KeyQuote', { text: 'Each extra friend multiplies the work by a fixed factor: the base.', emphasis: ['the base'] }, [
    s(0.2, 'But each extra friend still multiplies the work by a fixed factor, the base.'),
  ]),
  anim('bases', 'BarCompare', {
    bars: [
      { label: 'Try every list', value: 2, display: '2ⁿ' },
      { label: 'Schöning (1999)', value: 1.334, display: '1.334ⁿ' },
      { label: 'Liu (2018)', value: 1.328, display: '1.328ⁿ' },
      { label: 'PPSZ + Hertli (2014)', value: 1.308, display: '1.308ⁿ', highlight: true },
    ],
    max: 2,
  }, [
    s(0.2, 'For trying everything, the base is 2.'),
    s(0, 'Forty years of very clever work brought it down to about 1.3.'),
  ]),
  anim('digits', 'StatGrid', {
    stats: [
      { value: '31 digits', label: '2ⁿ, 100 friends' },
      { value: '12 digits', label: '1.308ⁿ, 100 friends' },
      { value: '1', label: 'a base nobody got near' },
    ],
  }, [
    s(0.2, "That sounds small, and it's enormous."),
    s(0, "With a hundred friends, it's a 12-digit number instead of a 31-digit one."),
    s(0, 'But nobody got the base anywhere near 1.'),
  ]),
  anim('eth1999', 'Counter', { value: 1999, label: 'Impagliazzo & Paturi: the Exponential Time Hypothesis' }, [
    s(0.2, 'In 1999 Russell Impagliazzo and Ramamohan Paturi turned that experience into a bet: the Exponential Time Hypothesis.'),
  ]),
  anim('eth', 'KeyQuote', {
    text: 'The base can be lowered, but never to 1.',
    emphasis: ['never to 1'],
  }, [
    s(0.2, 'The base can be lowered, but never to 1. However clever you are, every extra friend costs at least some fixed multiplier.'),
  ]),
  anim('built', 'Counter', { value: 800, suffix: '+', label: 'papers with a result proved only by assuming the bet' }, [
    s(0.2, 'And people built on it. Claude searched the literature for Anthropic\'s paper and found more than 800 papers with at least one result proved only by assuming the bet.'),
  ]),
  anim('williams', 'Counter', { value: 70, suffix: '%', label: 'Ryan Williams, 2019: the chance it was true' }, [
    s(0.2, "In 2019 Ryan Williams, one of the field's leading experts, gave it a 70% chance of being true. Most of the field would have put it higher."),
  ]),
  anim('nofloor', 'KeyQuote', { text: 'Not a base of 1. A base with no floor.', emphasis: ['no floor'] }, [
    s(0.2, "So breaking the bet doesn't need a base of 1. It needs a base with no floor: one that keeps sliding towards 1 as the dinner grows. And every algorithm hit the same wall first."),
  ]),

  // ── 3 · The wall
  anim('build', 'ExpanderCut', { mode: 'build' }, [
    s(0.2, 'Draw each condition as a dot. Join two dots when they mention the same friend.'),
  ], { chapter: 'The wall', min: 6 }),
  anim('clustered', 'ExpanderCut', { mode: 'clustered' }, [
    s(0.2, 'The natural shortcut is divide and conquer: split the drawing in two, try every answer for just the friends whose links cross the split, and solve each half on its own.'),
    s(0, "If your friends form two groups that barely know each other, only a few links cross, and that's enormously faster."),
  ]),
  anim('tangle', 'ExpanderCut', { mode: 'tangle' }, [s(0.2, "But you don't get to choose your friends.")], { min: 3.5 }),
  anim('wall', 'ExpanderCut', { mode: 'wall' }, [
    s(0.2, 'In the hard puzzles, the drawing is tangled everywhere: every way of cutting it in half crosses a big share of all the links.'),
    s(0, "That's the wall. However you plan the cuts, the cost stays exponential. Earlier ideas only lowered the base."),
    s(0, "To get through, some of those costs would have to cancel out. And as long as every number you handle counts guest lists, they can't: a count is never negative."),
  ], {}),

  // ── 4 · Count, don't decide
  anim('backwards', 'DinnerParty', { mode: 'cold', enter: 2.2 }, [s(0.2, 'So both papers do something that sounds backwards.')], { chapter: "Count, don't decide", min: 4 }),
  anim('count', 'KeyQuote', { text: "Count, don't decide.", emphasis: ['Count'] }, [
    s(0.2, "They don't ask whether a guest list works. They ask how many guest lists work, exactly."),
    s(0, "That's a harder problem. But a count is a sum, and you can rearrange a sum: nothing forces the pieces in the middle to be positive."),
  ]),
  anim('subtract', 'Subtraction', { mode: 'subtract' }, [
    s(0.2, 'Where would a negative number come from? From subtraction, the same as at school.', CURIOUS),
    s(0, 'Take "Ana comes, or Bea doesn\'t". Counting the lists that meet it is awkward: an "or" ties the two friends together.'),
    s(0, 'So count all the lists, minus the ones that break it.'),
    s(0, 'A list breaks it only when Ana stays home and Bea comes. And an "and" splits cleanly, one friend at a time.'),
    s(0, 'Four lists, one breaks it: four minus one, three.'),
  ], { min: 4 }),
  anim('expand', 'Subtraction', { mode: 'expand' }, [
    s(0.2, 'Do that for every condition and multiply out, and the count becomes a long sum of pieces with plus and minus signs. No single piece counts anything. Only the total does.'),
    s(0, 'But each piece splits easily. The whole work is choosing the pieces so that the ones tying far corners of the drawing together cancel out.'),
  ], { min: 4 }),
  anim('doors', 'TwoPapers', { mode: 'doors' }, [s(0.2, "That's the move both labs share. Then each one made it in its own way.")], { min: 7 }),

  // ── 5 · An identity from 1818 (Claude's route)
  anim('grid', 'CrossingRewrite', { mode: 'grid' }, [
    s(0.2, "Claude's proof stays with the drawing. It bundles the conditions into big nodes, lays them out on a grid, and looks at the expensive links: the ones that cross diagonally."),
  ], { chapter: 'An identity from 1818' }),
  anim('rect', 'CrossingRewrite', { mode: 'rect' }, [
    s(0.2, 'Take one rectangle of the grid. Its two diagonals are two checks that tie opposite corners together, like two cords tied across it.'),
    s(0, 'Each cord stands for friends the two corners share: they must agree on whether each one comes. Write yes as 1 and no as 0, and every answer is a bit.'),
    s(0, "Cut the grid into rows, and both cords cross the cut: the top row must pass both its strings down, three bits each, six in all. That's the expensive part."),
    s(0, 'Here comes the identity. It rewrites that crossing as two signed pieces added together.'),
    s(0, 'One piece only uses the rows: cut by rows, and a single string of three bits crosses. Half as much.'),
    s(0, 'The other only uses the columns: cut by columns, and it costs three bits too.'),
    s(0, 'Neither piece means anything on its own. They can be negative. Only their sum is a count. But each one is cheap in one direction.'),
  ], { min: 4 }),
  anim('levels', 'BarCompare', {
    bars: [
      { label: 'Level 0 (try every list)', value: 1, display: '1' },
      { label: 'Level 2', value: 0.94, display: '≤ 0.94', highlight: true },
      { label: 'Level 5', value: 0.72, display: '≤ 0.72', highlight: true },
      { label: 'Level 10', value: 0.47, display: '≤ 0.47', highlight: true },
    ],
    max: 1,
  }, [
    s(0.2, 'So whichever way it cuts, part of the cost disappears: it pays at most eleven twelfths of what it paid before.'),
    s(0, 'Then it does it again, one level down.'),
    s(0, "Each level multiplies the exponent by eleven twelfths. It never reaches zero, but it gets below any target you name. That's a base with no floor, and that's what breaks the bet."),
  ]),
  anim('degen', 'Octonions', { mode: 'ladder' }, [
    s(0.2, 'And the identity? Ferdinand Degen presented it in St Petersburg in 1818: multiply two sums of eight squares, and you get a sum of eight squares again.'),
    s(0, 'John Graves found it again in 1843, with the octonions, the eight-dimensional cousin of the complex numbers.'),
    s(0, 'Their four-dimensional sibling, the quaternions, shows the trick: i times j is k, but j times i is minus k. Swap the order, and a minus sign appears.'),
    s(0, 'The octonions have seven such units, and this triangle is their rulebook: follow an arrow, and e₁ times e₂ gives e₄.'),
    s(0, 'Hurwitz proved in 1898 that identities like this exist only for 1, 2, 4 and 8 squares, and the paper shows that only eight leaves a saving.'),
  ], { min: 4 }),
  anim('octonions', 'Octonions', { mode: 'table' }, [
    s(0.2, 'Claude\'s signs are, in the paper\'s words, "the table of signs of the multiplication of the octonions".'),
    s(0, "So the thing that broke the bet is the octonions' multiplication table, used to cut costs on a grid."),
  ], { min: 5 }),

  // ── 6 · Deform, then read back (OpenAI's route)
  anim('curve', 'Interpolate', { mode: 'curve' }, [
    s(0.2, 'OpenAI went through the same minus sign by a different door.'),
    s(0, "Take the count and add a dial, T. At T equals zero the problem is the original one: its value is the count you want, and it's hard to get."),
    s(0, "At T equals one, two, and a few more, it's built to fall apart into small groups that share only a few numbers, like friend groups that barely know each other. There, it's cheap."),
    s(0, 'The curve is a polynomial of known degree, so a few cheap readings at those points pin it down completely, and you read off the value at zero. Exactly, not approximately.'),
  ], { chapter: 'Deform, then read back' }),
  anim('swaps', 'Interpolate', { mode: 'swaps' }, [
    s(0.2, 'And the minus sign is back. The construction is built from swaps. Swap two things: their sum stays put, their difference flips sign. Plus one, minus one.'),
    s(0, "OpenAI's polynomial only has to copy those flips for the cases that actually turn up, a narrow window under a bell curve, and it pays separately for the few outside it. Nothing is approximated."),
  ], { min: 4 }),

  // ── 7 · Same wall, same minus sign
  anim('bounds', 'StatGrid', {
    stats: [
      { value: '2^O(n/√log n)', label: 'OpenAI' },
      { value: '2^O(m/√log m)', label: 'Anthropic (in the clause count)' },
    ],
  }, [
    s(0.2, "Side by side, the two proofs land on the same speed, the same formula. Either that's a coincidence, or a hint about where this family of tricks runs out."),
  ], { chapter: 'Same wall, same minus sign', min: 6 }),
  anim('rhyme', 'StatGrid', {
    stats: [
      { value: 'SWAP = I − 2·singlet', label: "Anthropic's notes" },
      { value: '+1 / −1', label: "OpenAI's swaps" },
    ],
  }, [
    s(0.2, "And the mechanisms rhyme. Anthropic's notes write a swap as the identity minus a signed correction. OpenAI's is built from swaps that leave some directions alone and flip the others."),
  ]),
  anim('held', 'KeyQuote', {
    text: 'Where every number counts guest lists, the bet held.',
    emphasis: ['the bet held'],
  }, [s(0.2, 'Both solve a harder problem so they can use signed numbers. In the world where every number counts guest lists, the bet held.')], { min: 6 }),

  // ── 8 · What changes, and what doesn't
  anim('faster-q', 'KeyQuote', { text: 'Does your software get any faster?', emphasis: ['faster'] }, [
    s(1.8, 'So, does your software get any faster?', CURIOUS),
  ], { chapter: "What changes, and what doesn't", min: 6 }),
  anim('faster', 'StatGrid', {
    stats: [
      { value: 'No', label: 'faster software' },
      { value: '10^10,000', label: 'variables before it beats trying every list' },
    ],
  }, [
    s(0.2, "No. Anthropic's paper is blunt."),
    s(0, 'Its bound only beats trying every list past 10^10,000 variables. Trying every list is already impossible at 100.'),
  ]),
  anim('pvsnp', 'Growth', {}, [
    s(0.2, 'P versus NP, the million-dollar question, is untouched.'),
    s(0, 'It asks for work that grows like n squared, far gentler than anything here.'),
    s(0, 'And the speed-up only reaches problems that translate without growing much.'),
  ], { min: 4 }),
  anim('shelf', 'Counter', { value: 800, suffix: '+', label: 'papers with a result that lost its assumption' }, [
    s(0.2, 'What changed is a shelf of theorems. Everything proved under the bet lost its foundation. Some stands on other grounds; much of it now needs a new reason to be true.'),
  ]),
  anim('circuits', 'KeyQuote', { text: 'A circuit lower bound, for free.', emphasis: ['for free'] }, [
    s(0.2, 'And one gain came for free: a new lower bound for circuits, one of the most stuck corners of the field, fell out as a side effect.'),
  ], { min: 6 }),

  // ── 9 · A proof that fits in a prompt
  anim('lean', 'StatGrid', {
    stats: [
      { value: '✓ Lean', label: 'OpenAI (a slightly weaker bound)' },
      { value: '✓ Lean', label: 'Anthropic (the main theorem)' },
    ],
  }, [s(0.2, 'Both proofs are checked line by line by Lean, a program that verifies mathematics mechanically.')], { chapter: 'A proof that fits in a prompt', min: 6 }),
  anim('review', 'KeyQuote', {
    text: '“Lean checks the proofs, but no machine checks that this file says what the paper says.”',
    emphasis: ['no machine checks'],
  }, [
    s(0.2, 'But no machine checks that the file states what the paper claims. People check that, and OpenAI reportedly handed its result to Impagliazzo and Paturi themselves.'),
  ]),
  anim('paragraph', 'StatGrid', { stats: [{ value: '1 paragraph', label: "for AI models, at the end of Anthropic's notes" }] }, [
    s(0.2, "One more detail stays with me. At the end of Anthropic's notes there's a single paragraph, written for AI models."),
  ]),
  anim('prove', 'KeyQuote', {
    text: '“The exponential time hypothesis is false! … Prove it.”',
    emphasis: ['Prove it'],
  }, [
    s(0.2, 'It ends: "Prove it."'),
    s(0, 'They say Claude Opus 5.5 can rederive the result, in a weaker form, from that paragraph alone.', AMAZED),
  ]),
  anim('layers', 'StatGrid', {
    stats: [
      { value: '49 pages', label: 'for people' },
      { value: 'Lean', label: 'for the checker' },
      { value: '1 paragraph', label: 'for a model' },
    ],
  }, [s(0.2, 'So a proof now comes in three layers: 49 pages for people, a Lean file for the checker, and one paragraph for a model.')], { min: 7 }),
  anim('verdict', 'KeyQuote', { text: 'Two labs, the same week, the same bound.', emphasis: ['the same bound'] }, [
    s(0.2, 'Two labs, the same week, the same bound. The bet is false, pending the human review now under way.', CONFIDENT),
  ], { min: 6 }),
  anim('closer', 'DinnerParty', { mode: 'closer' }, [
    s(0.2, 'The wall was the tangle, and the way through was a minus sign: stop deciding, start counting, and let the pieces cancel.', CONFIDENT),
    s(0.2, "In 2019, one of the field's leading experts put this at seventy to thirty against. Now it's something the models can find.", CONFIDENT),
  ]),
  // YouTube end screen: 18 s without narration (plugin rule), dinner dimmed, avatar pointing at the
  // free upper right, site and credits in a low band.
  anim('endscreen', 'DinnerParty', { mode: 'endtail' }, [], { min: 18 }),
];

const build = (): Cuts => ({ main: scenes() });

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
