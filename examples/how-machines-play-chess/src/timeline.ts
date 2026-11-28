// How machines play chess: vertical reel, EN only. Narration from script.md v0.3, one say() per
// script row, in order and verbatim. Rows 14 and 15 are split into their sentences, and rows 2, 4,
// 8, 10, 13 and 15 at a comma or colon, so no caption cue reads faster than 17 characters a second
// (the words are the script's, unchanged). Row 16 is the outro card.
//
// One picture from start to finish: the kitchen table of the long video ("It Passed Every Test.
// It Still Lost."), its board, the phone on the fruit bowl, a hand and a sleeve (never a face or a
// name). Every scene is the ChessReel component in another mode; each starts in the layout of the
// one before (`from`), and Video.tsx cross-fades consecutive ChessReel scenes instead of dipping.
// `atMarks` put each thing on the word that names it (word timestamps once TTS has run).
import type { Cuts, Scene } from './types.ts';
import { anim, intro, outro, say, videos, voice } from './narrate.ts';
import { WORDS } from './audio.generated.ts';
import { resolveMark, type MarkSpec } from './marks.ts';
import type { Mode } from './anim/ChessReel.state.ts';

type Marks = (MarkSpec | number | undefined)[];

/** `atMarks` in an anim scene's props, resolved to the step start times (`at`) the component reads. */
const finish = (scenes: Scene[]): Scene[] => {
  const words = WORDS[voice()];
  return scenes.map((s) => {
    const marks = s.anim?.props.atMarks as Marks | undefined;
    if (!s.anim || !Array.isArray(marks)) return s;
    const { atMarks: _drop, ...rest } = s.anim.props;
    const at = marks.map((m) => (m === undefined ? undefined : typeof m === 'number' ? m : resolveMark(s.lines, m, words, voice())));
    return { ...s, anim: { ...s.anim, props: { ...rest, at } } };
  });
};

const reel = (mode: Mode, from: Mode, atMarks: Marks, fadeOut = false) => ({ mode, from, atMarks, blend: true, ...(fadeOut ? { fadeOut } : {}) });

const build = (): Cuts => ({
  main: finish([
    // Row 1, cold open: the phone's bishop slides straight through its own pawn under a huge red ✕,
    // already moving on frame 0 (one subject, no hand). Kasparov's real photo pops in next to the
    // board on "champion" (never on frame 0).
    intro('cold', [say(0.1, 'In 1997, a computer beat the world chess champion.', '')], 3.4, { name: 'ChessReel', props: { mode: 'cold', atMarks: [[0, 'champion']] } }),
    // Row 2 (voice waits 0.65 s: the hook card has faded out before the first caption appears): a
    // second ✕, the knight jumping to a square no knight can reach; Kasparov's photo leaves on
    // "chatbots".
    anim('illegal', 'ChessReel', reel('illegal', 'cold', [[1, 'break'], [1, 'rules'], [0, 'chatbots']]), [say(0.65, 'So why do chatbots', ''), say(0, 'still break the rules of chess?', '')], { min: 4.1 }),
    // Row 3: three seats round the board light up; a "?" over the phone.
    anim('seats', 'ChessReel', reel('seats', 'illegal', [[0, 'more'], [0, 'way'], [0, 'machine'], [0, 'play']]), [say(0.3, "Because there's more than one way for a machine to play.", '')], { min: 4.2 }),
    // Row 4: Deep Blue (the real machine's photo, framed on the table, big and centred; it slides
    // left on "and" to make room), its move tree fanning out;
    // "200 million positions a second" (not spoken).
    anim('deepblue', 'ChessReel', reel('deepblue', 'seats', [[0, 'Deep'], [0, 'handed'], [1, 'checked'], [1, 'millions'], [1, 'and']], true), [
      say(0.3, 'Deep Blue was handed the rules by people,', ''),
      say(0, 'and checked millions of moves before each one.', ''),
    ], { min: 6.6 }),
    // Row 5 (voice waits 1.2 s: AlphaZero's layout is in before its name is said or captioned):
    // AlphaZero against its mirror copy, the game counter spinning; on "played" the paper's real
    // Elo chart (Silver et al. 2017, Fig. 1) comes in as a clipping, "≈4 hours" marked where its
    // line meets Stockfish's on "hours", the crown on Stockfish's line from "beat", taken by
    // AlphaZero on "day".
    anim('alphazero', 'ChessReel', reel('alphazero', 'deepblue', [[0, 'AlphaZero'], [0, 'rules'], [0, 'played'], [0, 'hours'], [0, 'beat'], [0, 'day']], true), [
      say(1.2, 'AlphaZero got only the rules, played itself for a few hours, and beat the strongest chess program of the day.', ''),
    ], { min: 9.4 }),
    // Row 6: the phone alone at its seat (voice waits until the robots are gone and the phone is in).
    anim('alone', 'ChessReel', reel('alone', 'alphazero', [[0, 'neither']]), [say(1.2, 'The chatbot did neither.', '')], { min: 2.8 }),
    // Row 7: books and game scores pour into the phone.
    anim('read', 'ChessReel', reel('read', 'alone', [[0, 'read'], [0, 'never']]), [say(0.2, 'It has read millions of games, but never really played one.', '')], { min: 4.6 }),
    // Row 8: the board in its head is the one it drew in the real chat ("what it thinks"), next to
    // the real position ("the real board"); on "bishop" its own bishop on b7 is ringed on the real
    // board; from "can" a ghost bishop glides c8-b7-a6 on its drawn board, through the pawn it drew
    // on b7, and the ✕ lands on that pawn as "pawn" ends.
    anim('blurry', 'ChessReel', reel('blurry', 'read', [[0, 'head'], [0, 'blurry'], [1, 'bishop'], [1, 'can'], [1, 'pawn']]), [
      say(0.2, 'So the board in its head is blurry,', ''),
      say(0, 'and a bishop can slip through a pawn.', ''),
    ], { min: 5.8 }),
    // Row 9: a sheet of paper and the small calculator robot set next to the phone.
    anim('fix', 'ChessReel', reel('fix', 'blurry', [[0, 'fix'], [0, 'retrain']]), [say(0.2, "The fix doesn't retrain it at all.", '')], { min: 3.2 }),
    // Row 10: the real first page of DeepMind's paper (title, authors, "Google DeepMind") as a
    // card; on "DeepMind" it zooms onto the abstract's "frequent illegal moves" and highlights it;
    // the voice pauses so it can be read, then the page leaves on "give" and the sheet fills with
    // ticked rules, a tiny "arXiv 2510.04542" left under it. The sheet and calculator step aside
    // first (0.6 s, after the cross-fade); the page comes in on "DeepMind", holds its title block,
    // zooms onto whole abstract lines; "give" follows ~0.8 s after the highlight lands (no long silent hold).
    anim('rules', 'ChessReel', reel('rules', 'fix', [0.6, [0, 'DeepMind'], undefined, undefined, undefined, [1, 'give'], undefined, [1, 'chatbot'], [1, 'rules'], [2, 'writes'], [2, 'program']]), [
      say(0.9, "It's a trick from DeepMind:", ''),
      say(4.9, 'give the chatbot the rules,', ''),
      say(0, 'and it writes them out as a small program.', ''),
    ], { min: 10.9 }),
    // Row 11: the calculator's small look-ahead tree on the board; Deep Blue's photo (labelled) from "program".
    anim('lookahead', 'ChessReel', reel('lookahead', 'rules', [[0, 'tries'], [0, 'program']]), [
      // split at the comma so no caption cue reads over 17 characters a second (words unchanged)
      // spoken with a full stop after "program": with the comma the voice rose there as if it went on
      say(0.2, 'Then a calculator tries moves ahead with that program,', '', { en: 'Then a calculator tries moves ahead with that program.' }),
      say(0, 'a bit like Deep Blue, only smaller.', '', { en: 'A bit like Deep Blue, only smaller.' }),
    ], { min: 6 }),
    // Row 12: on "huge" the board shrinks into the 3x3 grid (no frame without one), Connect Four on "so".
    anim('small', 'ChessReel', reel('small', 'lookahead', [[0, 'huge'], [0, 'huge'], [0, 'so']]), [
      say(0.2, 'Chess is huge, so I tried it on tic-tac-toe and Connect Four.', ''),
    ], { min: 5.4 }),
    // Row 13: small phone (with its sheet and calculator) against the big phone, which comes in on
    // "chatbot" so the stage is full from the first line; game after game from "beat"; crown.
    anim('match', 'ChessReel', reel('match', 'small', [[0, 'small'], [0, 'chatbot'], [0, 'beat']]), [
      // one voiced line: split after "this", the voice closed the sentence there
      say(0.2, 'A small chatbot set up like this beat a much bigger one playing on its own.', ''),
    ], { min: 7.2 }),
    // Row 14: two ✕ tallies, "tic-tac-toe" (and "30 games" on "games"): the small phone's stays empty
    // ("0"), the big one's fills (an illegal move forfeits the game: 6 and 5 of 30, "up to 20% of games").
    anim('tally', 'ChessReel', reel('tally', 'match', [[0, 'small'], [0, 'never'], [1, 'did'], [1, 'games']], true), [
      say(0.2, 'The small one never made an illegal move.', ''),
      say(0, 'The big one did, in up to 20% of the games.', '', { en: 'The big one did, in up to twenty percent of the games.' }),
    ], { min: 7.6 }),
    // Row 15: the three seats again, the phone now with its sheet; all three lit; a legal move.
    anim('close', 'ChessReel', reel('close', 'tally', [[1, 'rule'], [2, 'think'], [2, 'plays'], [2, 'plays']]), [
      say(0.3, "Reading about a game isn't knowing it.", ''),
      say(0, 'Give it every rule, written down,', ''),
      say(0, 'and a way to think ahead, and it plays.', ''),
    ], { min: 9 }),
    // Row 16.
    outro('outro', [say(0.4, 'More at javieraguilar.ai.', '')]),
  ]),
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
