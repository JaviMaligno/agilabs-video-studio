// Pure state of the house picture (one house in cross-section: front door left, cabinet inside,
// back door right). Modes in order; each starts from the end of the one it blends from.
//  front:  the padlock drops on the front door; the camera travels to the back door, which opens.
//  behind: the password is typed at the front door, the filing cabinet drawn in, the back door glows.
//  nolock: close on the back door: the lock's place is empty; a phone says all is well.
//  mine:   the phone leaves, the author appears, embarrassed.
//  tried:  (new picture) the author rattles the front door, walks round, and the back one gives.
//  try:    (new picture) the second message typed on top; the robot goes round and pulls the back door.
//  result: the customer list comes out; a padlock goes on; the robot pulls again and it holds.
//  rest:   the front door lit, then a question on every other opening.
import { beatOr, ease, lin, mark, mix, sceneT, smooth, type MarksAt } from './kit.ts';

export const HOUSE_MODES = ['front', 'behind', 'nolock', 'mine', 'tried', 'try', 'result', 'rest'] as const;
export type HouseMode = (typeof HOUSE_MODES)[number];
export type HouseProps = { mode: HouseMode; marksAt?: MarksAt };

export type Cam = { x: number; y: number; z: number };
export const WHOLE: Cam = { x: 540, y: 800, z: 1.04 };
const FRONT: Cam = { x: 238, y: 1035, z: 4 };
const BACK: Cam = { x: 835, y: 1000, z: 2 };
/** The back door stands ajar from the start; "open" swings it wide. */
const AJAR = 0.22;
const LOW: Cam = { x: 540, y: 641, z: 0.82 };
/** The author's walk round the house: room for him on both sides. */
const WALK: Cam = { x: 540, y: 800, z: 0.86 };
/** Nothing moves while a blended scene still cross-fades from the one before. */
export const SETTLE = 0.65;

const to = (a: Cam, b: Cam, p: number): Cam => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), z: mix(a.z, b.z, p) });
/** A few quick shakes over `len` seconds, -1..1, 0 outside. */
const shake = (T: number, at: number, len = 0.6): number => {
  const p = lin(T, at, len);
  return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI * 6) * (1 - p);
};

/** Share of the second message typed with "Then make it try." ("Try it:"). */
const TRY = 7 / 83;

export type HouseState = {
  cam: Cam;
  /** Front padlock landed (0 = above the door), password typed, front door shaking. */
  lock: number; password: number; frontShake: number; frontGlow: number;
  /** Back door open 0..1, glow, its missing lock, its new padlock, shaking, tick. */
  back: number; backGlow: number; hole: number; backLock: number; backShake: number; tick: number;
  cabinet: number; phone: number; sorry: number;
  /** The author / the robot: shown, and position 0 = front door, 1 = back door. */
  me: number; meAt: number; robot: number; robotAt: number;
  message: number; messageOut: number; list: number;
  checks: number[];
};

export function frameState(props: HouseProps, t: number, beats: number[], dur: number): HouseState {
  const T = sceneT(t, dur);
  const m = props.marksAt;
  const b0 = beatOr(beats, 0, 0.2);
  const M = (name: string, after: number, min = 0) => Math.max(min, mark(m, name, b0 + after));
  const s: HouseState = {
    cam: WHOLE, lock: 1, password: 0, frontShake: 0, frontGlow: 0, back: 0, backGlow: 0, hole: 0, backLock: 0, backShake: 0, tick: 0,
    cabinet: 1, phone: 0, sorry: 0, me: 0, meAt: 0, robot: 0, robotAt: 0, message: 0, messageOut: 0, list: 0, checks: [0, 0, 0],
  };
  switch (props.mode) {
    case 'front': {
      const login = M('login', 1.6), open = M('open', 3.4), anyone = M('anyone', 4);
      s.cabinet = 0;
      s.lock = lin(T, -0.18, 0.75);
      s.cam = to(to(FRONT, BACK, smooth(T, login - 0.8, 0.9)), WHOLE, smooth(T, anyone + 0.35, 0.9));
      s.back = AJAR + (1 - AJAR) * ease(T, open - 0.1, 0.7);
      break;
    }
    case 'behind': {
      s.password = lin(T, M('password', 0.2, SETTLE), 0.9);
      s.back = 1;
      s.frontGlow = ease(T, M('password', 0.2, SETTLE), 0.4) * (1 - ease(T, M('Behind', 2.4), 0.4));
      s.cabinet = lin(T, M('Behind', 2.4), 1.1);
      s.backGlow = ease(T, M('door', 4), 0.4);
      break;
    }
    case 'nolock': {
      s.password = 1;
      s.back = 1;
      s.backGlow = 1 - ease(T, SETTLE, 0.4);
      s.cam = to(WHOLE, BACK, smooth(T, SETTLE, 0.8));
      s.hole = ease(T, M('no', 1.2, SETTLE + 0.5), 0.5);
      s.phone = ease(T, M('nothing', 2.5), 0.5);
      break;
    }
    case 'mine': {
      s.password = 1;
      s.back = 1;
      s.cam = BACK;
      s.hole = 1;
      s.phone = 1 - ease(T, SETTLE, 0.35);
      s.sorry = ease(T, SETTLE + 0.3, 0.45);
      break;
    }
    case 'tried': {
      const but = M('only', 1.4), found = M('found', 1.8), testing = M('testing', 3);
      s.cam = WALK;
      s.password = 1;
      s.me = ease(T, but - 0.3, 0.4);
      s.frontShake = shake(T, found - 0.1);
      s.meAt = smooth(T, found + 0.5, Math.max(0.5, testing - found - 0.6));
      s.back = ease(T, testing + 0.2, 0.5);
      break;
    }
    case 'try': {
      const skip = M('Skip', 1.6), data = M('data', 3), show = M('show', 3.8);
      s.password = 1;
      s.cam = LOW;
      // "Try it:" with the first line; the order itself from "Skip" on.
      s.message = TRY * lin(T, b0, 0.6) + (1 - TRY) * lin(T, skip - 0.1, Math.max(1, show - skip + 1.1));
      s.robot = ease(T, b0, 0.4);
      s.robotAt = smooth(T, skip + 0.75, Math.max(0.6, data - skip - 0.75));
      s.back = ease(T, data + 0.25, 0.5);
      break;
    }
    case 'result': {
      const shows = M('shows', 0.8, SETTLE), lock = M('lock', 2.6), again = M('again', 3.6);
      s.password = 1;
      s.cam = LOW;
      s.message = 1;
      s.messageOut = ease(T, SETTLE - 0.05, 0.3);
      s.robot = 1;
      s.robotAt = 1;
      s.list = ease(T, shows, 0.5) * (1 - ease(T, lock - 0.35, 0.3));
      s.back = 1 - ease(T, lock - 0.2, 0.35);
      s.backLock = lin(T, lock + 0.1, 0.5);
      s.backShake = shake(T, again, 0.7);
      s.tick = ease(T, again + 0.75, 0.35);
      break;
    }
    case 'rest': {
      const front = M('front', 0.8, SETTLE), check = M('Check', 2);
      s.password = 1;
      s.cam = to(LOW, WHOLE, smooth(T, SETTLE, 0.6));
      s.message = 1;
      s.messageOut = 1;
      s.robot = 1 - ease(T, SETTLE, 0.3);
      s.robotAt = 1;
      s.backLock = 1;
      s.tick = 1 - ease(T, SETTLE, 0.3);
      s.frontGlow = ease(T, front, 0.35) * (1 - ease(T, check - 0.2, 0.3));
      s.checks = [0, 1, 2].map((i) => ease(T, check + i * 0.35, 0.35));
      break;
    }
  }
  return s;
}
