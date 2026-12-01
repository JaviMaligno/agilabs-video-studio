// It Passed Every Test. It Still Lost. — the long YouTube version (EN, landscape, chapters).
// Narration from script.md v0.4, one say() per script row, in order, verbatim. Where a component
// plays one step per sentence (rows 3, 19, 20, 25, 26, 34-35, 38-40, 42, 45, 47, 49, 50, 52B,
// 55B, 57-59, 60-61) the row is split into its sentences or scenes, still in order and verbatim.
// Row 7 (the title card) has no voice.
//
// One example from start to finish: a game of chess at the kitchen table, someone at home (a hand
// and a sleeve, never a face or a name) against a chatbot on a phone propped on the fruit bowl.
// Consecutive scenes of one component continue one picture (Video.tsx cross-fades them instead
// of dipping), and each such mode starts where the previous one ends (tested per component).
//
// Two cuts, chosen by the environment: CUT=b (or REMOTION_CUT=b inside the Remotion bundle; the
// render script passes CUT through) adds chapter 7, "Or teach it the game?" (rows 51B-55B)
// before the shared "So what do you do with all this?" bridge (row 51 = row 56B). Every shared scene keeps the same id and props in both cuts, so
// the audio takes and the render chunk cache are reused.
import type { Cuts, Scene } from './types.ts';
import { anim, intro, say, videos, voice } from './narrate.ts';
import { WORDS } from './audio.generated.ts';
import { resolveMark, type MarkSpec } from './marks.ts';
import { END_TAIL } from './anim/EndScreen.state.ts';
import { resolveCards, resolveDim, type DimKey, type RealCard } from './components/RealCards.state.ts';
import * as R from './reals.ts';

const readEnv = (): Record<string, string | undefined> => {
  try {
    return process.env ?? {};
  } catch {
    return {};
  }
};
const ENV = readEnv();
/** Which cut this build is: 'a' (default, no chapter 7) or 'b' (with chapter 7). */
export const CUT: 'a' | 'b' = (ENV.CUT ?? ENV.REMOTION_CUT ?? 'a').toLowerCase() === 'b' ? 'b' : 'a';

const CURIOUS = { emotion: 'curious' } as const;
const AMAZED = { emotion: 'amazed' } as const;
const CONFIDENT = { emotion: 'confident' } as const;

/**
 * `atMarks` in an anim scene's props: step start times written as marks ([line, word]) or
 * seconds, resolved here to the `at` the component reads (word timestamps once TTS has run).
 */
const finish = (scenes: Scene[]): Scene[] => {
  const words = WORDS[voice()];
  return scenes.map((s) => {
    if (!s.anim) return s;
    const mark = (m: MarkSpec) => resolveMark(s.lines, m, words, voice());
    let props = s.anim.props;
    // real images: their marks resolve to scene seconds here too (see RealCards.state.ts)
    if (Array.isArray(props.reals)) props = { ...props, reals: resolveCards(props.reals as RealCard[], mark) };
    if (Array.isArray(props.realDim)) props = { ...props, realDim: resolveDim(props.realDim as DimKey[], mark) };
    const marks = props.atMarks as (MarkSpec | number | undefined)[] | undefined;
    if (Array.isArray(marks)) {
      const { atMarks: _drop, ...rest } = props;
      const at = marks.map((m) => (m === undefined ? undefined : typeof m === 'number' ? m : mark(m)));
      props = { ...rest, at };
    }
    return props === s.anim.props ? s : { ...s, anim: { ...s.anim, props } };
  });
};

const soWhat = (): Scene =>
  // Row 51 (cut A) = row 56B (cut B), shared by both cuts: back in the kitchen, the calculator
  // lifts its pencil and a question mark hangs over the rulebook.
  anim('sowhat', 'KitchenChess', { mode: 'question' }, [say(0.2, 'So what do you do with all this?', '')], { min: 3.6 });

const chapterSeven = (): Scene[] => [
  // Row 51B: the chapter opens on the chatbot on the phone again, its board fuzzy.
  anim(
    'teachit',
    'KitchenChess',
    { mode: 'fuzzy' },
    [say(0.2, 'Which leaves one more way: skip the rulebook and teach the game to the AI itself.', '')],
    { chapter: 'Or teach it the game?' },
  ),
  // Row 52B, one scene per sentence (the training pages, then the terminal).
  anim('train', 'TerminalForget', { mode: 'train' }, [
    say(0.2, 'You can keep training an AI on one narrow job until it predicts that world itself.', ''),
  ], { min: 5 }),
  anim('terminal', 'TerminalForget', { mode: 'terminal' }, [
    say(0.2, 'In my test it was predicting what a computer terminal prints after each command.', ''),
  ], { min: 6.2 }),
  // Row 53B: the task meter grows, then the general meter drops (~2.7 s in, on "quietly forgot").
  anim('meters', 'TerminalForget', { mode: 'meters' }, [
    say(0.2, 'Trained that way, it learned the job, and quietly forgot things it used to know.', ''),
  ], { min: 6 }),
  anim('mix', 'TerminalForget', { mode: 'mix', atMarks: [[0, 'won']] }, [
    say(0.2, 'Mixing in ten percent of ordinary text while it trained won back most of what it forgot.', ''),
  ], { min: 5.5 }),
  anim('price', 'TerminalForget', { mode: 'price', atMarks: [[1, 'measure']] }, [
    say(0.2, 'Teaching the game into the AI has a price too.', ''),
    say(0, 'How big depends on how you train it, and you have to measure it.', ''),
  ], { min: 8, tail: 1.8 }),
];

const build = (): Cuts => ({
  main: finish([
    // 0 · Cold open. Row 1: frame 0 already shows the chatbot's two illegal moves, each with a red ✕
    // (no words yet), and the hand reaching for the chatbot's queen.
    intro('cold', [say(0.1, 'Someone at home just beat a chatbot at chess.', '')], 3.6, { name: 'KitchenChess', props: { mode: 'hook', tease: true } }),
    // Row 2: the same picture; "illegal" lands by the bishop's ✕ on "something", by the knight's on "allow".
    // Real image: after "allow" the real chat (Mistral Small 4 answering the illegal "Kd7") grows out
    // of the phone; min 5 -> 5.6 so it is on screen before row 3 carries it on.
    anim('illegal', 'KitchenChess', { mode: 'illegal', tease: true, atMarks: [[0, 'something'], [0, 'allow']], ...R.illegalReals() }, [
      say(0.2, "Play one long enough and it will do something the rules don't allow.", ''),
    ], { min: 5.6 }),
    // Row 3: the bubble with the imagined board opens on "playing", drifts on "imagines", and is
    // laid over the real board on "real".
    // Real images over it: the chat zooms onto the board it drew ("what it thinks") on "playing",
    // the real position beside it on "real"; they leave before the end (min 7 -> 11.5 so the rings stay >= 2.5 s),
    // so row 4 opens on the drawn bubble as before.
    anim('drift', 'KitchenChess', { mode: 'drift', atMarks: [undefined, [1, 'playing'], [1, 'imagines'], [1, 'real']], ...R.driftReals() }, [
      say(0.2, "It isn't calculating badly.", ''),
      say(0, "It's playing on a board it imagines, and that board drifts away from the real one.", ''),
    ], { min: 11.5 }),
    // Row 4: "world model" under the bubble board.
    anim('named', 'KitchenChess', { mode: 'named', atMarks: [[0, 'world']] }, [
      say(0.2, "That imagined board has a name. It's a world model, and any AI that plans needs one.", ''),
    ]),
    // Row 5: the bubble clears; the rulebook on "rules", the calculator on "something", its arrows
    // on "calculates"; then the test runs and the stamp lands on "perfect".
    anim('handoff', 'KitchenChess', { mode: 'handoff', clear: true, atMarks: [undefined, [0, 'rules'], [0, 'something'], [0, 'calculates']] }, [
      say(0.2, 'So I tried the fix: the rules written down as a small program, all but one rare rule, plus something that calculates.', ''),
    ], { min: 5.5 }),
    anim('test0', 'KitchenChess', { mode: 'test', noteOut: true, atMarks: [undefined, undefined, [0, 'perfect']] }, [
      say(0.2, 'It passed the standard test with a perfect score.', ''),
    ], { min: 5 }),
    // Row 6: the robot's king tips on "lost", the glow crosses the board, the patch turns rose on "missing".
    anim('lose', 'KitchenChess', { mode: 'lose', atMarks: [[0, 'games'], [0, 'missing'], [0, 'lost']] }, [
      say(0.2, 'And it still lost. Not because it failed a test. Because the test games almost never reach the one rule it was missing.', ''),
    ], { min: 3.6, tail: 2.0 }),
    // Row 7: the title card, no voice.
    anim('title', 'TitleCard', {}, [], { min: 3.6 }),

    // 1 · What a world model is
    anim('next', 'KitchenChess', { mode: 'next', atMarks: [[0, 'if'], [0, 'happens']] }, [
      say(0.2, 'A world model answers one question: if I do this, what happens next?', ''),
    ], { chapter: 'What a world model is' }),
    anim('imagine', 'KitchenChess', { mode: 'imagine', atMarks: [[0, 'Before'], [0, 'move'], [0, 'reply']] }, [
      say(0.2, 'You have one. Before you move a piece, you play the reply in your head.', ''),
    ], { min: 5.2 }),
    anim('kinds', 'WorldModelKinds', { mode: 'tiles' }, [say(0.2, 'An AI can get one in three ways.', '')], { min: 3.4 }),
    anim('watch', 'WorldModelKinds', { mode: 'watch', atMarks: [undefined, undefined, [0, 'video']] }, [
      say(0.2, 'It can learn it by watching, the way video models learn to predict the next frame of a world you can walk through.', ''),
    ]),
    // Real images in the empty third tile: Li et al.'s title on "Othello", its probed board on "board"
    // (min 10.8 so Fig. 2 stays >= 3.6 s; they leave before row 13).
    anim('movelists', 'WorldModelKinds', { mode: 'text', atMarks: [undefined, [0, 'lists'], [0, 'carry'], [0, 'Othello']], reals: R.movelistsReals() }, [
      say(0.2, 'It can pick it up from move lists. A model trained only on Othello moves turned out to carry the board inside it.', ''),
    ], { min: 10.8 }),
    anim('blurry', 'WorldModelKinds', { mode: 'blurry', atMarks: [[0, 'blurry'], [0, 'kitchen']] }, [
      say(0.2, "But a chatbot picks up chess from everything it ever read, and that board comes out blurry. That's the chatbot at the kitchen table.", ''),
    ]),
    anim('written', 'WorldModelKinds', { mode: 'written', atMarks: [undefined, [0, 'write'], [0, 'program'], [0, 'rulebook'], [0, 'check']], reals: R.writtenReals() }, [
      say(0.2, "Or it can write the rules down, as a small program. I'll call that the rulebook. It's the one you can check.", ''),
    ], { min: 8.5 }),

    // 2 · A rulebook and a calculator
    anim('rulebook', 'KitchenChess', { mode: 'rulebook', label: false }, [
      say(0.2, "Here's how that works. The AI translates the rules into the rulebook.", ''),
    ], { chapter: 'A rulebook and a calculator', min: 5 }),
    anim('calculator', 'KitchenChess', { mode: 'calculator', fromBig: true }, [
      say(0.2, 'Then a separate player, the calculator, looks many moves ahead using it.', ''),
    ]),
    anim(
      'scoreboard',
      'KitchenChess',
      { mode: 'scoreboard', cameos: [{ pose: 'laptop', at: [0, 'reproduced'], dur: 2.6, side: 'right' }], reals: R.scoreboardReals() },
      [say(0.2, 'It works. I reproduced it: a small AI with a calculator beat a much bigger AI playing on its own.', '')],
      { min: 6, tail: 2.2 },
    ),
    anim('question1', 'KitchenChess', { mode: 'question' }, [
      say(0.2, 'But before the calculator trusts the rulebook, someone has to check it.', ''),
    ]),

    // 3 · The test
    anim(
      'check',
      'KitchenChess',
      { mode: 'test', pairs: true, stamp: 'none', beatShift: 1 },
      [
        say(0.2, 'The check is simple.', ''),
        say(0, 'Play lots of games with random moves, and compare the rulebook with the real rules, move by move.', ''),
      ],
      { chapter: 'The test' },
    ),
    anim('passed', 'KitchenChess', { mode: 'passed', pairs: true }, [say(0.2, 'If every move matches, the rulebook passes.', '')]),
    anim('shelf', 'KitchenChess', { mode: 'shelf' }, [
      say(0.2, 'On small games where every rule was written down, that was enough.', ''),
    ]),
    anim('paths', 'KitchenChess', { mode: 'paths' }, [
      say(0.2, 'But the test only sees what its games reach.', ''),
      say(0, 'So which rules do random games almost never reach?', ''),
    ], { min: 5.6 }),

    // 4 · The rule quick tests don't see
    anim('beginners', 'DrawsByLevel', { mode: 'beginners', atMarks: [undefined, [1, 'beginners'], [1, 'blunder']] }, [
      say(0.2, 'Think about how games between people end.', ''),
      say(0, 'Between beginners, almost every game ends with a win, usually after a blunder.', ''),
    ], { chapter: "The rule quick tests don't see" }),
    anim('climb', 'DrawsByLevel', { mode: 'climb', atMarks: [undefined, [0, 'top'], [0, 'half']] }, [
      say(0.2, 'The better the players, the more games end in a draw. At the top, more than half of them.', ''),
    ]),
    anim('drawrule', 'DrawsByLevel', { mode: 'rule', atMarks: [undefined, [0, 'barely'], [0, 'decide']] }, [
      say(0.2, "So the rules about how a game ends without a winner barely touch a beginner's game, and decide a strong player's.", ''),
    ], { min: 7 }),
    anim('shrink', 'FiveByFive', { mode: 'shrink', atMarks: [[0, 'small'], [0, 'DeepMind'], [0, 'general']], reals: R.shrinkReals() }, [
      say(0.2, 'Real chess is too big to test this cleanly, so I used a small chess game from that DeepMind paper: five by five, where you win by capturing the enemy general,', ''),
    ], { min: 8 }),
    anim('random', 'FiveByFive', { mode: 'random' }, [
      say(0.2, "and random moves end the game fast, like a beginner's game.", ''),
    ], { min: 7 }),
    anim('competent', 'FiveByFive', { mode: 'competent' }, [
      say(0.2, "I gave it one rule like chess's draw rules, for long games:", ''),
    ], { min: 5 }),
    anim('crown', 'FiveByFive', { mode: 'crown', atMarks: [[0, 'more']] }, [
      say(0.2, 'if the moves run out with both generals standing, whoever has more pieces wins.', ''),
    ]),
    anim('bars', 'FiveByFive', { mode: 'bars', atMarks: [[0, 'forty'], [0, 'well']] }, [
      say(0.2, 'Random games almost never get there. That rule decides about one in forty of them. In well-played games, about half.', ''),
    ]),
    anim('omit', 'FiveByFive', { mode: 'omit' }, [say(0.2, 'Then I wrote a rulebook by hand with just that rule left out.', '')], { min: 4.4 }),
    anim('passed100', 'FiveByFive', { mode: 'passed', atMarks: [[0, 'When'], [0, 'every']] }, [
      say(0.2, "Here's the thing. Random games reach that rule so rarely that a whole batch of them can miss it. When they do, my rulebook is right on every single move.", ''),
    ], { min: 9 }),
    anim('accuracy', 'FiveByFive', { mode: 'accuracy', atMarks: [[0, 'right']] }, [
      say(0.2, 'Even on the positions it meets in real play, it was right almost every time.', ''),
    ], { min: 5, tail: 2.6 }),
    anim(
      'winmeter',
      'WinMeter',
      { atMarks: [[0, 'fewer'], [0, 'hundred'], [0, 'When']], cameos: [{ pose: 'sceptical', at: [0, 'lost'], dur: 2.6, side: 'right' }], reals: R.winmeterReals() },
      [
        say(
          0.2,
          'And it lost. Out of every hundred games, it won about nine fewer than a correct rulebook. When the AI wrote its own and missed the same rule, it lost by more.',
          '',
          undefined,
          CONFIDENT,
        ),
      ],
      { min: 11 },
    ),
    anim('regions', 'FiveByFive', { mode: 'regions', atMarks: [[0, 'tested'], [0, 'hardly']] }, [
      say(0.2, "So it didn't get the rules it was tested on wrong. It got right everything the tests showed it. The one it missed hardly ever shows up unless you play well.", ''),
    ], { min: 11 }),
    anim('question3', 'FiveByFive', { mode: 'question' }, [
      say(0.2, 'So is every mistake in a rulebook a disaster waiting to happen?', ''),
    ], { min: 4.2 }),

    // 5 · The mistake that costs nothing (rows 34-35: wall on line 1, bounce on line 2, glow on line 3)
    anim(
      'corner',
      'KitchenChess',
      { mode: 'corner', beatShift: 1, atMarks: [[1, 'corner']] },
      [
        say(0.2, 'Not at all.', ''),
        say(0, "Now take a mistake no test can ever catch: a rulebook that's wrong about a corner of the board no game can reach.", ''),
        say(0, 'No test can catch it, because no game ever goes there.', ''),
        say(0, "And it costs nothing, because the calculator can't go there either.", ''),
      ],
      // min: holds the last caption word ("either.") long enough to read.
      { chapter: 'The mistake that costs nothing', min: 18.4 },
    ),
    // Row 36: robot and fence from the first frames (no empty grid), all drawn before the line ends.
    anim('fence', 'RobotFence', { mode: 'intro', atMarks: [0.05, 0.3] }, [
      say(0.2, 'To see that clearly, I used a little robot and a fence.', ''),
    ], { min: 6 }),
    anim('free', 'RobotFence', { mode: 'free' }, [
      say(0.2, 'The rulebook got a whole area wrong, and the robot made the same move as the truth at every single step.', ''),
    ]),
    anim('blind', 'RobotFence', { mode: 'blind' }, [
      say(0.2, "The worse mistake is the opposite one: a rulebook that doesn't know the fence is on the robot's route.", ''),
      say(0, 'That one did worse than moving at random.', ''),
    ]),
    anim('gapfront', 'RobotFence', { mode: 'gapfront' }, [
      say(0.2, 'Same mistake, different place.', ''),
      say(0, 'If the fence has a gap right where the robot heads, not knowing about the fence costs almost nothing.', ''),
    ]),
    anim('gapback', 'RobotFence', { mode: 'gapback' }, [
      say(0.2, "Move that gap round the back, and it's worse than random again.", ''),
    ], { min: 5.4, tail: 2.4 }),
    anim('question4', 'RobotFence', { mode: 'question', atMarks: [0.2, [0, 'question'], [1, "It's"]] }, [
      say(0.2, 'So the question is not "is the rulebook right?"', ''),
      say(0, 'It\'s "is it wrong anywhere the game actually goes?"', ''),
    ]),

    // 6 · Is it the model, or what it sees?
    anim('bridge', 'CartWall', { mode: 'bridge' }, [
      say(0.2, 'Which raises a better idea. If the AI sees the games where the rule matters, can it work out the rule itself?', ''),
    ], { chapter: 'Is it the model, or what it sees?' }),
    anim(
      'examples',
      'CartWall',
      { mode: 'examples', cameos: [{ pose: 'laughing', at: [1, 'still'], dur: 2.6, side: 'right' }] },
      [
        say(0.2, 'I showed it plenty of them, round after round.', ''),
        say(0, "Six rounds later, the rulebook still didn't have the rule.", ''),
      ],
    ),
    anim('stamps', 'CartWall', { mode: 'stamps', atMarks: [[0, 'wrote'], [0, 'not']] }, [
      say(0.2, 'It wrote down the rules I told it, not the ones I only showed it.', ''),
    ], { min: 5.5 }),
    anim('cart', 'CartWall', { mode: 'cart', reals: R.cartReals() }, [
      say(0.2, "Then I tried a physical world: a cart on a rail, and a wall I never mentioned. The AI's job was to write the cart's rulebook.", ''),
    ]),
    anim('wall', 'CartWall', { mode: 'wall', atMarks: [[0, 'almost'], [0, 'time']] }, [
      say(0.2, 'From a few bumps against it, it worked out walls like that almost every time.', ''),
    ], { min: 6.5 }),
    anim('circle', 'CartWall', { mode: 'circle' }, [
      say(0.2, 'Then I made the wall a circle on a flat floor.', ''),
      say(0, 'It never got it. Not once.', '', undefined, AMAZED),
    ], { min: 7 }),
    anim('ask', 'CartWall', { mode: 'ask', atMarks: [[0, 'smart'], [0, 'see']] }, [
      say(0.2, 'That sounds absurd. A circle. So is the model just not smart enough, or did it not see enough?', '', undefined, CURIOUS),
    ]),
    anim('fit', 'CartWall', { mode: 'fit', atMarks: [[0, 'maths'], [1, 'Spread'], [1, 'never']] }, [
      say(0.2, 'It saw enough. A few lines of simple maths find the circle from the same bumps more often than not.', ''),
      say(0, 'Spread the bumps out until the maths gets it every time, and the AI still never does.', ''),
    ], { tail: 2.8 }),
    anim('radius', 'CartWall', { mode: 'radius', atMarks: [[0, 'where'], [0, 'size'], [0, 'twenty']] }, [
      say(0.2, 'And it can do the maths. Tell it where the circle is, and it works out the size exactly, twenty times out of twenty.', ''),
    ]),
    anim('guesses', 'CartWall', { mode: 'guesses', atMarks: [[0, 'find'], [0, 'circle'], [1, 'told'], [1, 'never']] }, [
      say(0.2, "What it can't do is find where the circle is.", ''),
      say(0, "Even told it's a circle, it never placed it.", ''),
    ], { min: 6 }),
    anim('verdict', 'CartWall', { mode: 'verdict' }, [
      say(0.2, 'So a wall in one direction, it can work out.', ''),
      say(0, 'A shape in a place, you still have to write down.', ''),
    ], { min: 7 }),

    ...(CUT === 'b' ? chapterSeven() : []),
    soWhat(),

    // 8 · What I'd do (numbered 7 in cut A)
    anim(
      'recipe',
      'RecipeCard',
      {},
      [
        say(0.2, 'Three things.', ''),
        say(0, 'Test where it will actually be used: long, good games, not quick random ones.', ''),
        say(0, "Write the rule down. A wall it may work out. A shape in a place, it won't.", ''),
        say(0, 'And when you find a mistake, ask whether anything ever goes there before you panic.', ''),
      ],
      { chapter: "What I'd do" },
    ),
    // Rows 60-61: back in the kitchen, the hand sets up a long game; the spreadsheet card follows
    // line 1 (formula on "spreadsheet", the real data on "real", the tidy rows on "tidy") and leaves
    // as line 2 starts; the glow fires on line 2.
    anim('kitchen', 'KitchenChess', { mode: 'recipe-kitchen', setupLen: 7, sheet: true, atMarks: [undefined, [0, 'spreadsheet'], [0, 'real'], [0, 'tidy'], [1, 'tests'], undefined] }, [
      say(0.2, 'You can try the first one today: if an AI writes you a spreadsheet formula, try it on your real, messy data, not the three tidy rows it made up.', ''),
      say(0, "Passing every test only tells you the tests were happy. It doesn't tell you where the game is won.", '', undefined, CONFIDENT),
    ]),
    // Row 62. YouTube end screen: the board while the site is spoken, then END_TAIL (18 s) without
    // narration, dimmed, the avatar pointing at the free upper right, site and credits low.
    anim('outro', 'EndScreen', {}, [say(0.15, 'More at javieraguilar.ai.', '', { en: 'More at javier aguilar dot A I.' })], {
      min: 0.15 + 2.4 + END_TAIL,
    }),
  ]),
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
