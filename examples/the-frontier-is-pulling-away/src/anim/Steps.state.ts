// One picture for the whole reel: three robots on pedestals whose height is the score of the best
// AI of each kind on each day (Epoch AI's index, 11 Dec 2025 to 21 Dec 2026), and a shelf fixed at
// GPT-5.2's score, where the receipts live. Pure: progress and scores, no pixels.
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type Kind = 'paid' | 'open' | 'laptop';
export const KINDS: Kind[] = ['paid', 'open', 'laptop'];
/** [days since 11 Dec 2025, score]. The laptop's last score is the compressed version, the one you run. */
export const RECORDS: Record<Kind, [number, number][]> = {
  paid: [[0, 157.21], [84, 160.3], [133, 163.01], [180, 163.62], [225, 164.26], [264, 166.26], [266, 169.43], [333, 172.09], [365, 174.66]],
  open: [[0, 145.95], [47, 148.48], [117, 150.35], [130, 151.52], [187, 153.0], [217, 158.36], [310, 158.75], [316, 161.08]],
  laptop: [[0, 138.09], [75, 143.87], [112, 145.85], [132, 146.67], [246, 150.7], [344, 150.96], [372, 154.76]],
};
/**
 * Average distance to the best paid AI in points, 23 Apr to 21 Dec of each year (the article's
 * chart). One day against another hides it: the finding is about the year's average.
 */
export const LEAD: Record<'open' | 'laptop', [number, number]> = { open: [6.8, 10.0], laptop: [12.1, 17.9] };
export const LEVEL = 154.37; // GPT-5.2
export const END = 375; // 21 Dec 2026
export const JULY = 217; // Kimi K3, 16 Jul 2026
/** Scenes cross-fade over this long: nothing may start moving before it is over. */
export const JOIN = 0.7;
const RAMP = 10; // days a new record takes to climb, so a pedestal rises instead of jumping

export const scoreAt = (k: Kind, day: number): number => {
  const r = RECORDS[k];
  let v = (r[0] as [number, number])[1];
  for (let i = 1; i < r.length; i++) {
    const [d, s] = r[i] as [number, number];
    v += (s - (r[i - 1] as [number, number])[1]) * clamp01((day - (d - RAMP)) / RAMP);
  }
  return v;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dateLabel = (day: number): string => {
  const d = new Date(Date.UTC(2025, 11, 11) + Math.round(day) * 86400000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

export type Mode = 'hook' | 'kinds' | 'lead' | 'job' | 'race' | 'moral' | 'catch' | 'result' | 'more' | 'ask';
const ORDER: Mode[] = ['hook', 'kinds', 'lead', 'job', 'race', 'moral', 'catch', 'result', 'more', 'ask'];
export type StepsProps = { mode: Mode; m?: Record<string, number> };

export const frameState = (p: StepsProps, tRaw: number, beats: number[], dur: number) => {
  const t = sceneTime(tRaw, dur);
  const k = ORDER.indexOf(p.mode);
  const b = (i: number, d: number) => (Number.isFinite(beats[i]) ? (beats[i] as number) : d);
  /** Mark `n`, or a fallback second; never later than what leaves room to finish. */
  const at = (n: string, d: number) => {
    const v = p.m?.[n];
    return Math.max(0, Math.min(Number.isFinite(v) ? (v as number) : d, Math.max(0, dur - 1)));
  };
  /** Progress of a step of scene `mode`: 0 before that scene, 1 after it. */
  const step = (mode: Mode, start: number, len: number) => {
    const j = ORDER.indexOf(mode);
    return k < j ? 0 : k > j ? 1 : easeOutCubic(progress(t, start, len));
  };
  const during = (mode: Mode, start: number, len: number, end = Infinity) =>
    p.mode === mode ? easeOutCubic(progress(t, start, len)) * (1 - progress(t, end, 0.35)) : 0;

  let day = 0;
  // The lead draws yearly averages (avg), and the job is told a year back from its first frame:
  // both stay on the first day, and the date returns with 'a year ago'.
  if (p.mode === 'race') {
    const s2 = b(1, 4);
    const a = progress(t, JOIN, Math.max(0.6, at('july', 2.2) - JOIN));
    day = JULY * a + (END - JULY) * progress(t, s2, Math.max(0.6, at('december', s2 + 1) + 0.5 - s2));
  }
  if (k > ORDER.indexOf('race')) day = END;

  const lit = KINDS.map((_, i) => {
    if (p.mode !== 'kinds') return 1;
    const starts = [at('pay', 1), b(1, 3), b(2, 6)];
    const s = starts[i] as number;
    const next = starts[i + 1] ?? Infinity;
    const on = progress(t, starts[0] as number, 0.3); // all three lit until the first one is named
    return 1 - 0.65 * on * (1 - Math.max((i === 0 ? 1 : progress(t, s, 0.3)) * (1 - progress(t, next, 0.3)), i === 2 ? 0 : progress(t, (starts[2] as number) + 1.6, 0.4)));
  });
  if (p.mode === 'more') lit[0] = 1 - 0.6 * easeOutCubic(progress(t, at('less', 2.5), 0.8));
  if (p.mode === 'ask') lit[0] = 0.4;

  const scores = KINDS.map((x) => scoreAt(x, day));
  const raceOn = k >= ORDER.indexOf('race');
  return {
    day,
    date: p.mode === 'lead' || (p.mode === 'job' && t < JOIN + 0.3) ? (p.mode === 'job' || t > at('ahead', 3) + 0.15 ? '2026 average' : '2025 average') : dateLabel(day),
    scores,
    lit,
    /** Coins into the paid AI's booth: until the second kind is named, then they fade for good. */
    coins: p.mode === 'hook' ? 1 : p.mode === 'kinds' ? 1 - progress(t, b(1, 3) - 0.3, 0.4) : 0,
    /** 0 = three wide columns, 1 = shelf on the left and three narrower ones. */
    lay: step('job', JOIN, 0.7),
    /** 0 = the opening framing, 1 = lowered, to leave room to climb. */
    low: step('lead', JOIN, 0.7),
    /** The lead scene draws yearly averages (LEAD), not a day: in after the join, out in the next scene. */
    avg: step('lead', JOIN, 0.7) * (1 - step('job', JOIN, 0.7)),
    /** 0 = the 2025 average, 1 = the 2026 one. */
    grow: step('lead', at('ahead', 3), 1.1),
    server: step('kinds', at('server', 6), 0.4),
    dateOpacity: p.mode === 'job' ? 1 - progress(t, JOIN, 0.25) + progress(t, Math.max(JOIN + 0.4, b(1, 3)), 0.3) : step('lead', 0.2, 0.4),
    shelfOpacity: step('job', at('receipts', 1.5) - 0.7, 0.4),
    lineOpacity: step('job', at('top', 4), 0.6),
    /** The receipts: drop on the shelf untidy, go to the paid AI, come back in piles. */
    drop: step('job', at('receipts', 1.5) - 0.4, 0.5),
    trip: p.mode === 'job' ? progress(t, at('top', 4), 1.5) : k > ORDER.indexOf('job') ? 1 : 0,
    reached: [k >= ORDER.indexOf('race') || (p.mode === 'job' && t > at('top', 4) + 1.5) ? 1 : 0, raceOn && day >= JULY ? 1 : 0, raceOn && day >= 372 ? 1 : 0],
    up: during('moral', at('smarter', 1), 0.4, b(1, 5)),
    still: during('moral', at('harder', 3), 0.4, b(1, 5)),
    tag: step('moral', b(1, 5) + 0.4, 0.4),
    flip: step('moral', at('need', 6), 0.5),
    price: during('catch', at('laptop', 1), 0.4, at('and', 5)),
    strike: during('catch', at('dont', 4), 0.35),
    hand: step('catch', at('try', 6), 0.8),
    card: during('catch', at('try', 6) - 0.1, 0.3, dur - 0.8),
    keep: during('result', at('keep', 1), 0.4),
    back: step('result', at('paying', 4) - 0.3, 0.9),
    /** Receipts, emails, travel: down from the paid AI to the laptop, one after another. */
    enter: step('more', 0.3, 0.5),
    moved: [0, 1, 2].map((i) => step('more', at('jobs', 0.6) + 0.5 + i * 0.55, 0.8)),
    veil: during('ask', JOIN, 0.5),
    ask: during('ask', JOIN + 0.12, 0.7),
  };
};
