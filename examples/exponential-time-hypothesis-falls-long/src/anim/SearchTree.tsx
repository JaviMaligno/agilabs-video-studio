import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { CUTS, FIX, GUESS, frameState, key, type Path, type SearchTreeProps } from './SearchTree.state.ts';
import { FRIENDS } from './DinnerParty.state.ts';
import { GREEN, RED } from './DinnerParty.tsx';
import { LandStage } from './land.tsx';

export { frameState };
export type { SearchTreeProps };

const AMBER = '#f59e0b';
const X0 = 250;
const W = 1320;
const Y0 = 40;
const DY = 150;

const pos = (p: Path) => {
  const L = p.length;
  const idx = p.reduce<number>((n, v) => n * 2 + (v ? 0 : 1), 0);
  return { x: X0 + ((idx + 0.5) * W) / 2 ** L, y: Y0 + L * DY };
};
const isUnder = (p: Path, root: Path) => p.length >= root.length && root.every((v, i) => p[i] === v);

/** Every node of the tree, root first. */
const ALL: Path[] = [];
for (let L = 0; L <= 4; L++) for (let i = 0; i < 2 ** L; i++) ALL.push(Array.from({ length: L }, (_, b) => ((i >> (L - 1 - b)) & 1) === 0));

/** The yes/no tree over the four friends: prune what already breaks a condition, guess deep, step back. */
export const SearchTree: React.FC<AnimProps & SearchTreeProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  // How faded a node is by the cuts above it.
  const fade = (q: Path) => CUTS.reduce((o, c, i) => (isUnder(q, c) ? Math.min(o, 1 - 0.85 * s.cuts[i]) : o), 1);
  const onGuess = (q: Path) => q.length > 0 && isUnder(GUESS, q) && q.length <= s.guess + 1e-6;
  const edges = ALL.filter((q) => q.length > 0).map((q) => {
    const a = pos(q.slice(0, -1));
    const b = pos(q);
    const yes = q[q.length - 1];
    const g = isUnder(GUESS, q) && q.length - 1 < s.guess;
    // Partial draw of the guess edge being walked.
    const part = g ? Math.min(1, s.guess - (q.length - 1)) : 0;
    const last = key(q) === key(GUESS);
    const retreat = last ? 1 - s.back : 1;
    const fixEdge = key(q) === key(FIX);
    return (
      <g key={key(q)}>
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={alpha(yes ? GREEN : RED, 0.35)} strokeWidth={3} opacity={fade(q)} />
        {part > 0 ? <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * part * retreat} y2={a.y + (b.y - a.y) * part * retreat} stroke={C.accentText} strokeWidth={9} strokeLinecap="round" /> : null}
        {fixEdge && s.fix > 0 ? <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * s.fix} y2={a.y + (b.y - a.y) * s.fix} stroke={C.accentText} strokeWidth={9} strokeLinecap="round" /> : null}
      </g>
    );
  });
  const cutMarks = CUTS.map((c, i) => {
    const a = pos(c.slice(0, -1));
    const b = pos(c);
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const n = Math.hypot(dx, dy);
    const ux = -dy / n;
    const uy = dx / n;
    const L = 34 * s.cuts[i];
    return s.cuts[i] > 0 ? <line key={i} x1={m.x - ux * L} y1={m.y - uy * L} x2={m.x + ux * L} y2={m.y + uy * L} stroke={AMBER} strokeWidth={8} strokeLinecap="round" /> : null;
  });
  const wrong = pos(GUESS);
  const fix = pos(FIX);
  return (
    <LandStage vertical={p.vertical} opacity={s.appear}>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        {edges}
        {cutMarks}
        {ALL.map((q) => {
          const c = pos(q);
          const lit = onGuess(q) && !(key(q) === key(GUESS) && s.back > 0.5);
          const r = q.length === 0 ? 20 : q.length === 4 ? 13 : 16;
          return <circle key={key(q)} cx={c.x} cy={c.y} r={r} fill={lit || q.length === 0 ? C.accentText : C.card} stroke={C.accentText} strokeWidth={4} opacity={fade(q)} />;
        })}
        {s.wrong > 0 ? (
          <text x={wrong.x} y={wrong.y + 52} textAnchor="middle" fontSize={40} fontWeight={900} fill={RED} opacity={s.wrong * (1 - 0.5 * s.back)}>
            ✗
          </text>
        ) : null}
        {s.back > 0 && s.back < 1 ? (
          <path d={`M ${wrong.x} ${wrong.y - 18} Q ${wrong.x - 30} ${wrong.y - 90} ${pos(GUESS.slice(0, 3)).x - 14} ${pos(GUESS.slice(0, 3)).y + 10}`} fill="none" stroke={AMBER} strokeWidth={5} strokeDasharray="10 8" />
        ) : null}
        {s.fix > 0 ? (
          <text x={fix.x} y={fix.y + 52} textAnchor="middle" fontSize={40} fontWeight={900} fill={GREEN} opacity={s.fix}>
            ✓
          </text>
        ) : null}
      </svg>
      {/* Who each level decides, and which way is yes. */}
      {FRIENDS.map((name, i) => (
        <div key={name} style={{ position: 'absolute', left: 30, top: Y0 + i * DY + DY / 2 - 38, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 72, height: 72, borderRadius: 36, overflow: 'hidden', border: `3px solid ${C.accentText}`, background: C.card }}>
            <Img src={staticFile(`friends/friend-${name.toLowerCase()}.png`)} style={{ width: '115%', height: '115%', objectFit: 'cover', objectPosition: 'center 20%' }} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: C.text }}>{name}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: (pos([]).x + pos([true]).x) / 2 - 90, top: Y0 + DY / 2 - 44, fontSize: 30, fontWeight: 700, color: GREEN }}>{es ? 'sí' : 'yes'}</div>
      <div style={{ position: 'absolute', left: (pos([]).x + pos([false]).x) / 2 + 40, top: Y0 + DY / 2 - 44, fontSize: 30, fontWeight: 700, color: RED }}>no</div>
    </LandStage>
  );
};
