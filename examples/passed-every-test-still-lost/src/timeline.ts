// It Passed Every Test. It Still Lost. — the long YouTube version (EN, landscape, chapters).
// Narration from script.md v0.2, one say() per script row, in order, verbatim. Where a component
// plays one step per sentence (rows 42, 43, 47, 50, 51, 55B, 57B) the row is split into its
// sentences, still in order and verbatim.
//
// One example from start to finish: a game of chess at the kitchen table, someone at home (a hand
// and a sleeve, never a face or a name) against a chatbot on a phone propped on the fruit bowl.
// Consecutive scenes of one component continue one picture (Video.tsx cross-fades them instead
// of dipping), and each such mode starts where the previous one ends (tested per component).
//
// Two cuts, chosen by the environment: CUT=b (or REMOTION_CUT=b inside the Remotion bundle; the
// render script passes CUT through) adds chapter 6, "Or teach it the game?" (rows 52B-58B)
// instead of the row 52 bridge. Every shared scene keeps the same id and props in both cuts, so
// the audio takes and the render chunk cache are reused.
import type { Cuts, Scene } from './types.ts';
import { anim, intro, say, videos, voice } from './narrate.ts';
import { WORDS } from './audio.generated.ts';
import { resolveMark, type MarkSpec } from './marks.ts';
import { END_TAIL } from './anim/EndScreen.state.ts';

const readEnv = (): Record<string, string | undefined> => {
  try {
    return process.env ?? {};
  } catch {
    return {};
  }
};
const ENV = readEnv();
/** Which cut this build is: 'a' (default, no chapter 6) or 'b' (with chapter 6). */
export const CUT: 'a' | 'b' = (ENV.CUT ?? ENV.REMOTION_CUT ?? 'a').toLowerCase() === 'b' ? 'b' : 'a';

const CURIOUS = { emotion: 'curious' } as const;
const AMAZED = { emotion: 'amazed' } as const;
const CONFIDENT = { emotion: 'confident' } as const;
const SKEPTICAL = { emotion: 'skeptical' } as const;

/**
 * `atMarks` in a KitchenChess scene's props: step start times written as marks ([line, word]) or
 * seconds, resolved here to the `at` the component reads (word timestamps once TTS has run).
 */
const finish = (scenes: Scene[]): Scene[] => {
  const words = WORDS[voice()];
  return scenes.map((s) => {
    const marks = s.anim?.props.atMarks as (MarkSpec | number | undefined)[] | undefined;
    if (!s.anim || !Array.isArray(marks)) return s;
    const { atMarks: _drop, ...rest } = s.anim.props;
    const at = marks.map((m) => (m === undefined ? undefined : typeof m === 'number' ? m : resolveMark(s.lines, m, words, voice())));
    return { ...s, anim: { ...s.anim, props: { ...rest, at } } };
  });
};

const soWhat = (): Scene =>
  // Bridge to the verdict, shared by both cuts (row 52 in cut A, row 58B in cut B): back in the
  // kitchen, the calculator lifts its pencil and a question mark hangs over the rulebook.
  anim('sowhat', 'KitchenChess', { mode: 'question' }, [say(0.2, 'So what do you do with all this?', '')], { min: 3.6 });

const chapterSix = (): Scene[] => [
  // Row 52B: bridge to chapter 6, the chatbot on the phone again, its board fuzzy.
  anim('teachit', 'KitchenChess', { mode: 'fuzzy' }, [
    say(0.2, 'Which leaves one more way: skip the rulebook and teach the game to the AI itself.', ''),
  ]),
  // 6 · Or teach it the game? (forgetting-you-dont-measure)
  anim(
    'train',
    'TerminalForget',
    { mode: 'train' },
    [say(0.2, 'You can keep training an AI on one narrow job until it predicts that world itself.', '')],
    { chapter: 'Or teach it the game?', min: 5 },
  ),
  anim('terminal', 'TerminalForget', { mode: 'terminal' }, [
    say(0.2, 'In my test it wasn\'t chess. It was predicting what a computer terminal prints after each command.', ''),
  ], { min: 6.2 }),
  anim('meters', 'TerminalForget', { mode: 'meters' }, [
    say(0.2, 'Trained the heavy way, it learned the job.', ''),
    say(0, 'And it quietly forgot things it used to know.', ''),
  ]),
  anim('mix', 'TerminalForget', { mode: 'mix', atMarks: [[0, 'won']] }, [
    say(0.2, 'Mixing in ten percent of ordinary text while it trained won back most of what it forgot.', ''),
  ], { min: 5.5 }),
  anim('price', 'TerminalForget', { mode: 'price', atMarks: [[1, 'measure']] }, [
    say(0.2, 'Teaching the game into the AI has a price too.', ''),
    say(0, 'How big depends on how you train it, and you have to measure it.', ''),
  ], { min: 10.2 }),
];

const build = (): Cuts => ({
  main: finish([
    // 0 · Cold open: the hand is already reaching for the chatbot's queen on frame 0.
    intro('cold', [say(0.1, 'Someone at home just beat a chatbot at chess.', '')], 3.6, { name: 'KitchenChess', props: { mode: 'hook' } }),
    anim('fuzzy', 'KitchenChess', { mode: 'fuzzy' }, [say(0.2, 'Chatbots are not built to keep a board in their head.', '')]),
    anim('handoff', 'KitchenChess', { mode: 'handoff' }, [
      say(0.2, 'So the obvious fix is to hand the AI the rules, and let something else calculate the moves.', ''),
    ], { min: 5 }),
    // The stamp lands on "passed every test".
    anim('test0', 'KitchenChess', { mode: 'test', atMarks: [undefined, undefined, [0, 'passed']] }, [
      say(0.2, 'I did that, and left out one rule, the way a real description forgets one. It passed every test I gave it.', '', undefined, CURIOUS),
    ]),
    anim('lose', 'KitchenChess', { mode: 'lose' }, [say(0.2, 'And it still lost.', '', undefined, AMAZED)], { min: 3.6 }),
    anim('title', 'TitleCard', {}, [
      say(0.2, 'This video is about why.', ''),
      say(0, 'And about the strange part: some mistakes cost nothing at all.', ''),
    ]),

    // 1 · A rulebook and a calculator
    anim('paper', 'KitchenChess', { mode: 'paper' }, [say(0.2, 'The idea comes from a DeepMind paper.', '')], {
      chapter: 'A rulebook and a calculator',
      min: 3,
    }),
    anim('rulebook', 'KitchenChess', { mode: 'rulebook' }, [
      say(0.2, 'Instead of asking the AI to play, you ask it to write the rules of the game as a small program.', ''),
      say(0, 'That program is the rulebook. Researchers call it a world model.', ''),
    ]),
    anim('calculator', 'KitchenChess', { mode: 'calculator' }, [
      say(0.2, 'Then a separate player, the calculator, looks many moves ahead using that rulebook.', ''),
    ]),
    anim('split', 'KitchenChess', { mode: 'split' }, [say(0.2, 'The AI translates. The calculator thinks ahead.', '')], { min: 3.4 }),
    anim(
      'scoreboard',
      'KitchenChess',
      { mode: 'scoreboard', cameos: [{ pose: 'laptop', at: [0, 'reproduced'], dur: 2.6, side: 'right' }] },
      [say(0.2, 'It works. I reproduced it: a small AI with a calculator beat the same AI playing on its own.', '')],
      { min: 5.4 },
    ),
    anim('question1', 'KitchenChess', { mode: 'question' }, [
      say(0.2, 'But one step bothered me. Before the calculator trusts the rulebook, someone has to check it.', ''),
    ]),

    // 2 · The test
    anim(
      'check',
      'KitchenChess',
      { mode: 'test', pairs: true, stamp: 'none', beatShift: 1 },
      [
        say(0.2, 'The check is simple.', ''),
        say(0, 'Play quick games with random moves, and compare the rulebook with the real rules, move by move.', ''),
      ],
      { chapter: 'The test' },
    ),
    anim('passed', 'KitchenChess', { mode: 'passed', pairs: true }, [say(0.2, 'If every move matches, the rulebook passes.', '')]),
    anim('shelf', 'KitchenChess', { mode: 'shelf' }, [
      say(0.2, 'And on small games where every rule was written down, that was enough. Passing meant right.', ''),
    ]),
    anim('fooled', 'KitchenChess', { mode: 'passed', wobble: true, start: 1 }, [
      say(0.2, 'So I asked a sharper question: when can a test like this be fooled?', '', undefined, CURIOUS),
    ]),
    anim('paths', 'KitchenChess', { mode: 'paths' }, [
      say(0.2, 'You need a rule that random games almost never reach, but good games reach all the time.', ''),
    ], { min: 5.6 }),

    // 3 · The rare rule (the 5x5 game from the DeepMind paper)
    anim(
      'fifty',
      'FiveByFive',
      { mode: 'fifty' },
      [
        say(0.2, 'Chess has rules like that.', ''),
        say(0, 'Chess has rules that only matter deep into a long game, like the fifty-move draw.', ''),
      ],
      { chapter: 'The rare rule' },
    ),
    anim('shrink', 'FiveByFive', { mode: 'shrink' }, [
      say(0.2, 'My tests used a small chess game from that DeepMind paper, five by five, where you win by capturing the enemy general.', ''),
    ]),
    anim('random', 'FiveByFive', { mode: 'random' }, [
      say(0.2, "A game of random moves almost never gets deep. Someone gives their general away early, and it's over.", ''),
    ], { min: 7 }),
    anim('competent', 'FiveByFive', { mode: 'competent' }, [
      say(0.2, 'Two good players keep their generals alive, deep into long endgames.', ''),
    ], { min: 5.5 }),
    anim('crown', 'FiveByFive', { mode: 'crown' }, [
      say(0.2, 'So I added one rule for long games: if the moves run out with both generals standing, whoever has more pieces wins.', ''),
    ]),
    anim('bars', 'FiveByFive', { mode: 'bars' }, [
      say(0.2, 'In random games, that rule decides about one game in forty. In good games, about half.', ''),
    ]),
    anim('omit', 'FiveByFive', { mode: 'omit' }, [say(0.2, 'Then I wrote a rulebook with just that rule left out.', '')], { min: 4.4 }),
    anim('passed100', 'FiveByFive', { mode: 'passed' }, [say(0.2, 'It passed the test with every move right.', '')], { min: 5 }),
    anim('accuracy', 'FiveByFive', { mode: 'accuracy' }, [
      say(0.2, 'Even on the positions the calculator actually plays, it was right at least ninety-eight percent of the time.', ''),
    ]),
    anim(
      'winmeter',
      'WinMeter',
      { at: { correct: 0.45 }, cameos: [{ pose: 'sceptical', at: [0, 'lost'], dur: 2.6, side: 'right' }] },
      [say(0.2, 'And it lost. It won about four games in ten, where a correct rulebook won half. When the AI wrote it, it lost by more.', '', undefined, CONFIDENT)],
      { min: 11 },
    ),
    anim('decisive', 'FiveByFive', { mode: 'decisive' }, [
      say(0.2, 'The few positions it got wrong were exactly the ones that decide the game.', ''),
    ]),
    anim('regions', 'FiveByFive', { mode: 'regions' }, [
      say(0.2, 'The test only ever looked where random games go. The calculator plays somewhere else.', ''),
    ]),
    anim('question3', 'FiveByFive', { mode: 'question' }, [
      say(0.2, 'So is every rulebook mistake a disaster waiting to happen?', '', undefined, SKEPTICAL),
    ], { min: 4.2 }),

    // 4 · The mistake that costs nothing
    anim(
      'corner',
      'KitchenChess',
      { mode: 'corner', beatShift: 1 },
      [
        say(0.2, 'Not at all.', ''),
        say(0, 'Suppose the rulebook is wrong about a corner of the board that is walled off, where no piece can ever get in.', ''),
        say(0, 'No test can catch it, because no game can ever get there.', ''),
        say(0, "And it costs nothing, because the calculator can't go there either.", ''),
      ],
      { chapter: 'The mistake that costs nothing' },
    ),
    anim('fence', 'RobotFence', { mode: 'intro', atMarks: [[0, 'little'], [0, 'fence']] }, [
      say(0.2, "The cleanest test of this I ran wasn't chess. It was a little robot and a fence.", ''),
    ], { min: 7.5 }),
    anim('free', 'RobotFence', { mode: 'free' }, [
      say(0.2, 'The rulebook got the whole fenced-off area wrong, and the robot made the same move as the truth, at every single step.', ''),
    ]),
    anim('blind', 'RobotFence', { mode: 'blind' }, [
      say(0.2, "Then I tried a worse mistake: a rulebook that doesn't know the fence exists, with the fence right on the robot's way.", ''),
      say(0, "That one did worse than moving at random, because it promised a way through that wasn't there.", '', undefined, AMAZED),
    ]),
    anim('gapfront', 'RobotFence', { mode: 'gapfront' }, [
      say(0.2, 'Then I opened a gap in the fence.', ''),
      say(0, 'In front of the robot, the cost almost vanished.', ''),
    ]),
    anim('gapback', 'RobotFence', { mode: 'gapback' }, [say(0.2, 'Round the back, it was as bad as ever.', '')], { min: 5.4 }),
    anim('question4', 'RobotFence', { mode: 'question' }, [
      say(0.2, 'Same mistake both times.', ''),
      say(0, 'So the question is not "is the rulebook right?"', ''),
      say(0, 'It\'s "is it wrong anywhere the game actually goes?"', ''),
    ]),
    anim('bridge', 'CartWall', { mode: 'bridge' }, [
      say(0.2, 'Which raises a better idea. If the AI sees the games where the rule matters, can it work out the rule itself?', '', undefined, CURIOUS),
    ]),

    // 5 · Can it guess the missing rule?
    anim(
      'examples',
      'CartWall',
      { mode: 'examples', cameos: [{ pose: 'laughing', at: [1, 'still'], dur: 2.6, side: 'right' }] },
      [
        say(0.2, 'First I showed it examples.', ''),
        say(0, "Plenty of them, round after round. Six rounds later, the rulebook still didn't have the rule.", ''),
      ],
      { chapter: 'Can it guess the missing rule?' },
    ),
    anim('stamps', 'CartWall', { mode: 'stamps' }, [
      say(0.2, 'It wrote down the rules I told it.', ''),
      say(0, "It didn't work out the ones I only showed it.", ''),
    ], { min: 6 }),
    anim('cart', 'CartWall', { mode: 'cart' }, [
      say(0.2, "Then I moved to a physical world: a cart on a rail, and a wall I didn't mention.", ''),
    ]),
    anim('wall', 'CartWall', { mode: 'wall', atMarks: [[0, 'hundred'], [0, 'eleven']] }, [
      say(0.2, 'From a few bumps against it, it worked out walls like that 105 times out of 111.', '', {
        en: 'From a few bumps against it, it worked out walls like that a hundred and five times out of a hundred and eleven.',
      }),
    ], { min: 8.8 }),
    anim('circle', 'CartWall', { mode: 'circle' }, [
      say(0.2, 'Then I made the wall a circle on a flat floor. A shape, not a line.', ''),
      say(0, 'It never got it. Not once in 156 tries.', '', { en: 'It never got it. Not once in a hundred and fifty-six tries.' }, AMAZED),
    ]),
    anim('verdict', 'CartWall', { mode: 'verdict' }, [
      say(0.2, 'A wall on a line, it usually works out.', ''),
      say(0, 'A game rule, or anything with a shape, you still have to write down.', ''),
    ], { min: 7 }),

    ...(CUT === 'b' ? chapterSix() : []),
    soWhat(),

    // 7 · What I'd do (numbered 6 in cut A)
    anim(
      'recipe',
      'RecipeCard',
      {},
      [
        say(0.2, 'Three things, built one by one.', ''),
        say(0, 'Test where it will actually be used: long, good games, not quick random ones.', ''),
        say(0, "Write the rule down. Don't hope the AI works it out.", ''),
        say(0, 'And when you find a mistake, ask whether anything ever goes there before you panic.', ''),
      ],
      { chapter: "What I'd do" },
    ),
    anim('kitchen', 'KitchenChess', { mode: 'recipe-kitchen' }, [
      say(0.2, "You can try the first one today: next time an AI writes something for you, test it on how you'll really use it.", ''),
      say(0, "Passing every test only tells you the tests were happy. It doesn't tell you where the game is won.", '', undefined, CONFIDENT),
    ]),
    // YouTube end screen: the board while the site is spoken, then END_TAIL (18 s) without
    // narration, dimmed, the avatar pointing at the free upper right, site and credits low.
    anim('outro', 'EndScreen', {}, [say(0.15, 'More at javieraguilar.ai.', '', { en: 'More at javier aguilar dot A I.' })], {
      min: 0.15 + 2.4 + END_TAIL,
    }),
  ]),
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
