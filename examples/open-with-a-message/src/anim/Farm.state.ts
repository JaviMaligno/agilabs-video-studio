// Pure state of the farm picture, one drawing carried over lines 1-5 (modes in order):
//  open:   frame 0 = the phone with the team chat, "open" already being typed, and the greenhouse
//          being sketched; on the quoted "open" the message is sent; on "opens" the plastic side
//          wall rolls up.
//  farmer: the farmer is sketched in beside it; books on "humanities", a hard hat crossed out on
//          "engineer", a dusty laptop crossed out on "computer".
//  before: the phone goes dark and the wall rolls back down ("Before,"); he walks out to the
//          greenhouse, a thermometer is sketched on "thermometer", he cranks the wall up by hand.
//  ask:    the phone lights up on a chat with ChatGPT; "What parts do I need?" is typed and sent on
//          "parts"; a circuit board and a motor are sketched in on "parts" / "buy".
//  build:  a photo of the parts is sent on "photos"; steps 1-2-3 come back on "walked"; wires run
//          board -> motor -> the wall's roller on "building".
// Each mode starts from the previous mode's end state, so the scenes cross-fade without a seam.
// No Remotion or React here.
import { beatOr, cl, ease, lin, mark, sceneT, smooth, type MarksAt } from './kit.ts';

export const FARM_MODES = ['open', 'farmer', 'before', 'ask', 'build'] as const;
export type FarmMode = (typeof FARM_MODES)[number];
export type FarmProps = { mode: FarmMode; marksAt?: MarksAt };

export type FarmState = {
  /** Characters of "open" typed in the team chat's composer, 0..1. */
  typed: number;
  /** The "open" bubble sent. */
  sent: number;
  /** Greenhouse sketched in. */
  house: number;
  /** Side wall rolled up: 0 = closed (film down), 1 = rolled up to the top pipe. */
  wall: number;
  /** The farmer sketched in, and how far he has walked from the top right to the greenhouse. */
  farmer: number;
  walk: number;
  /** The three "who he is" icons, each sketched in, its cross drawn; `icons` fades them out. */
  books: number;
  hat: number;
  hatX: number;
  laptop: number;
  laptopX: number;
  icons: number;
  /** The phone: 0 = centred over the greenhouse (frame 0), 1 = in its slot on the left. */
  slide: number;
  /** The flashback: phone dark and the "Before" chip. */
  past: number;
  /** Thermometer sketched in; the hand crank shown and how far it has turned (0..1). */
  thermo: number;
  crank: number;
  turn: number;
  /** The phone switched to the ChatGPT chat; the question typed and sent. */
  ai: number;
  askTyped: number;
  askSent: number;
  /** Board and motor sketched in, their labels. */
  board: number;
  motor: number;
  labels: number;
  /** Photo bubble, the three step bubbles, the wires. */
  photo: number;
  steps: number[];
  wire: number;
};

const DONE_OPEN = { typed: 1, sent: 1, house: 1, wall: 1 };

/**
 * A scene that carries on the picture cross-fades over its first SCENE_TRANSITION frames (0.6 s):
 * nothing moves before then, or the two copies show as a double image.
 */
export const SETTLE = 0.65;

export function frameState(props: FarmProps, t: number, beats: number[], dur: number): FarmState {
  const T = sceneT(t, dur);
  const m = props.marksAt;
  const b0 = beatOr(beats, 0, 0.2);
  const mode = FARM_MODES.includes(props.mode) ? props.mode : 'open';
  const idx = FARM_MODES.indexOf(mode);
  const after = (k: FarmMode) => (idx > FARM_MODES.indexOf(k) ? 1 : 0);

  const s: FarmState = {
    typed: 0,
    sent: 0,
    house: 0,
    wall: 0,
    farmer: after('open'),
    walk: after('before'),
    books: after('open'),
    hat: after('open'),
    hatX: after('open'),
    laptop: after('open'),
    laptopX: after('open'),
    icons: 1 - after('before'),
    slide: after('open'),
    past: 0,
    thermo: after('before'),
    crank: 0,
    turn: after('before'),
    ai: after('ask'),
    askTyped: after('ask'),
    askSent: after('ask'),
    board: after('ask'),
    motor: after('ask'),
    labels: after('ask'),
    photo: 0,
    steps: [0, 0, 0],
    wire: 0,
  };
  if (idx > 0) Object.assign(s, DONE_OPEN);

  if (mode === 'open') {
    const sent = mark(m, 'sent', b0 + 2.4);
    const opens = Math.max(sent + 0.8, mark(m, 'opens', b0 + 4.2));
    // Frame 0 already shows the first letter typed and the first strokes of the greenhouse.
    s.typed = 0.25 + 0.75 * lin(T, 0, Math.max(0.5, sent - 0.2));
    s.sent = ease(T, sent, 0.3);
    s.house = 0.35 + 0.65 * lin(T, 0, Math.max(1, Math.min(2.8, opens - 0.5)));
    s.wall = ease(T, opens, 1.3);
  } else if (mode === 'farmer') {
    const from = Math.max(b0, SETTLE);
    s.slide = smooth(T, from, 0.45);
    s.farmer = lin(T, from + 0.15, 0.8);
    const hum = mark(m, 'humanities', b0 + 0.9);
    const eng = Math.max(hum + 0.5, mark(m, 'engineer', b0 + 2.0));
    const comp = Math.max(eng + 0.5, mark(m, 'computer', b0 + 3.6));
    // Never before the farmer himself has started to be drawn.
    s.books = lin(T, Math.max(hum - 0.15, from + 0.5), 0.6);
    s.hat = lin(T, eng - 0.2, 0.5);
    s.hatX = lin(T, eng + 0.3, 0.35);
    s.laptop = lin(T, comp - 0.2, 0.5);
    s.laptopX = lin(T, comp + 0.3, 0.35);
  } else if (mode === 'before') {
    s.past = ease(T, b0, 0.4);
    s.icons = 1 - ease(T, b0, 0.4);
    const walk = Math.max(b0 + 0.6, mark(m, 'walk', b0 + 1.0));
    const thermo = Math.max(walk + 0.6, mark(m, 'thermometer', walk + 1.4));
    const roll = Math.max(thermo + 0.4, mark(m, 'roll', thermo + 1.0));
    s.walk = smooth(T, walk - 0.1, 1.4);
    s.thermo = lin(T, thermo - 0.15, 0.6);
    const down = ease(T, Math.max(b0 + 0.1, SETTLE), 0.7);
    const up = smooth(T, roll, 1.8);
    s.wall = cl(1 - down + up);
    s.crank = ease(T, roll - 0.4, 0.3);
    s.turn = up;
  } else if (mode === 'ask') {
    s.past = 1 - ease(T, b0, 0.4);
    s.crank = 1 - ease(T, b0, 0.4);
    s.ai = ease(T, Math.max(b0 + 0.1, SETTLE), 0.5);
    const parts = Math.max(SETTLE + 1.0, mark(m, 'parts', b0 + 1.6));
    const buy = Math.max(parts + 0.4, mark(m, 'buy', parts + 0.6));
    const typeFrom = Math.max(b0 + 0.1, SETTLE) + 0.4;
    s.askTyped = lin(T, typeFrom, Math.max(0.4, parts - 0.2 - typeFrom));
    s.askSent = ease(T, parts - 0.1, 0.3);
    s.board = lin(T, parts + 0.1, 0.6);
    s.motor = lin(T, buy, 0.6);
    s.labels = ease(T, buy + 0.5, 0.4);
  } else {
    const photos = mark(m, 'photos', b0 + 0.9);
    const walked = Math.max(photos + 0.6, mark(m, 'walked', b0 + 2.4));
    const building = Math.max(walked + 1.0, mark(m, 'building', b0 + 3.6));
    s.photo = ease(T, photos - 0.1, 0.4);
    s.steps = [0, 1, 2].map((i) => ease(T, walked + 0.4 * i, 0.35));
    s.wire = lin(T, building - 0.2, 1.4);
  }
  return s;
}
