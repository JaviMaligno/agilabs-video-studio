// SwarmMap: chapter 2, "Ten thousand AIs". The model behind the proof, then the swarm as a map of
// groups: half asked to prove "stays smooth", half "breaks"; a small Euler group that falls first
// and passes its proof to every Navier–Stokes group (which grow, dots pulled in from the edges);
// Codex as a courier carrying notes between groups; the swarm condensing into the 166-page paper
// that the checker stamps "✓ Lean"; and, last, the clusters dimming while only the notes stay lit.
//
// One scene per mode (script rows 16, 18-23). Each mode opens on the end state of the one before,
// so consecutive scenes cut cleanly. Pure numbers and strings (no Remotion or React). Dot
// positions are given in the landscape design frame (1920x1080); the drawing fits that frame into
// the vertical stage, so the state itself is format-free. Illustrative: the dot count stands for
// the swarm, the labels carry the article's figures.
import { beatAt, clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';
import { cloudAt, rnd } from './SwarmToVortex.state.ts';
import { FPS, SCENE_TRANSITION } from '../timing.ts';

export const MODES = ['model', 'groups', 'euler', 'handoff', 'courier', 'lean', 'notes'] as const;
export type SwarmMapMode = (typeof MODES)[number];

export type SwarmMapProps = {
  mode: SwarmMapMode;
  /**
   * Optional scene seconds that replace this mode's computed cue times, by index (see `CUE_NAMES`).
   * Use after TTS when a label should land on a word that the default offsets miss.
   */
  cues?: (number | null)[];
};

// --- On-screen text, exactly as the script's Visual column and the article write it. ---
export const TEXT = {
  astra: 'GPT-6 Astra · released',
  internal: 'internal model · still training',
  smooth: 'stays smooth',
  breaks: 'breaks',
  count: '2.7 million messages · ~130 billion tokens',
  euler: 'no viscosity, no push (Euler)',
  eulerStat: '~100 agents · ~50 h',
  courier: 'Codex',
  pages: '166 pages',
  lean: '✓ Lean',
  leanStat: '17 h · GPT-6 Astra',
} as const;

// --- Geometry of the map, in landscape frame pixels (stage: x 160-1760, y 140-830). ---
export const DOTS = 1800;
/** Navier–Stokes clusters: 0-2 "stays smooth" (left), 3-5 "breaks" (right). */
export const CLUSTERS = [
  { x: 400, y: 470 },
  { x: 640, y: 380 },
  { x: 560, y: 640 },
  { x: 1520, y: 470 },
  { x: 1280, y: 380 },
  { x: 1360, y: 640 },
] as const;
export const EULER = { x: 960, y: 600, r: 46 } as const;
export const CLUSTER_R = 82;
/** How much the clusters grow when the reserve is pulled in. */
export const GROW = 0.15;
/** Where the swarm condenses into the paper (lean). */
export const STACK = { x: 820, y: 540 } as const;
/** Courier route: zig-zag left/right so every hop crosses between groups. */
export const ROUTE = [0, 3, 1, 4, 2, 5] as const;

export type Role = 'ns' | 'reserve' | 'euler';
/** Each dot's job: ~3.5 % the Euler group, ~26 % held elsewhere until the hand-off, the rest Navier–Stokes. */
export const roleOf = (i: number): Role => {
  const r = rnd(i, 11);
  return r < 0.035 ? 'euler' : r < 0.3 ? 'reserve' : 'ns';
};
export const clusterOf = (i: number): number => i % CLUSTERS.length;

// --- Cues: the moments of each mode, from its beats (one per narration line) plus offsets. ---
export const CUE_NAMES: Record<SwarmMapMode, readonly string[]> = {
  model: ['astraTag', 'internalLit'],
  groups: ['gather', 'smooth', 'breaks'],
  euler: ['form', 'viscosity', 'push'],
  handoff: ['light', 'stat', 'sheet', 'pull'],
  courier: ['walls', 'courier'],
  lean: ['condense', 'pages', 'checker', 'stamp', 'stat'],
  notes: ['burst', 'dim', 'glow', 'count'],
};

/** Beats in order (a beat never before the previous one); missing beats fall back to the previous. */
const ordered = (beats: number[], n: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const b = beats[i];
    const v = b !== undefined && Number.isFinite(b) ? b : i ? out[i - 1] : beatAt(beats, 0);
    out.push(Math.max(i ? out[i - 1] : 0, v));
  }
  return out;
};

/** Lines each mode is written for (script rows 16, 18-23 split into sentences). */
export const BEATS: Record<SwarmMapMode, number> = { model: 2, groups: 3, euler: 1, handoff: 2, courier: 2, lean: 3, notes: 3 };

/**
 * Cue times of a mode, before fitting. Offsets are word positions estimated at the house pace
 * (~2.9 words/s); after TTS, override any of them with `cues`.
 */
export const cueTimes = (mode: SwarmMapMode, beats: number[], cues?: (number | null)[]): number[] => {
  const b = ordered(beats, BEATS[mode]);
  const raw: Record<SwarmMapMode, number[]> = {
    // "Not from GPT-6 Astra," ~+0.4; "but from an internal one" ~+3.4.
    model: [b[1] + 0.4, b[1] + 3.4],
    // Dots gather as line 0 starts; "stay smooth" ~+2.6 in line 1; "break" ~+1.0 in line 2.
    groups: [b[0] + 0.1, b[1] + 2.4, b[2] + 0.9],
    // "the same question without viscosity" ~+5.6; "with no push at all" ~+10.4.
    euler: [b[0] + 0.3, b[0] + 5.6, b[0] + 10.4],
    // "That one fell first" lights it; "about a hundred agents" ~+1.6; line 1: sheet, then the pull.
    handoff: [b[0] + 0.2, b[0] + 1.6, b[1] + 0.8, b[1] + 1.8],
    // Line 0: the walls; line 1: "OpenAI's coding agent" ~+0.7, the courier steps in.
    courier: [b[0] + 0.3, b[1] + 0.7],
    // "166-page paper" ~+1.2; line 1: checker walks in, "a program checks every step" ~+4.0; line 2.
    lean: [b[0] + 0.1, b[0] + 1.2, b[1] + 0.2, b[1] + 4.0, b[2] + 0.2],
    // Line 0: the messages burst, "2.7 million" ~+0.5 shows the count; line 1: they dim; line 2:
    // "summaries" ~+2.4, the notes glow.
    notes: [b[0] + 0.1, b[1] + 0.2, b[2] + 1.6, b[0] + 0.5],
  };
  return raw[mode].map((v, k) => {
    const o = cues?.[k];
    return o !== undefined && o !== null && Number.isFinite(o) ? o : v;
  });
};

const ease = (t: number, start: number, len: number, dur: number): number => easeOutCubic(progress(t, fit(start, len, dur), len));
const lin = (t: number, start: number, len: number, dur: number): number => progress(t, fit(start, len, dur), len);

export type SwarmMapState = {
  /** Clock for flicker, drift and bobbing (seconds, clamped to the scene). */
  T: number;
  mode: SwarmMapMode;
  /** Row 16: the two models. */
  robots: { astra: number; internal: number; astraTag: number; internalTag: number; dim: number; lit: number };
  /** Cloud → clusters (per dot staggered by `dotK`). */
  gather: number;
  /** Message lines flickering inside each cluster. */
  links: number;
  smoothTag: number;
  breaksTag: number;
  count: number;
  euler: { form: number; viscosity: number; push: number; light: number; stat: number };
  /** The proof sheet travelling from the Euler group to every Navier–Stokes group, and the pull. */
  sheet: number;
  pull: number;
  /** Rings that keep each group's talk inside it. */
  walls: number;
  courier: { appear: number; from: number; to: number; hop: number; notes: number[] };
  lean: { condense: number; stack: number; pages: number; checker: number; stamp: number; stat: number };
  /** Notes mode: the messages burst, the clusters dim, the notes glow. */
  burst: number;
  dim: number;
  glow: number;
};

/** notes: seconds it holds the lean scene's last picture (the cross-fade into it), then its labels' exit. */
export const NOTES_HOLD = SCENE_TRANSITION / FPS;
export const NOTES_LABELS_OUT = 0.4;

const fin = (x: number, d = 0) => (Number.isFinite(x) ? x : d);

export const HOP_MAX = 1.1;
export const HOP_MIN = 0.35;

/** Courier route position: hop index, from/to clusters, progress in the hop, notes dropped. */
export const courierAt = (tt: number, start: number, dur: number) => {
  const end = Number.isFinite(dur) ? dur - 0.4 : start + ROUTE.length * HOP_MAX;
  const hopLen = Math.min(HOP_MAX, Math.max(HOP_MIN, (end - start) / (ROUTE.length - 1)));
  const n = Math.max(0, (tt - start) / hopLen);
  const j = Math.floor(n);
  const from = ROUTE[j % ROUTE.length];
  const to = ROUTE[(j + 1) % ROUTE.length];
  const hop = n - j;
  // Note of route stop k is dropped when the courier reaches it (stop 0 on arrival).
  const notes = CLUSTERS.map((_, c) => {
    const k = ROUTE.indexOf(c as (typeof ROUTE)[number]);
    return clamp01((n - k + 0.15) / 0.3);
  });
  return { from, to, hop, notes };
};

export function frameState(props: SwarmMapProps, time: number, beats: number[], dur: number): SwarmMapState {
  const mode: SwarmMapMode = (MODES as readonly string[]).includes(props.mode) ? props.mode : 'groups';
  const t = sceneTime(fin(time), dur);
  const T = Math.max(0, Math.min(fin(time), Number.isFinite(dur) && dur > 0 ? dur : 1e5));
  const c = cueTimes(mode, beats, props.cues);
  const idx = MODES.indexOf(mode);
  const after = (m: SwarmMapMode) => idx > MODES.indexOf(m);
  const S: SwarmMapState = {
    T,
    mode,
    robots: { astra: 0, internal: 0, astraTag: 0, internalTag: 0, dim: 0, lit: 0 },
    gather: after('groups') ? 1 : 0,
    links: 0,
    smoothTag: after('groups') ? 1 : 0,
    breaksTag: after('groups') ? 1 : 0,
    count: 0,
    euler: { form: after('euler') ? 1 : 0, viscosity: after('euler') ? 1 : 0, push: after('euler') ? 1 : 0, light: after('handoff') ? 1 : 0, stat: after('handoff') ? 1 : 0 },
    sheet: after('handoff') ? 1 : 0,
    pull: after('handoff') ? 1 : 0,
    walls: 0,
    courier: { appear: 0, from: ROUTE[0], to: ROUTE[1], hop: 0, notes: CLUSTERS.map(() => 0) },
    lean: { condense: 0, stack: 0, pages: 0, checker: 0, stamp: 0, stat: 0 },
    burst: 0,
    dim: 0,
    glow: 0,
  };
  const linksOn = clamp01(progress(t, 0, 0.3));

  switch (mode) {
    case 'model': {
      S.robots = {
        astra: ease(t, 0, 0.6, dur),
        internal: ease(t, 0.15, 0.6, dur),
        astraTag: ease(t, c[0], 0.45, dur),
        internalTag: ease(t, c[1], 0.45, dur),
        dim: lin(t, c[1], 0.6, dur),
        lit: ease(t, c[1], 0.6, dur),
      };
      break;
    }
    case 'groups': {
      S.gather = lin(t, c[0], 2.4, dur);
      S.links = linksOn;
      S.smoothTag = ease(t, c[1], 0.5, dur);
      S.breaksTag = ease(t, c[2], 0.5, dur);
      break;
    }
    case 'euler': {
      S.links = linksOn;
      S.euler.form = lin(t, c[0], 1.8, dur);
      S.euler.viscosity = ease(t, c[1], 0.5, dur);
      S.euler.push = ease(t, c[2], 0.5, dur);
      break;
    }
    case 'handoff': {
      S.links = linksOn;
      S.euler.light = ease(t, c[0], 0.5, dur);
      S.euler.stat = ease(t, c[1], 0.45, dur);
      S.sheet = lin(t, c[2], 1.5, dur);
      S.pull = lin(t, c[3], 2.4, dur);
      break;
    }
    case 'courier': {
      S.links = linksOn;
      S.walls = ease(t, c[0], 0.8, dur);
      const start = fit(c[1], 0.5, dur);
      const appear = ease(t, start, 0.5, dur);
      const tt = Math.min(t, Number.isFinite(dur) ? dur : t);
      const r = courierAt(tt, start + 0.5, dur);
      S.courier = { appear, ...r, notes: t >= Number.MAX_SAFE_INTEGER ? r.notes.map(() => 1) : r.notes };
      if (appear <= 0) S.courier.notes = S.courier.notes.map(() => 0);
      break;
    }
    case 'lean': {
      const out = lin(t, c[0], 0.5, dur);
      // The Euler label and its figure leave first, before the paper and "166 pages" come in.
      S.euler.viscosity = 1 - out;
      S.euler.stat = 1 - out;
      S.walls = 1 - out;
      S.courier = { appear: 1 - out, from: ROUTE[0], to: ROUTE[0], hop: 0, notes: CLUSTERS.map(() => 1 - out) };
      S.links = linksOn * (1 - out);
      S.lean = {
        condense: lin(t, c[0] + 0.2, 1.8, dur),
        stack: ease(t, c[0] + 0.9, 0.8, dur),
        pages: ease(t, c[1], 0.45, dur),
        checker: lin(t, c[2], 1.3, dur),
        stamp: ease(t, c[3], 0.35, dur),
        stat: ease(t, c[4], 0.45, dur),
      };
      break;
    }
    case 'notes': {
      S.links = linksOn;
      S.walls = 1;
      S.courier = { appear: 1, from: ROUTE[0], to: ROUTE[0], hop: 0, notes: CLUSTERS.map(() => 1) };
      // Through the cross-fade the scene holds the previous one's last picture (the paper and its
      // labels), so nothing is drawn twice. Then the paper's labels leave, and only after them the
      // clusters come back with the map's labels, so the two sets of labels never overlap.
      const out = lin(t, NOTES_HOLD, NOTES_LABELS_OUT, dur);
      const back = lin(t, NOTES_HOLD + NOTES_LABELS_OUT, 0.8, dur);
      S.lean = { condense: 1 - back, stack: 1 - back, pages: 1 - out, checker: 0, stamp: 1 - out, stat: 1 - out };
      // The count takes the place of the Euler label under the map, on "2.7 million".
      S.euler.viscosity = 0;
      S.euler.push = 0;
      S.euler.stat = 0;
      S.count = ease(t, Math.max(c[3], NOTES_HOLD + NOTES_LABELS_OUT), 0.5, dur);
      S.burst = ease(t, c[0], 0.5, dur) * (1 - lin(t, c[1], 0.8, dur));
      S.dim = lin(t, c[1], 0.8, dur);
      S.glow = ease(t, c[2], 0.6, dur);
      break;
    }
  }
  return S;
}

// --- Dot positions (landscape design frame). ---

/** Own progress of dot i inside a global 0..1 move (staggered so the swarm flows, not jumps). */
export const dotK = (i: number, p: number, spread = 0.45, channel = 3): number => {
  const delay = rnd(i, channel) * spread;
  return easeOutCubic(clamp01((p - delay) / (1 - spread)));
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Home of dot i in its cluster (radius grows with the pull), with a small living wobble. */
export const homeAt = (i: number, T: number, grow: number): { x: number; y: number } => {
  const role = roleOf(i);
  const ctr = role === 'euler' ? EULER : CLUSTERS[clusterOf(i)];
  const R = role === 'euler' ? EULER.r : CLUSTER_R * (1 + GROW * grow);
  const a = rnd(i, 6) * Math.PI * 2;
  const r = R * Math.sqrt(rnd(i, 7));
  const sp = 0.6 + rnd(i, 4);
  return {
    x: ctr.x + r * Math.cos(a) + 5 * Math.sin(T * sp * 1.3 + i),
    y: ctr.y + r * Math.sin(a) * 0.9 + 5 * Math.cos(T * sp + i * 1.7),
  };
};

/** Where dots wait before they are given a job: the side margins of the stage. */
export const sideAt = (i: number, T: number): { x: number; y: number } => {
  const left = rnd(i, 8) < 0.5;
  const x = left ? 178 + 92 * rnd(i, 9) : 1650 + 92 * rnd(i, 9);
  const y = 250 + 540 * rnd(i, 10);
  return { x: x + 6 * Math.sin(T * 0.9 + i), y: y + 8 * Math.cos(T * 0.7 + i * 1.3) };
};

/** Where the condensing swarm lands: the paper stack. */
export const stackAt = (i: number): { x: number; y: number } => ({
  x: STACK.x - 120 + 240 * rnd(i, 13),
  y: STACK.y - 60 + 140 * rnd(i, 14),
});

export type Dot = { x: number; y: number; o: number; role: Role; cluster: number };

/** Position and opacity of dot i in a frame state. */
export const dotAt = (i: number, s: SwarmMapState): Dot => {
  const role = roleOf(i);
  const cl = clusterOf(i);
  const T = s.T;
  const cloud = cloudAt(i, T, 1600, 690);
  const c0 = { x: 160 + cloud.x, y: 140 + cloud.y };
  const side = sideAt(i, T);
  const g = dotK(i, s.gather);
  let p: { x: number; y: number };
  let o = 0.55 + 0.45 * Math.abs(Math.sin(T * 3 + i));
  if (role === 'ns') {
    const h = homeAt(i, T, s.pull);
    p = { x: lerp(c0.x, h.x, g), y: lerp(c0.y, h.y, g) };
  } else {
    const waiting = { x: lerp(c0.x, side.x, g), y: lerp(c0.y, side.y, g) };
    const k = role === 'euler' ? dotK(i, s.euler.form, 0.4, 15) : dotK(i, s.pull, 0.5, 16);
    const h = homeAt(i, T, s.pull);
    // Waiting dots are dimmer: they belong to the other problems until called.
    p = { x: lerp(waiting.x, h.x, k), y: lerp(waiting.y, h.y, k) };
    o *= lerp(lerp(1, 0.45, g), 1, k);
  }
  const cz = dotK(i, s.lean.condense, 0.4, 17);
  if (cz > 0) {
    const q = stackAt(i);
    p = { x: lerp(p.x, q.x, cz), y: lerp(p.y, q.y, cz) };
    o *= 1 - cz;
  }
  o *= 1 - 0.82 * s.dim;
  if (s.mode === 'model') o = 0;
  return { x: p.x, y: p.y, o: clamp01(o), role, cluster: cl };
};
