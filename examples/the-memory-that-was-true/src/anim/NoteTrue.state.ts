// Pure state of the NoteTrue scenes (reel 23 rewrite, 2026-11-15: "The note that was true"). Each
// scene is a Codex illustration (public/scenes/r23-*.png) with the words, the robots' faces and the
// motion drawn in code: the bricks walling the door up, the calendar turning, the notes going red,
// yellowing, peeling off and flying to the new door. No Remotion or React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type NoteMode = 'hook' | 'july' | 'wall' | 'pref' | 'rot' | 'pending' | 'moving' | 'fix' | 'close';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type NoteTrueProps = { mode: NoteMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** The wall of notes, row by row (4 columns). The three reds are the article's three stale memories. */
export const WALL_NOTES = [
  'publish = one workflow',
  'likes short emails',
  'no sweeping claims',
  'tests: npm test',
  'Spanish in chat',
  'English in Jira',
  'article: pending',
  'one branch per article',
  'dates EN+ES',
  '2 posts: in review',
  'repo is public',
  'dark theme',
] as const;
export const RED_NOTES = [0, 6, 9] as const;
export const PREF_NOTE = 1;

const pulse = (t: number, start: number, len: number) => {
  const p = progress(t, start, len);
  return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
};
export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: NoteTrueProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const tc = Math.min(Number.isFinite(time) ? Math.max(time, 0) : 0, Number.isFinite(dur) ? Math.max(dur, 0) : 0);
  const b0 = beatAt(beats, 0);
  const b1 = beats.length > 1 && Number.isFinite(beats[1]) ? beats[1] : b0 + dur * 0.5;
  const cue = (i: number, fallback: number) => {
    const c = p.cues?.[i];
    return c !== undefined && Number.isFinite(c) ? c : fallback;
  };
  const P = (s: number, l: number) => progress(t, fit(s, l, dur), l);
  const E = (s: number, l: number) => easeOutCubic(P(s, l));
  const Pu = (s: number, l: number) => pulse(t, fit(s, l, dur), l);
  const zoom = 1 + 0.05 * progress(t, 0, Math.max(dur, 0.001));
  const face = (mood: Mood, look = 0, phase = 0): Face => ({ mood, blink: blinkAt(tc, 3.1, phase), look });
  const bob = Math.sin(tc * 3);
  // The wall, pref and rot scenes share one picture and blend into each other: one continuous push-in.
  // Blended joins cross-fade two scenes for 0.6 s: both hold the SAME still face there, or the eyes double.
  const JOIN = 0.75;
  const inJoin = t < JOIN;
  const outJoin = t > dur - JOIN;
  const still = (mood: Mood, look = 0): Face => ({ mood, blink: 0, look });
  const ease = (x: number) => Math.min(1, Math.max(0, x));
  const wallZoom = (from: number) => from + 0.03 * progress(t, 0, Math.max(dur, 0.001));

  switch (p.mode) {
    case 'hook': {
      // Frame 0 = the cover: the note "This way →" and the bricked door are already there; the door
      // flashes as "door" is spoken; the robot stays proud.
      const door = cue(0, b0 + 3.2);
      const toJoin = ease((t - (dur - 2 * JOIN)) / JOIN);
      return { view: 'hook' as const, zoom, bob, door: Pu(door, 0.9), faces: [outJoin ? still('proud') : face('proud', 0.6 * bob * (1 - toJoin))] };
    }
    case 'july': {
      // The open door, the calendar on July; on "changed" the month turns and the bricks go up row by
      // row; the note stays where it was ("stayed put").
      const changed = cue(1, b0 + 2.6);
      return {
        view: 'july' as const,
        // Same corridor as the hook: the push-in carries on from where the hook left it.
        zoom: 1.05 + 0.03 * progress(t, 0, Math.max(dur, 0.001)),
        cal: E(b0, 0.35),
        turn: P(changed - 0.3, 0.6),
        bricks: P(changed, Math.max(0.6, cue(2, changed + 1.6) - changed + 0.6)),
        stay: Pu(cue(2, changed + 1.6), 0.9),
        faces: [inJoin ? still('proud') : face('smile', -0.4 * ease((t - JOIN) / 0.4), 0.8)],
      };
    }
    case 'wall': {
      // The notes write themselves in; "Three had gone bad": three go red one after another; on
      // "mistake" a stamp "true when written" lands on each.
      const three = cue(0, b1);
      const mistake = cue(1, b1 + 1.6);
      return {
        view: 'wall' as const,
        zoom: wallZoom(1),
        notes: WALL_NOTES.map((_, i) => E(b0 + 0.08 * i, 0.3)),
        red: RED_NOTES.map((_, i) => E(three + 0.25 * i, 0.3)),
        stamp: RED_NOTES.map((_, i) => E(mistake - 0.2 + 0.2 * i, 0.3)),
        faces: [outJoin ? still('puzzled', 0.5) : face(t >= three ? 'puzzled' : 'smile', 0.5, 0.4)],
      };
    }
    case 'pref': {
      // The preference note lights green and grows; a small "only when I change my mind" pill.
      const likes = cue(0, b0 + 1.4);
      return {
        view: 'pref' as const,
        zoom: wallZoom(1.03),
        hi: E(likes - 0.2, 0.4),
        mind: E(cue(1, b0 + 3.4) - 0.3, 0.35),
        faces: [inJoin ? still('puzzled', 0.5) : outJoin ? still('happy') : face('happy', 0, 0.4)],
      };
    }
    case 'rot': {
      // The three state notes get an hourglass and yellow with age; the quotes pop as they are said.
      const pend = cue(0, b0 + 2.2);
      const now = cue(1, b0 + 3.2);
      return {
        view: 'rot' as const,
        zoom: wallZoom(1.06),
        // What the pref scene left on the wall (reds, stamps, green box, pill) fades as the notes age.
        was: 1 - E(b0, 0.9),
        age: P(b0, Math.max(1, dur - b0 - 0.4)),
        glass: E(b0 + 0.2, 0.35),
        sand: tc,
        q1: E(pend - 0.3, 0.3),
        q2: E(now - 0.2, 0.3),
        faces: [inJoin ? still('happy') : face('puzzled', 0.5 * Math.sin((t - JOIN) * 1.4), 0.4)],
      };
    }
    case 'pending': {
      // The robot shows its note "article: pending"; on line 2 a "Published" stamp lands on the article.
      const pub = cue(0, b1);
      return {
        view: 'pending' as const,
        zoom,
        lines: P(b0, 1.2),
        stamp: E(pub, 0.3),
        faces: [face(t >= pub ? 'oops' : 'proud', t >= pub ? -0.6 : 0)],
      };
    }
    case 'moving': {
      // A note on the wall; it shakes, peels and falls behind the boxes on "busy".
      const busy = cue(0, b0 + 3.2);
      return { view: 'moving' as const, zoom, shake: Pu(busy - 0.8, 0.8), fall: P(busy, 1.1) };
    }
    case 'fix': {
      // Line 1: the question card appears; line 2: the note flies from the bricked door to the new
      // door and gets a tick on "today".
      const q = cue(0, b1);
      const today = cue(1, b1 + 2.2);
      return {
        view: 'fix' as const,
        zoom,
        card: E(q - 0.1, 0.35),
        fly: E(q + 0.3, 1.3),
        tick: E(today, 0.3),
        faces: [face(t >= today ? 'happy' : 'focus', t >= today ? 0 : 0.7, 0.2)],
      };
    }
    default: {
      // The robot holds up a note about YOU with an hourglass; the label first, the question on line 2.
      const q = cue(0, b1);
      return {
        view: 'close' as const,
        zoom,
        label: E(b0, 0.35),
        note: E(b0 + 0.3, 0.4),
        sand: tc,
        ask: E(q, 0.4),
        faces: [face(t >= q ? 'smile' : 'focus', t >= q ? 0 : -0.5, 0.6)],
      };
    }
  }
}

export type NoteTrueState = ReturnType<typeof frameState>;
