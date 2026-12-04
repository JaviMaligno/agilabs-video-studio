// Geometry and wording of the chart this video climbs (pure: shared by states, drawings, tests).
// Row 0 is the bottom row. Labels are the quoted chart's; the rest is the script's wording.

/** The rail the marker climbs, left of both the real capture and the redrawn chart. */
export const RAIL_X = 96;

/** The real capture (scene 1): only the chart of the post, shown 870 wide. */
export const SHOT = { x: 150, y: 300, w: 870, h: 870, srcX: 316, srcY: 217, srcW: 566, imgW: 1312, imgH: 813 };
export const SHOT_ROW_H = SHOT.h / 6;
/** Centre of row r (may be fractional) of the real capture, in frame pixels. */
export const shotRowY = (r: number): number => SHOT.y + SHOT.h - (r + 0.5) * SHOT_ROW_H;
/**
 * Where the marker is on the capture when the hook starts and ends (rows). It stays beside
 * the bottom row, creeping up and bobbing: the rows above are told later, and the chart scene
 * picks it up exactly there, with no trip down.
 */
export const HOOK_FROM = -0.38;
export const HOOK_TO = 0.1;

/** The redrawn chart (scenes 2–9). */
export const CHART = { x: 150, y: 246, w: 870, rowH: 167, labelW: 226 };
export const CHART_BOTTOM = CHART.y + 6 * CHART.rowH;
export const rowTop = (r: number): number => CHART_BOTTOM - (r + 1) * CHART.rowH;
export const rowY = (r: number): number => CHART_BOTTOM - (r + 0.5) * CHART.rowH;

export type Row = { label: string[]; color: string; desc: string[] };
export const ROWS: Row[] = [
  { label: ['Numberphile', 'uploads', 'a video'], color: '#bf7fff', desc: ['famous puzzles that', 'change nothing'] },
  { label: ['Million-dollar', 'problems'], color: '#7fbfff', desc: [] },
  { label: ['Rewrite the', 'textbooks'], color: '#7fff7f', desc: ['how fast computers can be'] },
  { label: ['Locks', 'nobody uses'], color: '#ffff7f', desc: ['a lock nobody uses yet'] },
  { label: ['Quantum fix', 'is broken'], color: '#ffbf7f', desc: ['the new locks'] },
  { label: ["We're", 'fucked'], color: '#ff7f7f', desc: ['RSA · elliptic curves'] },
];

export type Mark = { row: number; text: string; kind: 'solved' | 'attacked' };
/** The five marks, in the order they are narrated. */
export const MARKS: Mark[] = [
  { row: 1, text: 'Riemann · Nov', kind: 'solved' },
  { row: 1, text: 'Navier–Stokes · Sep', kind: 'solved' },
  { row: 2, text: 'ETH · Oct', kind: 'solved' },
  { row: 3, text: 'Jul', kind: 'attacked' },
  { row: 4, text: '30 Nov', kind: 'attacked' },
];
/** Indexes of MARKS by date: Jul, Sep, Oct, Nov, 30 Nov. */
export const BY_DATE = [3, 1, 2, 0, 4];
export const LEGEND = { solved: 'solved', attacked: 'attacked, not broken' };
export const TOP_TAG = 'known since 1994';
