// Pure state of the "it guessed her goal" reel, rows 1-10 of script.md (v4.1). One component draws
// every row, so consecutive rows that share a picture cross-fade into each other without a dip:
// - hook (row 1): two empty phone chats draw themselves from frame 0 and fill with ChatGPT's two
//   real answers; "assuming your goal is to build muscle" lights on "guessed", a red cross on
//   "wrong"; "My choice for you: ... paleo." on "picked", "I would not claim ..." on "isn't".
//   Marks: [guessed, wrong, picked, isn't].
// - differ (row 2): same phones; answers dim, "=" between the two ChatGPT headers on "AI", a big
//   "≠" between the two empty input boxes on "asked". Marks: [AI, asked].
// - herask (row 3): the left chat takes the screen as a new chat; the friend appears on "Her"; her
//   message types into the input box from "Make" to "gym" and is sent. Marks: [Her, Make, gym].
// - assumed (row 4): same chat; the real opening paragraph streams in, "assuming your goal is to
//   build muscle" lights on "assumed"; the real breakfast (screenshot) scrolls in; the plate and the
//   lunch line on "chicken"; rings on "rice" and "oats". Marks: [assumed, chicken, rice, oats].
// - realgoal (row 5): the friend is drawn in; "her real goal" on "real", chips on "lose" and
//   "muscle"; paleo and keto cards on their words; rice and oats crossed on both after "keto".
//   Marks: [real, lose, muscle, paleo, keto].
// - written (row 6): same friend; cards go, the goal chips turn to dashed ghosts on "never"; a tall
//   stack of books builds on "written", a thin one beside it; the answer on "standard".
//   Marks: [never, written, standard].
// - askagain (row 7): the second chat takes the screen, drawn from empty; the long request types
//   in; her goal lights on "goal", the two diets on "diets". Marks: [asked, goal, diets].
// - studies (row 8): same chat; "Look for recent reviews and studies..." on "studies", "point out
//   where there's no agreement" on "agreement". Marks: [studies, agreement].
// - thought (row 9): same chat; the request scrolls up, the real screenshot "Thought for 50 s" in,
//   lit on "thought"; the sources it searched light up from "searched". Marks: [thought, searched].
// - verdict (row 10): same chat; the real screenshot of the verdict; "My choice for you" lit on
//   "picked", "I would not claim" on "claim", "Where there is still no consensus" after "keto",
//   each with a large callout of the same words. Marks: [picked, claim, keto].
// Every value is a progress in [0, 1]. No Remotion or React here.
import { FPS, SCENE_TRANSITION } from '../timing.ts';
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export const GOAL_MODES = ['hook', 'differ', 'herask', 'assumed', 'realgoal', 'written', 'askagain', 'studies', 'thought', 'verdict'] as const;
export type GoalMode = (typeof GOAL_MODES)[number];
export type GoalChatsProps = { mode?: GoalMode; marks?: number[] };

/** The cross-fade between two scenes, in seconds. */
export const HOLD = SCENE_TRANSITION / FPS;

export const KEYS = [
  // the two phones side by side (hook, differ, start of herask)
  'phoneDraw', 'head', 'ansL', 'ansR', 'choiceT', 'claimT', 'hlGuess', 'crossL', 'hlPick', 'hlProven', 'dim', 'eqAI', 'neq',
  // the left chat alone (herask, assumed)
  'solo', 'rightOut', 'clearL', 'friend', 'typeAsk', 'sent', 'para', 'hlAssume', 'crop1', 'plate', 'lunch', 'ringRice', 'ringOats',
  // the friend and the diets (realgoal, written)
  'friendDraw', 'realLabel', 'chipFat', 'chipMuscle', 'chip3x', 'cardPaleo', 'cardKeto', 'crossP', 'crossK',
  'cardsOut', 'ghost', 'tall', 'tallLabel', 'thin', 'answer', 'arrow',
  // the old picture leaving at the end of a scene, while the next one is drawn (assumed, written)
  'leave', 'leaveFade',
  // the second chat alone (askagain .. verdict)
  'chat2', 'type2', 'hlGoal', 'hlDiets', 'hlStudies', 'hlAgree', 'shrink', 'shot2', 'hlThought', 'src0', 'src1', 'src2', 'src3',
  'swap', 'hlChoice', 'hlClaim', 'hlNo',
] as const;
export type GoalKey = (typeof KEYS)[number];
export type GoalState = { mode: GoalMode } & Record<GoalKey, number>;

/** Share of 'My choice for you: ... paleo.' in the run typed from line 3 (CHOICE + CHOICE_MID). */
export const CHOICE_SHARE = 61 / 174;

const e = (T: number, start: number, len = 0.4) => easeOutCubic(progress(T, start, len));
const lin = (T: number, start: number, len: number) => clamp01(progress(T, start, Math.max(0.05, len)));
const mk = (m: number[] | undefined, i: number, fb: number) => {
  const v = m?.[i];
  return v !== undefined && Number.isFinite(v) ? v : fb;
};
const beat = (beats: number[], i: number, fb: number) => {
  const b = beats[i];
  return b !== undefined && Number.isFinite(b) ? b : fb;
};
/** Never later than `len` before the scene end, so the last frame shows the finished state. */
const fitIn = (s: number, len: number, dur: number) => (Number.isFinite(dur) ? Math.min(s, Math.max(0, dur - len)) : s);

const blank = (mode: GoalMode): GoalState => {
  const s = { mode } as GoalState;
  for (const k of KEYS) s[k] = 0;
  return s;
};

/** The end state of each mode, as the next mode starts from it. */
const hookEnd = (s: GoalState) => Object.assign(s, { phoneDraw: 1, head: 1, ansL: 1, ansR: 1, choiceT: 1, claimT: 1, hlGuess: 1, crossL: 1, hlPick: 1, hlProven: 1 });

export function frameState(props: GoalChatsProps, time: number, beats: number[], dur: number): GoalState {
  const mode: GoalMode = GOAL_MODES.includes(props.mode as GoalMode) ? (props.mode as GoalMode) : 'hook';
  const T = sceneTime(Number.isFinite(time) ? time : 0, dur);
  const m = props.marks;
  const s = blank(mode);
  const at = (i: number, fb: number, len = 0.4) => fitIn(mk(m, i, fb), len, dur);

  if (mode === 'hook') {
    const b1 = beat(beats, 1, 2.6);
    const b2 = beat(beats, 2, 5.2);
    const guessed = at(0, b1 + 0.3);
    const wrong = Math.max(guessed + 0.3, at(1, b1 + 1.6));
    const picked = at(2, b2 + 0.5);
    const isnt = Math.max(picked + 0.4, at(3, b2 + 2.4));
    // frame 0 already shows the two outlines being drawn (a third of the way along)
    s.phoneDraw = e(T, -0.25, 0.8);
    s.head = e(T, 0.15, 0.4);
    s.ansL = lin(T, 0.35, Math.max(0.8, Math.min(b1, guessed - 0.1) - 0.35));
    // the right chat shows only its header and title until line 3 starts; "My choice for you" is
    // written from line 3, "I would not claim ..." on "isn't", lit as it is written
    s.ansR = lin(T, 0.7, Math.max(0.8, b1 - 0.7));
    const choiceEnd = Math.max(b2 + 0.6, isnt - 0.15);
    s.choiceT = lin(T, b2, choiceEnd - b2);
    s.claimT = lin(T, isnt - 0.05, 0.6);
    s.hlGuess = e(T, guessed - 0.05, 0.35);
    s.crossL = e(T, wrong - 0.05, 0.3);
    // "My choice ..." is the first CHOICE_SHARE of the run typed from line 3: lit once written
    s.hlPick = e(T, Math.max(picked, b2 + CHOICE_SHARE * (choiceEnd - b2)) - 0.05, 0.35);
    s.hlProven = e(T, isnt - 0.05, 0.6);
    return s;
  }

  if (mode === 'differ') {
    hookEnd(s);
    s.dim = e(T, HOLD, 0.5);
    s.eqAI = e(T, Math.max(HOLD + 0.2, at(0, 1.2)) - 0.1, 0.35);
    s.neq = e(T, Math.max(HOLD + 0.4, at(1, 2.6)) - 0.05, 0.35);
    return s;
  }

  if (mode === 'herask') {
    hookEnd(s);
    s.dim = 1;
    s.eqAI = 1 - e(T, HOLD, 0.3);
    s.neq = 1 - e(T, HOLD, 0.3);
    s.rightOut = e(T, HOLD, 0.4);
    s.clearL = e(T, HOLD, 0.4);
    s.solo = e(T, HOLD + 0.15, 0.7);
    const her = Math.max(HOLD + 0.5, at(0, 0.8));
    const make = Math.max(her + 0.3, at(1, 2));
    const gym = Math.max(make + 0.6, at(2, 4));
    // she is seen while she types, and is gone before the answer is written in the chat (row 4)
    s.friend = e(T, her - 0.1, 0.45) * (1 - e(T, fitIn(gym + 0.4, 0.35, dur), 0.35));
    s.typeAsk = lin(T, make - 0.05, gym + 0.35 - make);
    // sent and settled before the cross-fade into row 4, so the bubble is never seen twice
    s.sent = e(T, fitIn(gym + 0.3, 0.3 + HOLD, dur), 0.3);
    return s;
  }

  if (mode === 'assumed') {
    Object.assign(s, { solo: 1, rightOut: 1, clearL: 1, friend: 0, typeAsk: 1, sent: 1, phoneDraw: 1, head: 1 });
    s.para = lin(T, HOLD - 0.2, 0.7);
    const assumed = Math.max(HOLD + 0.5, at(0, 1));
    const chicken = Math.max(assumed + 1, at(1, 2.6));
    const rice = Math.max(chicken + 0.3, at(2, 3.2));
    const oats = Math.max(rice + 0.3, at(3, 3.7));
    s.hlAssume = e(T, assumed - 0.05, 0.35);
    s.crop1 = e(T, assumed + 0.5, 0.5);
    s.plate = e(T, chicken - 0.1, 0.4);
    s.lunch = e(T, chicken, 0.4);
    s.ringRice = e(T, rice - 0.05, 0.4);
    s.ringOats = e(T, oats - 0.05, 0.4);
    // after the last ring, the chat shrinks away to the top right and the friend is drawn in the
    // free space on the left, so the next row starts on her (no empty stage in the cut)
    const go = Math.max(oats + 0.45, dur - 1.3);
    // shrink (still opaque) into the top right, draw the friend beside it, then fade the chat
    const g = fitIn(go, 0.9, dur);
    s.leave = e(T, g, 0.3);
    s.friendDraw = lin(T, g + 0.2, 0.45);
    s.leaveFade = e(T, g + 0.45, 0.35);
    return s;
  }

  if (mode === 'realgoal') {
    const real = at(0, 0.6);
    const lose = Math.max(real + 0.3, at(1, 1.4));
    const muscle = Math.max(lose + 0.3, at(2, 2.4));
    const paleo = Math.max(muscle + 0.4, at(3, 4.2));
    const keto = Math.max(paleo + 0.3, at(4, 4.8));
    s.friendDraw = 1;
    s.realLabel = e(T, real - 0.05, 0.4);
    s.chipFat = e(T, lose - 0.05, 0.35);
    s.chipMuscle = e(T, muscle - 0.05, 0.35);
    s.chip3x = e(T, muscle + 0.35, 0.35);
    s.cardPaleo = e(T, paleo - 0.15, 0.45);
    s.cardKeto = e(T, keto - 0.15, 0.45);
    s.crossP = e(T, fitIn(keto + 0.3, 0.3, dur), 0.3);
    s.crossK = e(T, fitIn(keto + 0.5, 0.3, dur), 0.3);
    return s;
  }

  if (mode === 'written') {
    Object.assign(s, { friendDraw: 1, realLabel: 1, chipFat: 1, chipMuscle: 1, chip3x: 1, cardPaleo: 1, cardKeto: 1, crossP: 1, crossK: 1 });
    s.cardsOut = e(T, HOLD, 0.4);
    const never = Math.max(HOLD + 0.3, at(0, 0.9));
    const written = Math.max(never + 0.5, at(1, 2.4));
    const standard = Math.max(written + 0.8, at(2, 3.8));
    s.ghost = e(T, never - 0.05, 0.4);
    s.tall = e(T, written - 0.2, 0.9);
    s.tallLabel = e(T, written + 0.3, 0.4);
    s.thin = e(T, written + 0.6, 0.4);
    s.answer = e(T, standard - 0.1, 0.4);
    s.arrow = e(T, standard + 0.15, 0.4);
    // at the end, the friend and the books shrink away to the bottom left; the second chat's
    // outline is drawn over them, and its inside fills once they are gone
    const go = Math.max(standard + 0.6, dur - 1.3);
    // shrink (still opaque) into the empty middle left, draw the chat round it, then fade them
    const g = fitIn(go, 0.9, dur);
    s.leave = e(T, g, 0.3);
    s.chat2 = lin(T, g + 0.15, 0.45);
    s.leaveFade = e(T, g + 0.5, 0.35);
    return s;
  }

  // askagain .. verdict: the second chat alone
  s.chat2 = 1;
  if (mode === 'askagain') {
    const asked = at(0, 0.4);
    const goal = Math.max(asked + 0.4, at(1, 1.6));
    const diets = Math.max(goal + 0.3, at(2, 2.4));
    const t0 = Math.max(HOLD, asked - 0.2);
    s.type2 = lin(T, t0, fitIn(3, 0, dur - 0.3) - t0);
    s.hlGoal = e(T, goal - 0.05, 0.35);
    s.hlDiets = e(T, diets - 0.05, 0.35);
    return s;
  }
  Object.assign(s, { chat2: 1, type2: 1, hlGoal: 1, hlDiets: 1 });
  if (mode === 'studies') {
    s.hlStudies = e(T, Math.max(HOLD, at(0, 1.2)) - 0.05, 0.35);
    s.hlAgree = e(T, Math.max(HOLD + 0.3, at(1, 3)) - 0.05, 0.35);
    return s;
  }
  Object.assign(s, { hlStudies: 1, hlAgree: 1 });
  if (mode === 'thought') {
    const thought = Math.max(HOLD + 0.7, at(0, 1));
    const searched = Math.max(thought + 0.6, at(1, 2.6));
    s.shrink = e(T, HOLD, 0.6);
    s.shot2 = e(T, HOLD + 0.3, 0.5);
    s.hlThought = e(T, thought - 0.05, 0.35);
    s.src0 = e(T, searched - 0.05, 0.3);
    s.src1 = e(T, searched + 0.2, 0.3);
    s.src2 = e(T, searched + 0.45, 0.3);
    s.src3 = e(T, searched + 0.7, 0.3);
    return s;
  }
  // verdict
  Object.assign(s, { shrink: 1, shot2: 1, hlThought: 1, src0: 1, src1: 1, src2: 1, src3: 1 });
  const picked = Math.max(HOLD + 0.6, at(0, 0.8));
  const claim = Math.max(picked + 0.6, at(1, 3));
  const keto = Math.max(claim + 0.4, at(2, 4.5));
  s.swap = e(T, HOLD, 0.5);
  s.hlChoice = e(T, picked - 0.05, 0.4);
  s.hlClaim = e(T, claim - 0.05, 0.4);
  s.hlNo = e(T, fitIn(Math.max(claim + 0.6, keto - 0.6), 0.4, dur), 0.4);
  return s;
}
