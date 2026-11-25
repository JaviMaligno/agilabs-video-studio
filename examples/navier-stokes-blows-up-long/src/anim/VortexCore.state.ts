// Pure state of the VortexCore scenes (long cut): one vortex, seen like water going down a drain,
// whose camera and collapse (tau = time left) follow one global clock. timeline.ts places the
// keyframes of every vortex scene with `withClock` (below) from MODE_KEYS; each mode then adds its
// own overlays (title, speed gauge, corner clock, chalk medal, idea list, skater, spaghetti fork,
// flat sheet, halvings, racing bars, core-energy meter, viscosity halo, flares, page stack, push
// pulses and error rings, dashed ghost). Illustrative, chosen for impact; every label is written as
// the script's Visual column and the article write it. No Remotion or React here.
//
// Beats: each narration line of the scene is a beat. A mode reads its beats through named cues
// (CUES, below); a scene can remap them with `cues: { name: beatIndex }` in its props, e.g. when
// an extra line is inserted.
import { FPS, SCENE_TRANSITION, handOverAt, sceneStarts } from '../timing.ts';
import type { Scene } from '../types.ts';
import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';
import { REST, VORTEX_FAMILY, angleAt, paramsAt, radiusScale, type Knot, type Params } from './vortex.ts';

/** Modes of VortexCore in the long cut, in script order. */
export const VORTEX_MODES = [
  'drain',
  'hook',
  'ideas',
  'skater',
  'stretch',
  'flat',
  'napkin',
  'collapse',
  'halvings',
  'energy',
  'balance',
  'pages',
  'freeze',
  'push',
  'unforced',
  'closer',
  'endtail',
] as const;
export type VortexMode = (typeof VORTEX_MODES)[number];

export type VortexProps = {
  /** A VortexMode for VortexCore; SwarmToVortex passes its own ('swarm', 'cloud', 'settle'). */
  mode: string;
  /** Video second the scene starts at (injected by withClock). */
  clock?: number;
  /** Global camera/collapse keyframes (injected by withClock). */
  knots?: Knot[];
  /** Remap a mode's named cues to other beat indices (see CUES). */
  cues?: Record<string, number>;
  /** drain: show the title "Navier–Stokes blows up" over the first ~2.5 s (default true). */
  title?: boolean;
};

/**
 * Named cues of each mode: the beat index (narration line of the scene) each step waits for.
 * The script row of each default is in the comment.
 */
export const CUES: Record<string, Record<string, number>> = {
  drain: { open: 0, speed: 1 }, // rows 1, 2
  hook: { tighten: 0, clock: 1, medal: 2 }, // rows 3, 4, 5
  ideas: { open: 0, slots: 1 }, // rows 25, 26
  skater: { one: 0 }, // row 27
  stretch: { two: 0, three: 1 }, // rows 28, 29
  flat: { sheet: 0 }, // row 30
  napkin: { clock: 0 }, // row 31
  collapse: { open: 0 }, // row 32
  halvings: { cut: 0, bars: 1 }, // rows 33, 34
  energy: { climb: 0, energy: 1 }, // rows 35, 36
  balance: { halo: 0, flare: 1 }, // rows 37, 38
  pages: { stack: 0, stamp: 1 }, // row 39 (stamp: a second line if the row is split; else ~2 s in)
  freeze: { freeze: 0 }, // row 40
  push: { pulses: 0, smooth: 1, ripple: 2 }, // rows 50, 52, 53
  unforced: { off: 0 }, // row 55
  closer: { skater: 0, still: 1 }, // rows 85, 86
  endtail: {}, // YouTube end-screen tail, no narration
};

/**
 * Keyframes of each mode, placed by withClock: at a scene second (`at`), on a named cue or a beat
 * (plus `off` seconds), or at the hand-over to the next scene (`end`, plus `off`). Values left out
 * carry over from the previous keyframe. dx / dy are landscape stage pixels (halved across in the
 * vertical cut).
 */
export type KeySpec = { at?: number; beat?: number; cue?: string; off?: number; end?: boolean; v: Partial<Params> };

/** Zoom of the cold open (drain): small enough that the drain clears the hook panel under it. */
export const DRAIN_COLD_ZOOM = 0.78;
const DRAIN_VIEW: Partial<Params> = { tau: 1, elev: 80, coil: 1, glow: 0.9, spin: 0.6, axial: 0.12, zoom: 0.92, dx: 0, dy: 0 };

export const MODE_KEYS: Record<string, KeySpec[]> = {
  // Ch 0. Frame 0 is already spinning (never a still first frame).
  drain: [
    // Smaller than DRAIN_VIEW: the whole drain fits between the title and the hook panel.
    { at: 0, v: { ...DRAIN_VIEW, spin: 0.55, dx: -140, zoom: DRAIN_COLD_ZOOM } },
    { cue: 'speed', v: { spin: 0.6 } },
    { cue: 'speed', off: 1.4, v: { spin: 1.05, glow: 1 } },
    { end: true, v: {} },
  ],
  hook: [
    { cue: 'tighten', off: 0.4, v: {} },
    // The drain grows back to its usual size as it tightens (the cold open drew it smaller).
    { cue: 'tighten', off: 3.6, v: { tau: 0.4, spin: 1.5, glow: 1, axial: 0.3, zoom: DRAIN_VIEW.zoom } },
    { cue: 'medal', v: {} },
    { cue: 'medal', off: 0.8, v: { glow: 0.7, spin: 1.1 } },
    { end: true, v: {} },
  ],
  // Ch 2 (drawn by SwarmToVortex): the short's swarm, and the long cut's cloud / settle.
  swarm: [
    { at: 0, v: { tau: 1, elev: 66, coil: 1, glow: 1, spin: 0.7, axial: 0.3, zoom: 1, dy: 40, dx: 0 } },
    { end: true, v: { elev: 72, dy: 30 } },
  ],
  cloud: [
    { at: 0, v: { tau: 1, elev: 66, coil: 1, glow: 1, spin: 0.7, axial: 0.3, zoom: 0.92, dy: 0, dx: 0 } },
    { end: true, v: { elev: 72 } },
  ],
  settle: [
    { at: 0, v: { tau: 1, elev: 72, coil: 1, glow: 1, spin: 0.7, axial: 0.3, zoom: 0.92, dy: 0, dx: 0 } },
    { end: true, v: { ...DRAIN_VIEW } },
  ],
  // Ch 3.
  ideas: [
    { at: 0, v: { ...DRAIN_VIEW } },
    { cue: 'slots', v: {} },
    { cue: 'slots', off: 1.0, v: { dx: -160 } },
    { end: true, v: {} },
  ],
  skater: [
    { cue: 'one', off: 0.3, v: { dx: -160 } },
    { end: true, v: { tau: 0.55, spin: 1.1 } },
  ],
  stretch: [
    { cue: 'two', off: 0.2, v: {} },
    { cue: 'two', off: 2.2, v: { elev: 10, axial: 1, zoom: 0.8, tau: 0.5, dx: -160, dy: 0 } },
    { cue: 'three', v: {} },
    { cue: 'three', off: 2.6, v: { tau: 0.25, spin: 1.15 } },
    { end: true, v: {} },
  ],
  flat: [
    { cue: 'sheet', v: {} },
    { cue: 'sheet', off: 1.0, v: { dx: -400 } },
    { end: true, v: {} },
  ],
  napkin: [
    { cue: 'clock', off: 0.3, v: {} },
    { cue: 'clock', off: 2.3, v: { ...DRAIN_VIEW, dx: -160, spin: 0.8 } },
    { end: true, v: {} },
  ],
  // Ch 4. The chapter card covers the cut to the side view.
  collapse: [
    { at: 0, v: { tau: 1, elev: 12, coil: 1, glow: 1, spin: 0.9, axial: 0.9, zoom: 0.8, dx: 0, dy: 0 } },
    { end: true, v: {} },
  ],
  halvings: [
    { at: 0, v: {} },
    { cue: 'cut', off: 0.8, v: { tau: 1, elev: 82, zoom: 0.92, dx: -260, axial: 0.15, spin: 1 } },
    { cue: 'cut', off: 3.4, v: { tau: 0.25 } },
    { cue: 'cut', off: 6.8, v: { tau: 0.01 } },
    { end: true, v: {} },
  ],
  energy: [
    { at: 0, v: {} },
    { cue: 'energy', off: 0.5, v: {} },
    { end: true, v: { tau: 0.006 } },
  ],
  balance: [
    // The core is tiny by now: the camera follows it in, so its shape stays readable.
    { at: 0, v: {} },
    { cue: 'halo', off: 1.2, v: { zoom: 3.4, elev: 45, axial: 0.7, dx: -200, tau: 0.005 } },
    { end: true, v: { tau: 0.004 } },
  ],
  pages: [
    { at: 0, v: {} },
    { cue: 'stack', off: 0.8, v: { dx: 0, glow: 0.85 } },
    { end: true, v: { tau: 0.003 } },
  ],
  freeze: [
    { at: 0, v: {} },
    { cue: 'freeze', off: 1.6, v: { tau: 0.0015, spin: 0.9 } },
    { cue: 'freeze', off: 2.6, v: { spin: 0 } },
    { end: true, v: {} },
  ],
  // Ch 6.
  push: [
    // dx -370: the vortex and its pulses stay left of the row-51 "equations" panel (x >= 1010).
    { at: 0, v: { tau: 0.35, elev: 62, coil: 1, glow: 1, spin: 0.9, axial: 0.5, zoom: 0.95, dx: -370, dy: 0 } },
    { cue: 'smooth', v: {} },
    { cue: 'smooth', off: 5, v: { tau: 0.12 } },
    { end: true, v: {} },
  ],
  unforced: [
    { at: 0, v: { tau: 0.3, elev: 38, coil: 1, glow: 1, spin: 1, axial: 0.6, zoom: 0.95, dx: 0, dy: 0 } },
    { cue: 'off', off: 1.1, v: { spin: 1 } },
    { cue: 'off', off: 2.0, v: { spin: 0, glow: 0.55 } },
    { end: true, v: {} },
  ],
  // Ch 8: calm drain, then both hold still on "explain".
  closer: [
    { at: 0, v: { ...DRAIN_VIEW, spin: 0.35, dx: -170 } },
    { cue: 'still', off: 4.6, v: { spin: 0.35 } },
    { cue: 'still', off: 5.4, v: { spin: 0 } },
    { end: true, v: {} },
  ],
  // YouTube end screen (no narration): the calm drain slides left, out of the next-video box.
  endtail: [
    { at: 0, v: {} },
    { at: 1.6, v: { dx: -430 } },
    { end: true, v: {} },
  ],
};

/** Beat index of a mode's cue, after the scene's own remapping. */
export const cueIndex = (mode: string, name: string, cues?: Record<string, number>): number => {
  const own = cues?.[name];
  if (own !== undefined && Number.isFinite(own)) return own;
  return CUES[mode]?.[name] ?? 0;
};

/** Scene second of a cue; when the scene has no such beat, `fallback`. */
export const cueAt = (props: Pick<VortexProps, 'mode' | 'cues'>, beats: number[], name: string, fallback: number): number => {
  const b = beats[cueIndex(props.mode, name, props.cues)];
  return b !== undefined && Number.isFinite(b) ? b : fallback;
};

/** Scene second of keyframe `k` in scene `s` (exported for the tests). */
export const keySecond = (k: KeySpec, s: Pick<Scene, 'beats' | 'lines' | 'minSeconds'>, props: Pick<VortexProps, 'mode' | 'cues'>): number => {
  const off = k.off ?? 0;
  const last = s.beats.length ? s.beats[s.beats.length - 1] : 0;
  if (k.end) return handOverAt(s as Scene) + off;
  if (k.cue !== undefined) return cueAt(props, s.beats, k.cue, last) + off;
  if (k.beat !== undefined) return (s.beats[k.beat] ?? last) + off;
  return (k.at ?? 0) + off;
};

const isVortex = (s: Scene): boolean => !!s.anim && VORTEX_FAMILY.includes(s.anim.name);

const spanOfTau = (tau: number) => clamp01((radiusScale(tau) - 0.775) / 0.225);
const smoothstep = (q: number) => q * q * (3 - 2 * q);
/** The skater's turn up to scene second `upTo`: angular speed ∝ 1 / reach², reach 0.3..1 (≈11x). */
export const spinPhase = (spanAt: (x: number) => number, rate: (x: number) => number, upTo: number): number => {
  let ph = 0;
  const dt = 1 / 60;
  // A scene is seconds long: a NaN or infinite time (the totality tests) must not loop forever.
  upTo = Number.isFinite(upTo) ? Math.min(Math.max(0, upTo), 120) : 0;
  for (let x = 0; x < upTo; x += dt) ph += ((1.3 * rate(x)) / (0.3 + 0.7 * spanAt(x)) ** 2) * Math.min(dt, upTo - x);
  return ph;
};
/** Upper arm and forearm lengths of the skater (stage px before her scale). */
export const ARM = { upper: 74, fore: 70, shoulder: 18 } as const;
/**
 * The skater's arms in the drawing plane, never foreshortened: span 1 = straight out to the
 * sides, span 0 = elbows bent and hands at the chest. Only angles change, so both segments keep
 * their length in every frame (tested). Points are relative to the neck, y down.
 */
export const skaterArms = (span: number) => {
  const q = clamp01(Number.isFinite(span) ? span : 1);
  const a1 = (1 - q) * 0.6; // upper arm: from horizontal to ~34° down
  const bend = (1 - q) * 2.45; // elbow: from straight to folded back across the chest
  return ([-1, 1] as const).map((side) => {
    const sx = ARM.shoulder * side;
    const ex = sx + side * ARM.upper * Math.cos(a1);
    const ey = ARM.upper * Math.sin(a1);
    const hx = ex + side * ARM.fore * Math.cos(a1 + bend);
    const hy = ey + ARM.fore * Math.sin(a1 + bend);
    return { shoulder: [sx, 0], elbow: [ex, ey], hand: [hx, hy] } as const;
  });
};
export const PARCEL_R0 = 0.88;
export const PARCEL_R1 = 0.26;
/** The drop's path: angle integrated with ω ∝ 1 / r² (r · v kept), last ~0.5 s as a trail. */
export const parcelTrail = (rAt: (x: number) => number, upTo: number): [number, number][] => {
  const dt = 1 / 60;
  let th = 0;
  upTo = Number.isFinite(upTo) ? Math.min(Math.max(0, upTo), 120) : 0;
  const all: [number, number][] = [];
  for (let x = 0; x <= upTo; x += dt) {
    const r = rAt(x);
    all.push([r, th]);
    th += 0.9 * (PARCEL_R0 / r) ** 2 * dt;
  }
  return all.slice(-30).reverse();
};

/**
 * Gives every vortex scene (anim, or an intro with a vortex cold open) one shared clock: the video
 * second it starts at (`clock`) and the same keyframes (`knots`, MODE_KEYS placed on the real
 * beats), so consecutive vortex scenes draw the very same vortex while they blend and the spin
 * angle never jumps. Use it in timeline.ts: `main: withClock([...scenes])`.
 */
export const withClock = (scenes: Scene[]): Scene[] => {
  const { starts } = sceneStarts(scenes);
  const knots: Knot[] = [];
  let cur: Params = { ...REST };
  scenes.forEach((s, i) => {
    if (!isVortex(s)) return;
    const t0 = starts[i] / FPS;
    const props = s.anim!.props as Partial<VortexProps>;
    const mode = String(props.mode ?? '');
    for (const k of MODE_KEYS[mode] ?? []) {
      const sec = keySecond(k, s, { mode, cues: props.cues });
      cur = { ...cur, ...k.v };
      knots.push({ T: +(t0 + Math.max(0, sec)).toFixed(3), ...cur });
    }
  });
  // Each scene gets only the knots it can see: every knot up to its last frame (the spin angle
  // integrates from second 0) plus the first one after it (interpolation). A knot later in the
  // video never reaches the scene's props, so a change near the end, or a chapter inserted in one
  // cut, leaves the earlier scenes' props, and their cached render chunks, untouched.
  const { total } = sceneStarts(scenes);
  return scenes.map((s, i) => {
    if (!isVortex(s)) return s;
    const endT = (i + 1 < scenes.length ? starts[i + 1] + SCENE_TRANSITION : total) / FPS;
    const after = knots.findIndex((k) => k.T > endT);
    const own = after === -1 ? knots : knots.slice(0, after + 1);
    return { ...s, anim: { ...s.anim!, props: { ...s.anim!.props, clock: +(starts[i] / FPS).toFixed(3), knots: own } } };
  });
};

const fin = (x: number, d = 0) => (Number.isFinite(x) ? x : d);
const fade = (t: number, a: number, b: number, len = 0.35) => clamp01(Math.min(progress(t, a, len), 1 - progress(t, b - len, len)));

export type LabelId = 'radius' | 'peak' | 'energy' | 'h' | 'pushed' | 'alone';

/** Halvings: snapshot taus and the width each one has (√ of the time left). */
export const HALVINGS = [
  { tau: 1, label: '1' },
  { tau: 0.25, label: '½' },
  { tau: 0.01, label: '1/10' },
];
/** The clock's readout of the time left during the halvings (relative). */
export const READOUTS = ['1', '¼', '1/100'];
/** The idea list (chapter 3), as the script writes it. */
export const IDEAS = ['pulled in, spins faster', 'what flows in must flow out', 'stretched, spins faster still'];
/** Exponent used by the racing bars: height ∝ τ^(1/2 − h) with h = 1/100, the article's bound. */
export const BAR_H = 0.01;
/** Error rings of the push (outermost first). */
export const ERROR_RINGS = 3;

export type VortexState = {
  T: number;
  params: Params;
  angle: number;
  /** Flow phase along the threads (0..1 wraps), driving the bright tracer dots. */
  flow: number;
  /** 0..1 dims the vortex under an overlay. */
  dim: number;
  title: { opacity: number };
  pulses: { opacity: number; phase: number; amp: number };
  clock: { opacity: number; left: number; readout: number; end: number };
  gauge: { opacity: number; needle: number; leave: number; inf: number };
  medal: { opacity: number; underline: number };
  ideas: { opacity: number; fill: number[] };
  /** span 1 = arms out, 0 = pulled in; phase = the figure's own turn (radians), faster as span falls. */
  skater: { opacity: number; span: number; inset: number; phase: number };
  /** One marked drop spiralling in (row 27): [radius 0..1, angle] samples, head first. */
  parcel: { opacity: number; pts: [number, number][] };
  /** YouTube end-screen tail: avatar pointing at the free upper right, site and credits in a low band. */
  endtail: { opacity: number };
  fork: { opacity: number };
  flat: { opacity: number; tug: number; cross: number; label: number };
  ghosts: { label: string; tau: number; opacity: number }[];
  widthLaw: { opacity: number };
  bars: { opacity: number; width: number; height: number; label: number };
  energy: { opacity: number; level: number; zero: number; finite: number };
  halo: { opacity: number; snapshots: number[] };
  flares: { opacity: number; cancel: number };
  pages: { opacity: number; label: number; stamp: number };
  push: { weight: number; errors: number; rings: number[] };
  dashed: number;
  question: { opacity: number; pulse: number };
  labels: { id: LabelId; opacity: number }[];
};

/** Video second of a scene second, frozen at the scene end. */
const videoT = (props: VortexProps, t: number, dur: number) => fin(props.clock ?? 0) + Math.min(Math.max(0, fin(t)), Math.max(0, fin(dur)));

export function frameState(props: VortexProps, t: number, beats: number[], dur: number): VortexState {
  const T = videoT(props, t, dur);
  const st = sceneTime(fin(t), dur);
  const knots = props.knots;
  const p = paramsAt(knots, T);
  const angle = angleAt(knots, T);
  const b0 = beatAt(beats, 0);
  const end = Number.isFinite(dur) && dur > 0 ? dur : 1e9;
  const mode = props.mode;
  const cue = (name: string, fallback: number) => cueAt(props, beats, name, fallback);
  const tm = Math.max(0, fin(t));

  const s: VortexState = {
    T,
    params: p,
    angle,
    flow: ((angle * 0.16) % 1 + 1) % 1,
    dim: 0,
    title: { opacity: 0 },
    pulses: { opacity: 0, phase: tm, amp: 0.05 },
    clock: { opacity: 0, left: clamp01(p.tau), readout: -1, end: 0 },
    gauge: { opacity: 0, needle: 0, leave: 0, inf: 0 },
    medal: { opacity: 0, underline: 0 },
    ideas: { opacity: 0, fill: [0, 0, 0] },
    skater: { opacity: 0, span: spanOfTau(p.tau), inset: 0, phase: 0 },
    parcel: { opacity: 0, pts: [] },
    endtail: { opacity: 0 },
    fork: { opacity: 0 },
    flat: { opacity: 0, tug: 0, cross: 0, label: 0 },
    ghosts: HALVINGS.map((g) => ({ ...g, opacity: 0 })),
    widthLaw: { opacity: 0 },
    bars: { opacity: 0, width: 1, height: 1, label: 0 },
    energy: { opacity: 0, level: 1, zero: 0, finite: 0 },
    halo: { opacity: 0, snapshots: [0, 0, 0] },
    flares: { opacity: 0, cancel: 0 },
    pages: { opacity: 0, label: 0, stamp: 0 },
    push: { weight: 0, errors: 0, rings: Array.from({ length: ERROR_RINGS }, () => 0) },
    dashed: 0,
    question: { opacity: 0, pulse: 0 },
    labels: [],
  };
  // The clock shows the vortex's own time left unless a mode runs it by itself.
  const clockOnTau = () => {
    s.clock.left = clamp01(p.tau);
    s.clock.end = clamp01((0.03 - p.tau) / 0.025);
  };
  const ideasOn = (filled: number) => {
    s.ideas.opacity = 1;
    s.ideas.fill = [0, 1, 2].map((i) => (i < filled ? 1 : 0));
  };

  if (mode === 'drain') {
    if (props.title !== false) s.title.opacity = 1 - progress(st, 2.2, 0.6);
    // The gauge is on from frame 0 and climbs through both lines.
    const speed = cue('speed', b0 + 3);
    s.gauge = { opacity: 1, needle: 0.1 + 0.25 * easeOutCubic(progress(st, b0, Math.max(0.5, speed - b0))) + 0.15 * easeOutCubic(progress(st, speed + 0.6, 1.6)), leave: 0, inf: 0 };
  }
  if (mode === 'hook') {
    const tighten = cue('tighten', b0);
    const clock = cue('clock', tighten + 7.5);
    const medal = cue('medal', clock + 7);
    // The needle already climbs on the first line ("the closer ..., the faster it goes", when
    // the tightening waits for a later line), keeps climbing with the tightening and flicks to ∞
    // as that line ends ("infinite").
    const flick = Math.max(tighten + 1.5, clock - 1.3);
    const early = tighten > b0 + 0.5 ? 0.12 : 0;
    s.gauge = {
      opacity: 1,
      needle:
        0.5 +
        early * easeOutCubic(progress(st, b0, Math.max(0.5, tighten - b0))) +
        (0.3 - early) * easeOutCubic(progress(st, tighten + 0.4, Math.max(0.5, flick - tighten - 0.4))) +
        0.2 * easeOutCubic(progress(st, flick, 0.35)),
      leave: 0,
      inf: progress(st, flick + 0.25, 0.25),
    };
    s.clock = { opacity: progress(st, clock, 0.4), left: 1 - easeOutCubic(progress(st, clock + 0.4, Math.max(1, medal - clock - 1.2))), readout: -1, end: progress(st, medal - 0.8, 0.4) };
    s.pulses.opacity = fade(st, clock + 0.6, medal + 0.8, 0.5);
    s.medal = { opacity: progress(st, medal, 0.7), underline: easeOutCubic(progress(st, medal + 1.0, 0.7)) };
    s.dim = 0.45 * progress(st, medal, 0.7);
  }
  if (mode === 'ideas') {
    s.ideas.opacity = progress(st, cue('slots', b0 + 3), 0.5);
  }
  if (mode === 'skater') {
    const one = cue('one', b0);
    ideasOn(0);
    s.ideas.fill[0] = progress(st, one + 1.6, 0.5);
    s.skater.opacity = progress(st, one + 0.2, 0.5);
    // The figure turns faster as its arms come in (span follows the core radius on the shared clock).
    const clk = fin(props.clock ?? 0);
    const spanAt = (x: number) => spanOfTau(paramsAt(props.knots, clk + x).tau);
    s.skater.phase = spinPhase(spanAt, () => 1, st);
    // A marked drop spirals in; with its angular momentum kept, it turns ~11x faster near the hole.
    const rIn = (x: number) => PARCEL_R0 - (PARCEL_R0 - PARCEL_R1) * smoothstep(progress(x, one + 0.8, Math.max(2, dur - one - 1.6)));
    s.parcel = { opacity: progress(st, one + 0.6, 0.4), pts: parcelTrail(rIn, st) };
  }
  if (mode === 'stretch') {
    const two = cue('two', b0);
    const three = cue('three', two + 8);
    ideasOn(1);
    s.ideas.fill[1] = progress(st, two + 1.2, 0.5);
    s.ideas.fill[2] = progress(st, three + 2.4, 0.5);
    s.fork.opacity = progress(st, three + 4.0, 0.6);
  }
  if (mode === 'flat') {
    const sheet = cue('sheet', b0);
    ideasOn(3);
    s.flat = {
      opacity: progress(st, sheet + 0.8, 0.6),
      // The sheet is tugged along its normal and springs back: there is no axis to stretch along.
      tug: Math.max(0, Math.sin(Math.max(0, st - sheet - 2.4) * 2.6)) * (1 - progress(st, sheet + 5.5, 0.6)),
      cross: progress(st, sheet + 3.6, 0.4),
      label: progress(st, sheet + 4.6, 0.5),
    };
  }
  if (mode === 'napkin') {
    ideasOn(3);
    s.clock = { opacity: progress(st, cue('clock', b0) + 2.4, 0.5), left: clamp01(p.tau), readout: -1, end: 0 };
  }
  if (mode === 'collapse') {
    s.clock.opacity = 1;
    clockOnTau();
  }
  if (mode === 'halvings') {
    const cut = cue('cut', b0);
    const bars = cue('bars', cut + 9);
    s.clock.opacity = 1;
    clockOnTau();
    s.clock.readout = p.tau > 0.26 ? 0 : p.tau > 0.0105 ? 1 : 2;
    s.ghosts = HALVINGS.map((g) => ({ ...g, opacity: p.tau <= g.tau * 1.02 + 1e-4 ? 0.85 * progress(st, cut + 0.6, 0.5) : 0 }));
    s.widthLaw.opacity = clamp01((0.02 - p.tau) / 0.008) * progress(st, cut + 1, 0.1);
    const race = easeOutCubic(progress(st, bars + 0.5, 3.2));
    const width = 1 - 0.9 * race;
    s.bars = { opacity: progress(st, bars, 0.4), width, height: width ** (1 - 2 * BAR_H), label: progress(st, bars + 3.2, 0.4) };
  }
  if (mode === 'energy') {
    const climb = cue('climb', b0);
    const energy = cue('energy', climb + 4);
    s.clock.opacity = 1;
    clockOnTau();
    s.gauge = {
      opacity: 1,
      needle: 0.55 + 0.45 * easeOutCubic(progress(st, climb + 0.2, 1.2)),
      leave: easeOutCubic(progress(st, climb + 1.5, 1.0)),
      inf: 0,
    };
    const fall = easeOutCubic(progress(st, energy + 0.6, 3.2));
    s.energy = { opacity: progress(st, energy, 0.4), level: 1 - fall, zero: progress(st, energy + 3.6, 0.4), finite: progress(st, energy + 4.4, 0.5) };
  }
  if (mode === 'balance') {
    const halo = cue('halo', b0);
    const flare = cue('flare', halo + 7);
    s.clock.opacity = 1;
    clockOnTau();
    s.halo = {
      opacity: progress(st, halo + 1.3, 0.6) * (1 - 0.6 * progress(st, flare, 0.5)),
      snapshots: [0, 1, 2].map((i) => progress(st, halo + 2.6 + i * 0.6, 0.4) * (1 - 0.6 * progress(st, flare, 0.5))),
    };
    s.flares = { opacity: progress(st, flare, 0.35), cancel: easeOutCubic(progress(st, flare + 3.6, 1.2)) };
  }
  if (mode === 'pages') {
    const stack = cue('stack', b0);
    const stamp = cue('stamp', stack + 2.2);
    s.clock.opacity = 1;
    clockOnTau();
    s.pages = { opacity: progress(st, stack, 0.7), label: progress(st, stack + 0.8, 0.4), stamp: easeOutCubic(progress(st, stamp + 0.2, 0.3)) };
    // The stack stands behind the vortex: the vortex dims well down so the stack reads, not a smear.
    s.dim = 0.65 * s.pages.opacity;
  }
  if (mode === 'freeze') {
    s.clock.opacity = 1;
    clockOnTau();
  }
  if (mode === 'push') {
    const pulses = cue('pulses', b0);
    const smooth = cue('smooth', pulses + 4);
    const ripple = cue('ripple', smooth + 9);
    s.pulses = { opacity: progress(st, Math.min(pulses, 0.4), 0.6), phase: tm * (1 + 0.6 * progress(st, ripple, 1)), amp: 0.05 + 0.07 * progress(st, ripple, 0.8) };
    s.clock = { opacity: progress(st, smooth + 0.3, 0.4), left: 1 - easeOutCubic(progress(st, smooth + 0.6, 4.5)), readout: -1, end: progress(st, smooth + 5.0, 0.4) };
    s.push.weight = progress(st, smooth + 0.6, 0.5);
    s.push.errors = progress(st, ripple + 0.8, 0.5);
    // Removed one ring at a time, outermost first, fitted into the scene.
    const gap = Math.max(0.5, Math.min(1.3, (end - ripple - 2.2) / (ERROR_RINGS + 0.5)));
    s.push.rings = Array.from({ length: ERROR_RINGS }, (_, i) => 1 - progress(st, ripple + 2.2 + i * gap, 0.4));
  }
  if (mode === 'unforced') {
    const off = cue('off', b0);
    s.pulses.opacity = clamp01(Math.min(progress(st, 0, 0.3), 1 - progress(st, off + 1.0, 0.5)));
    s.dashed = easeOutCubic(progress(st, off + 1.4, 0.8));
    s.question = { opacity: progress(st, off + 2.0, 0.4), pulse: 0.5 + 0.5 * Math.sin(tm * 3.2) };
    s.labels = [{ id: 'alone', opacity: progress(st, off + 2.4, 0.4) }];
  }
  if (mode === 'endtail') {
    // The closer's skater leaves (her area is YouTube's next-video box), the drain dims and
    // slides left, then the avatar and the low band come in. The upper right (x 1000-1720,
    // y 120-525) and a circle at (1360, 690) stay free for the end-screen elements.
    s.skater = { opacity: 1 - progress(st, 0, 0.8), span: 0.15, inset: 1, phase: 0 };
    s.dim = 0.5 * progress(st, 0.2, 1.2);
    s.endtail = { opacity: progress(st, 0.9, 0.8) };
  }
  if (mode === 'closer') {
    // The skater comes back, pulls the arms in again and spins up; on "explain" the spin settles.
    const sk = cue('skater', b0);
    const still = cue('still', dur);
    const spanAt = (x: number) => 1 - 0.85 * easeOutCubic(progress(x, sk + 1.6, 3.0));
    const rate = (x: number) => 1 - progress(x, still, 1.2);
    s.skater = { opacity: progress(st, sk + 0.4, 0.8), span: spanAt(st), inset: 1, phase: spinPhase(spanAt, rate, st) };
  }
  return s;
}
