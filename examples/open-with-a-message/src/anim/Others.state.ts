// Pure state of the "not the only one" picture (lines 9-12), continuing the work-log picture:
//  others: on "He's" the big phone slides away, the tractor shrinks into the top row with a small
//          greenhouse beside it, and two empty frames appear below.
//  artist: row 2 is drawn as it is said: a game screen on "artist", a crossed-out "</>" on "code",
//          the oni on "made", the kappa on "released", the robot and its "Descartes…" bubble on
//          "video", the "solo" stamp on "own".
//  elder:  row 3: the older man on "91" with his age chip, then a QR code on "app", a volunteer
//          badge on "church's" and a car with an oil can on "charity".
//  none:   a tick lands on each row in turn from "None".
// No Remotion or React here.
import { beatOr, ease, lin, mark, sceneT, smooth, type MarksAt } from './kit.ts';

export const OTHERS_MODES = ['others', 'artist', 'elder', 'none'] as const;
export type OthersMode = (typeof OTHERS_MODES)[number];
export type OthersProps = { mode: OthersMode; marksAt?: MarksAt };

export type OthersState = {
  /** The work-log picture moving away (phone out, tractor into row 1). */
  away: number;
  house: number;
  frames: number[];
  screen: number;
  code: number;
  codeX: number;
  oni: number;
  kappa: number;
  robot: number;
  bubble: number;
  solo: number;
  elder: number;
  age: number;
  qr: number;
  badge: number;
  car: number;
  ticks: number[];
};

export function frameState(props: OthersProps, t: number, beats: number[], dur: number): OthersState {
  const T = sceneT(t, dur);
  const m = props.marksAt;
  const b0 = beatOr(beats, 0, 0.2);
  const mode = OTHERS_MODES.includes(props.mode) ? props.mode : 'others';
  const idx = OTHERS_MODES.indexOf(mode);
  const after = (k: OthersMode) => (idx > OTHERS_MODES.indexOf(k) ? 1 : 0);
  const s: OthersState = {
    away: after('others'),
    house: after('others'),
    frames: [1, 1, 1].map((v) => v * after('others')),
    screen: after('artist'),
    code: after('artist'),
    codeX: after('artist'),
    oni: after('artist'),
    kappa: after('artist'),
    robot: after('artist'),
    bubble: after('artist'),
    solo: after('artist'),
    elder: after('elder'),
    age: after('elder'),
    qr: after('elder'),
    badge: after('elder'),
    car: after('elder'),
    ticks: [0, 0, 0],
  };
  if (mode === 'others') {
    // Not before 0.65 s: the scene cross-fades in from the work log over its first 0.6 s.
    s.away = smooth(T, Math.max(b0, 0.65), 0.9);
    s.house = lin(T, b0 + 0.6, 0.7);
    s.frames = [0, 1, 2].map((i) => ease(T, b0 + 0.5 + 0.3 * i, 0.4));
  } else if (mode === 'artist') {
    const artist = mark(m, 'artist', b0 + 0.3);
    const code = Math.max(artist + 0.4, mark(m, 'code', b0 + 1.4));
    const made = Math.max(code + 0.3, mark(m, 'made', b0 + 1.8));
    const released = Math.max(made + 0.3, mark(m, 'released', b0 + 2.4));
    const video = Math.max(released + 0.3, mark(m, 'video', b0 + 3.0));
    const own = Math.max(video + 0.3, mark(m, 'own', b0 + 4.0));
    s.screen = lin(T, artist - 0.15, 0.6);
    s.code = ease(T, code - 0.2, 0.3);
    s.codeX = lin(T, code + 0.1, 0.35);
    s.oni = lin(T, made - 0.1, 0.5);
    s.kappa = lin(T, released - 0.1, 0.5);
    s.robot = lin(T, video - 0.1, 0.5);
    s.bubble = ease(T, video + 0.3, 0.4);
    s.solo = ease(T, own - 0.1, 0.4);
  } else if (mode === 'elder') {
    const age = mark(m, 'age', b0 + 0.3);
    const app = Math.max(age + 0.5, mark(m, 'app', b0 + 1.4));
    const church = Math.max(app + 0.3, mark(m, 'church', b0 + 2.2));
    const charity = Math.max(church + 0.3, mark(m, 'charity', b0 + 2.6));
    s.elder = lin(T, age - 0.2, 0.7);
    s.age = ease(T, age + 0.2, 0.4);
    s.qr = ease(T, app - 0.1, 0.4);
    s.badge = ease(T, church - 0.1, 0.4);
    s.car = ease(T, charity - 0.1, 0.4);
  } else {
    const none = mark(m, 'none', b0);
    s.ticks = [0, 1, 2].map((i) => ease(T, none + 0.3 * i, 0.35));
  }
  return s;
}
