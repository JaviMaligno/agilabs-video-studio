// Pure state of the ExpanderCut scenes ("the wall"). Illustrative graphs, not a real formula.
//   build      the dinner's three conditions as dots, joined where they share a friend (1 beat).
//   clustered  14 dots in two loose groups; a vertical cut on beat 0 lights the 2 crossing links;
//              "2 links cross" on beat 1.
//   tangle     the two groups slide into one ring wired like an expander (1 beat).
//   wall       the ring; a cut sweeps half a turn, the crossing links light (beat 0); "THE WALL"
//              on beat 1; "+" tokens pile up and never cancel on beat 2.
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type ExpanderMode = 'build' | 'clustered' | 'tangle' | 'wall';
export type ExpanderCutProps = { mode?: ExpanderMode };

export const N = 14;
/** Ring: each node links to the ones 1, 5 and 7 steps round (7 = opposite), so every half is tangled. */
export const STEPS = [1, 5, 7] as const;

export const RING: { x: number; y: number }[] = Array.from({ length: N }, (_, i) => {
  const a = (2 * Math.PI * i) / N - Math.PI / 2;
  return { x: Math.cos(a), y: Math.sin(a) };
});

/** Two groups of 7: nodes 0-6 on the left, 7-13 on the right. */
export const CLUSTER: { x: number; y: number }[] = Array.from({ length: N }, (_, i) => {
  const g = i < 7 ? 0 : 1;
  const k = i % 7;
  const a = (2 * Math.PI * k) / 7 + (g ? Math.PI : 0);
  return { x: (g ? 1.05 : -1.05) + 0.5 * Math.cos(a), y: 0.55 * Math.sin(a) };
});

const dedupe = (pairs: [number, number][]): [number, number][] => {
  const seen = new Set<string>();
  const out: [number, number][] = [];
  for (const [a, b] of pairs) {
    const i = Math.min(a, b);
    const j = Math.max(a, b);
    if (i === j || seen.has(`${i}-${j}`)) continue;
    seen.add(`${i}-${j}`);
    out.push([i, j]);
  }
  return out;
};

export const RING_EDGES: [number, number][] = dedupe(
  Array.from({ length: N }, (_, i) => STEPS.map((d) => [i, (i + d) % N] as [number, number])).flat(),
);

/** Inside each group: neighbours 1 and 2 steps round; plus two links between the groups. */
export const CLUSTER_EDGES: [number, number][] = dedupe([
  ...[0, 7].flatMap((o) => Array.from({ length: 7 }, (_, k) => [[o + k, o + ((k + 1) % 7)], [o + k, o + ((k + 2) % 7)]] as [number, number][]).flat()),
  [0, 10],
  [3, 7],
]);

/** The dinner's three conditions and the friends they share (build mode). */
export const DINNER_NODES = [
  { x: -0.9, y: -0.35, label: { en: 'Ana or not Bea', es: 'Ana o no Bea' } },
  { x: 0.9, y: -0.35, label: { en: 'Carlos or Diego', es: 'Carlos o Diego' } },
  { x: 0, y: 0.55, label: { en: 'not Ana, Bea, Carlos', es: 'no Ana, Bea, Carlos' } },
];
export const DINNER_EDGES = [
  { a: 0, b: 2, label: 'Ana, Bea' },
  { a: 1, b: 2, label: 'Carlos' },
];

/** Which side of a line through the centre at `angle` a point is on: -1 or 1. */
export const side = (pt: { x: number; y: number }, angle: number): number => {
  const v = Math.cos(angle) * pt.y - Math.sin(angle) * pt.x + 1e-3;
  return v >= 0 ? 1 : -1;
};

export type ExpanderCutState = {
  mode: ExpanderMode;
  appear: number;
  /** build: dots, then links. */
  dinner: { dots: number[]; links: number[] };
  /** 0 = cluster layout and edges, 1 = ring layout and edges. */
  morph: number;
  cut: { opacity: number; angle: number };
  /** Per edge of the shown edge set (cluster edges when morph < 0.5, else ring edges). */
  crossing: number[];
  crossCount: number;
  label: number;
  wall: number;
  tokens: number;
};

export function frameState(props: ExpanderCutProps, t: number, beats: number[], dur: number): ExpanderCutState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const mode = props.mode ?? 'wall';
  const base: ExpanderCutState = {
    mode,
    appear: 1,
    dinner: { dots: [0, 0, 0], links: [0, 0] },
    morph: 0,
    cut: { opacity: 0, angle: Math.PI / 2 },
    crossing: [],
    crossCount: 0,
    label: 0,
    wall: 0,
    tokens: 0,
  };
  if (mode === 'build') {
    const [b0] = beatsN(beats, 1, d);
    return {
      ...base,
      dinner: { dots: [0, 1, 2].map((i) => pop(st, b0 + i * 0.35, 0.45)), links: [0, 1].map((i) => pop(st, b0 + d * 0.5 + i * 0.5, 0.5)) },
    };
  }
  if (mode === 'clustered') {
    const b = beatsN(beats, 2, d);
    const cutOn = progress(st, b[0] + d * 0.25, 0.5);
    const angle = Math.PI / 2;
    const crossing = CLUSTER_EDGES.map(([i, j]) => (cutOn > 0 && side(CLUSTER[i], angle) !== side(CLUSTER[j], angle) ? 1 : 0));
    return {
      ...base,
      appear: pop(st, b[0] - 0.2, 0.6),
      cut: { opacity: cutOn, angle },
      crossing,
      crossCount: crossing.reduce<number>((a, c) => a + c, 0),
      label: pop(st, b[1], 0.5),
    };
  }
  if (mode === 'tangle') {
    const [b0] = beatsN(beats, 1, d);
    return { ...base, morph: inOut(progress(st, b0 + 0.2, Math.max(0.6, d - b0 - 0.8))) };
  }
  // wall
  const b = beatsN(beats, 3, d);
  const cutOn = progress(st, b[0] + 0.6, 0.4);
  const sweep = clamp01(progress(st, b[0] + 1.0, Math.max(0.5, d - b[0] - 1.5)));
  const angle = Math.PI / 2 + 0.2 + sweep * Math.PI;
  const crossing = RING_EDGES.map(([i, j]) => (cutOn > 0 && side(RING[i], angle) !== side(RING[j], angle) ? 1 : 0));
  return {
    ...base,
    morph: 1,
    cut: { opacity: cutOn, angle },
    crossing,
    crossCount: crossing.reduce<number>((a, c) => a + c, 0),
    label: pop(st, b[0] + 1.2, 0.5),
    wall: pop(st, b[1] + 0.2, 0.5),
    tokens: clamp01(progress(st, b[2] + 0.5, Math.max(0.5, d - b[2] - 1.2))),
  };
}
