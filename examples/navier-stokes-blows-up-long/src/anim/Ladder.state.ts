// Ladder: chapter 7, "The route was opened in Madrid" (script rows 57-65, incl. 62b), on the
// chalk-on-slate board stage. Pure numbers and strings (no Remotion or React), checked by
// test/ladder.test.ts.
//
// madrid  (rows 57-58, 2-3 lines): a blackboard, two generic chalk figures; their names are set
//         under them on "Diego Córdoba" / "Luis Martínez-Zoroa"; small figures staring at screens
//         appear on "while most of the field…" (line 3, or ~5 s into line 2).
// cascade (row 59, 1-2 lines): nested rings at smaller and smaller scales draw in; each smaller
//         one lights from the bigger one; "infinite cascade" on line 2 (or ~8.5 s into line 1).
// rungs   (rows 60-61, 2-4 lines): rung 1 (the method) and rung 2 (2024, with Zheng); on line 2
//         two dashed gaps and the empty top rung "left alone · nobody"; line 3 fills rung 3
//         (Alpöge & Buckmaster, 7 Sep), then rung 4 (OpenAI, 8 Sep) on line 4 or near the end.
// quotes  (row 62, 1-2 lines): the Madrid figures and two quote cards, Buckmaster (paraphrase)
//         on line 1, Fefferman (verbatim) on line 2.
// slop    (row 62b, 1-2 lines): a messy machine-written page and a person with a red pen; on
//         line 2 the page tidies into a clean one while "two weeks" ticks off 14 days.
// refs    (rows 63-65, 3-5 lines): "v1 · 165 pages" with 16 references; late in line 1 the two
//         names are searched, "0 found" on line 2; line 3 "v2 · 166 pages", 22 references (the
//         other lines turn to bars, the three theirs grow and light), the new paragraph
//         slides in; line 4 the six new lines pulse ("the reference list did"); line 5 the
//         announcement page beside it, searched, "0 found".
//
// `marks` pins any named moment (keys of MOMENTS below) to a scene second, for tuning after TTS.
import { beatAt, clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type LadderMode = 'madrid' | 'cascade' | 'rungs' | 'quotes' | 'slop' | 'refs';
/** aside: line 4 of `rungs` is an aside about rung 3 (the same Alpöge, Riemann); rung 4 waits for the scene's end. */
export type LadderProps = { mode: LadderMode; marks?: Record<string, number>; aside?: boolean };
export const ASIDE = 'the same Alpöge · Riemann hypothesis proof · Nov 2026';
/** The aside card's three lines (row 61b). */
export const ASIDE_TITLE = 'the same Alpöge';
export const ASIDE_WHAT = 'Riemann hypothesis proof';
export const ASIDE_WHEN = 'Nov 2026 · computer-checked';

/** Names set in code under the two generic figures. */
export const NAMES = ['Diego Córdoba', 'Luis Martínez-Zoroa'] as const;

/** The ladder, bottom to top: what, how it was pushed and when, who. The last one stays empty. */
export const RUNGS = [
  { what: 'forced blow-ups', how: 'the method', who: 'Córdoba & Martínez-Zoroa', team: 'madrid' },
  { what: 'weakened viscosity', how: 'rough push · 2024', who: 'with Zheng', team: 'madrid' },
  { what: 'Euler, Boussinesq, porous medium', how: 'smooth push · 7 Sep', who: 'Alpöge & Buckmaster', team: 'ab' },
  { what: 'Navier–Stokes', how: 'smooth push · 8 Sep', who: 'OpenAI', team: 'openai' },
  { what: 'left alone', how: '', who: 'nobody', team: 'none' },
] as const;
export const GAPS_NOTE = 'two gaps: real viscosity · smooth push';

export const CASCADE_RINGS = 7;
export const CASCADE_LABEL = 'infinite cascade';

export const QUOTES = [
  { who: 'Buckmaster', kind: 'paraphrase', text: 'the credit for the basic idea goes to Córdoba and Martínez-Zoroa' },
  { who: 'Fefferman', kind: 'verbatim', text: 'the heroes of the story' },
] as const;

export const WEEKS_LABEL = 'two weeks';
export const DAYS = 14;

/** OpenAI's v1 reference list (article: sixteen references, eleven named "and five more"). */
export const REFS_V1: readonly (string | null)[] = [
  'Leray',
  'Navier',
  'Stokes',
  'Euler',
  'Fefferman',
  'Caffarelli–Kohn–Nirenberg',
  'Escauriaza–Seregin–Šverák',
  'Buckmaster–Vicol',
  'Albritton–Brué–Colombo',
  'Daneri–Székelyhidi',
  'Tao',
  null,
  null,
  null,
  null,
  null,
];
/** The six added in v2; three are theirs (article: forced Euler 2023, porous medium 2024, with Zheng). */
export const REFS_NEW: readonly { text: string | null; theirs: boolean }[] = [
  { text: null, theirs: false },
  { text: 'Córdoba, Martínez-Zoroa · 2023', theirs: true },
  { text: null, theirs: false },
  { text: 'Córdoba, Martínez-Zoroa · 2024', theirs: true },
  { text: 'Córdoba, Martínez-Zoroa, Zheng', theirs: true },
  { text: null, theirs: false },
];
export const V1_LABEL = 'v1 · 165 pages';
export const V2_LABEL = 'v2 · 166 pages';
export const SEARCH = 'Córdoba · Martínez-Zoroa';
export const FOUND_NONE = '0 found';
export const PARAGRAPH = 'those works established the strategy of forcing a singularity by amplification across scales';
export const ANNOUNCEMENT = 'announcement';

/** Named moments per mode, for `marks`. */
export const MOMENTS: Record<LadderMode, readonly string[]> = {
  madrid: ['board', 'nameA', 'nameB', 'screens'],
  cascade: ['rings', 'light', 'label'],
  rungs: ['rung2', 'gaps', 'rung3', 'rung4'],
  quotes: ['card1', 'card2', 'heroes'],
  slop: ['page', 'tidy', 'weeks'],
  refs: ['lines', 'search', 'found', 'v2', 'newLines', 'lit', 'para', 'diff', 'announce', 'annFound'],
};

const easeInOut = (p: number): number => {
  const x = clamp01(p);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

const zeros = (n: number): number[] => Array.from({ length: n }, () => 0);

const blank = (T: number) => ({
  T,
  // madrid / quotes
  board: 0,
  sketch: 0,
  figA: 0,
  figB: 0,
  nameA: 0,
  nameB: 0,
  screens: 0,
  // cascade
  rings: zeros(CASCADE_RINGS),
  lit: zeros(CASCADE_RINGS),
  label: 0,
  // rungs
  aside: 0,
  rung: zeros(RUNGS.length),
  gaps: 0,
  gapNote: 0,
  /** Index of the newest rung (fractional while it moves), for the focus band. */
  focus: 0,
  focusOn: 0,
  // quotes
  card1: 0,
  card2: 0,
  credit: 0,
  heroes: 0,
  // slop
  page: 0,
  person: 0,
  tidy: 0,
  weeks: 0,
  days: 0,
  // refs
  lines: 0,
  v2: 0,
  newLines: 0,
  litRefs: 0,
  search: 0,
  scan: 0,
  found: 0,
  para: 0,
  diff: 0,
  announce: 0,
  annScan: 0,
  annFound: 0,
});

export type LadderState = ReturnType<typeof blank>;

export function frameState(p: LadderProps, time: number, beats: number[], dur: number): LadderState {
  const t = sceneTime(time, dur);
  const d = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const T = Number.isFinite(time) ? Math.max(0, Math.min(time, 1e5)) : 0;
  const marks = p.marks ?? {};
  /** Beat i (made non-decreasing), or `fallback` when the scene has fewer lines. */
  const bs: number[] = [];
  const b = (i: number, fallback: () => number): number => {
    while (bs.length <= i) {
      const k = bs.length;
      const prev = k ? bs[k - 1] : 0;
      bs.push(beats.length > k ? Math.max(prev, beatAt(beats, k), 0) : Math.max(prev, fallback()));
    }
    return bs[i];
  };
  const m = (key: string, s: number): number => {
    const v = marks[key];
    return typeof v === 'number' && Number.isFinite(v) ? v : s;
  };
  const at = (s: number, len: number) => easeOutCubic(progress(t, fit(s, len, d), len));
  const lin = (s: number, len: number) => clamp01(progress(t, fit(s, len, d), len));
  const out = blank(T);
  const b0 = b(0, () => 0);

  if (p.mode === 'madrid' || p.mode === 'quotes') {
    // The board and the two figures are already up when quotes starts.
    const pre = p.mode === 'quotes';
    const board = m('board', b0);
    out.board = pre ? 1 : at(board, 0.8);
    out.sketch = pre ? 1 : lin(board + 0.6, 1.8);
    out.figA = pre ? 1 : at(board + 0.4, 0.7);
    out.figB = pre ? 1 : at(board + 0.8, 0.7);
    if (p.mode === 'madrid') {
      const b1 = b(1, () => b0 + 4);
      const b2 = b(2, () => b1 + 5);
      out.nameA = at(m('nameA', b1 + 0.9), 0.45);
      out.nameB = at(m('nameB', b1 + 2.0), 0.45);
      out.screens = at(m('screens', beats.length > 2 ? b2 + 0.2 : b1 + 5.0), 0.7);
      return out;
    }
    out.nameA = 1;
    out.nameB = 1;
    const b1 = b(1, () => b0 + 5);
    out.card1 = at(m('card1', b0 + 0.5), 0.5);
    out.credit = at(m('card1', b0 + 0.5) + 2.2, 0.5);
    out.card2 = at(m('card2', b1 + 0.6), 0.5);
    out.heroes = at(m('heroes', b1 + 4.0), 0.5);
    return out;
  }

  if (p.mode === 'cascade') {
    const b1 = b(1, () => b0 + 8.5);
    const rings = m('rings', b0 + 0.2);
    const light = m('light', b0 + 3.2);
    out.rings = Array.from({ length: CASCADE_RINGS }, (_, k) => at(rings + k * 0.4, 0.6));
    out.lit = Array.from({ length: CASCADE_RINGS }, (_, k) => at(light + k * 0.7, 0.6));
    out.label = at(m('label', beats.length > 1 ? b1 + 0.2 : b1), 0.5);
    return out;
  }

  if (p.mode === 'rungs') {
    const b1 = b(1, () => b0 + 6.5);
    const b2 = b(2, () => b1 + 4);
    const b3 = b(3, () => Math.max(b2 + 7.5, d - 3));
    const r2 = m('rung2', b0 + 1.2);
    const gaps = m('gaps', b1 + 0.2);
    const r3 = m('rung3', b2 + 3.2);
    const r4 = m('rung4', p.aside && beats.length > 3 ? Math.max(b3 + 3.5, d - 2.4) : beats.length > 3 ? b3 + 0.3 : b3);
    out.aside = p.aside && beats.length > 3 ? at(b3 + 0.3, 0.5) * (1 - at(r4 - 0.5, 0.4)) : 0;
    out.rung = [at(b0, 0.6), at(r2, 0.6), at(r3, 0.6), at(r4, 0.6), at(gaps + 0.5, 0.6)];
    out.gaps = at(gaps, 0.5);
    out.gapNote = at(gaps + 0.9, 0.5) * (1 - at(r3, 0.5));
    const steps: [number, number][] = [
      [r2, 1],
      [gaps + 0.5, 4],
      [r3, 2],
      [r4, 3],
    ];
    let f = 0;
    let prev = 0;
    for (const [s, idx] of steps) {
      f += (idx - prev) * easeInOut(lin(s, 0.5));
      prev = idx;
    }
    out.focus = f;
    out.focusOn = at(b0 + 0.3, 0.4);
    return out;
  }

  if (p.mode === 'slop') {
    const b1 = b(1, () => b0 + 6);
    const page = m('page', b0 + 0.2);
    const tidy = m('tidy', b1 + 0.3);
    out.page = at(page, 0.6);
    out.person = at(page + 0.6, 0.6);
    out.tidy = easeInOut(lin(tidy, Math.max(1, Math.min(4.5, d - tidy - 0.5))));
    out.weeks = at(m('weeks', b1 + 1.6), 0.45);
    out.days = out.tidy;
    return out;
  }

  // refs
  const b1 = b(1, () => b0 + 3.5);
  const b2 = b(2, () => b1 + 2.5);
  const b3 = b(3, () => b2 + 9);
  const b4 = b(4, () => b3 + 4.5);
  const lines = m('lines', b0 + 0.4);
  // The search runs over v1 while "sixteen references" is said; "0 found" lands on "None of them
  // was theirs" and holds until v2 replaces the page on "the new version had twenty-two".
  const search = m('search', Math.max(b0 + 2.0, b1 - 1.9));
  const found = m('found', Math.max(search + 1.7, b1 + 0.15));
  const v2 = m('v2', Math.max(found + 0.8, b2 + 1.0));
  const announce = m('announce', b4 + 0.4);
  out.page = at(b0, 0.6);
  out.lines = lin(lines, 2.2);
  out.search = at(search, 0.45) * (1 - at(v2, 0.4));
  out.scan = lin(search + 0.3, 1.3) * (1 - at(v2, 0.4));
  out.found = at(found, 0.35) * (1 - at(v2, 0.4));
  out.v2 = easeInOut(lin(v2, 0.8));
  out.newLines = lin(m('newLines', v2 + 0.4), 1.2);
  out.litRefs = at(m('lit', Math.max(v2 + 1.7, b2 + 2.6)), 0.5);
  out.para = at(m('para', b2 + 4.2), 0.7);
  out.diff = Math.sin(Math.PI * lin(m('diff', b3 + 2.0), 1.4));
  out.announce = at(announce, 0.7);
  out.annScan = lin(announce + 1.6, 1.3);
  out.annFound = at(m('annFound', announce + 3.0), 0.35);
  return out;
}
