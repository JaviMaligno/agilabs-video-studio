// What kind of evidence: the redrawn study table, then observing vs experiments, and "you".
// See EvidenceKinds.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Card, LFrame, Mark, Note, Pic, Stamp, cl } from './draw.tsx';
import { PERSON_AR } from './crowd.ts';
import { lerp } from './usual.ts';
import { HOT, ROWS, TABLE_NOTE, frameState, type EvidenceKindsProps } from './EvidenceKinds.state.ts';

export { frameState };
export type { EvidenceKindsProps };

const CW = 560;
const CH = 440;

/** A labelled card with a drawing inside, at (x, y) scaled by k. */
const KindCard: React.FC<{ x: number; y: number; k: number; title: string; color: string; opacity: number; children?: React.ReactNode }> = ({ x, y, k, title, color, opacity, children }) =>
  opacity <= 0.001 ? null : (
    <g opacity={cl(opacity)} transform={`translate(${x} ${y}) scale(${k})`}>
      <Card x={0} y={0} w={CW} h={CH} color={color} lit={0.3} />
      <text x={CW / 2} y={66} textAnchor="middle" fontSize={44} fontWeight={900} fill={color}>
        {title}
      </text>
      {children}
    </g>
  );

export const EvidenceKinds: React.FC<AnimProps & EvidenceKindsProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const mode = p.mode ?? 'table';

  if (mode === 'table') {
    const tb = s.table;
    const X = 200;
    const Y = 190;
    const W = 1520;
    return (
      <LFrame vertical={p.vertical}>
        <g opacity={tb.opacity}>
          <rect x={X} y={Y} width={W} height={530} rx={20} fill={C.bg1} stroke={alpha(C.muted, 0.5)} strokeWidth={3} />
          <text x={X + 36} y={Y + 62} fontSize={34} fontWeight={800} fill={C.muted}>
            Evidence type
          </text>
          <line x1={X + 20} x2={X + W - 20} y1={Y + 92} y2={Y + 92} stroke={alpha(C.muted, 0.5)} strokeWidth={2} />
          {ROWS.map((r, i) => {
            const y = Y + 160 + i * 100;
            const a = r.indexOf(HOT);
            return (
              <g key={i} opacity={tb.rows[i]}>
                {i > 0 && <line x1={X + 20} x2={X + W - 20} y1={y - 58} y2={y - 58} stroke={alpha(C.muted, 0.2)} strokeWidth={2} />}
                <text x={X + 36} y={y} fontSize={35} fontWeight={600} fill={C.text}>
                  {a < 0 ? (
                    r
                  ) : (
                    <>
                      {r.slice(0, a)}
                      <tspan fill={tb.hot > 0.5 ? C.warm : C.text} fontWeight={tb.hot > 0.5 ? 800 : 600} textDecoration={tb.hot > 0.5 ? 'underline' : undefined}>
                        {HOT}
                      </tspan>
                      {r.slice(a + HOT.length)}
                    </>
                  )}
                </text>
              </g>
            );
          })}
          <Note x={X + W} y={Y + 570} text={TABLE_NOTE} size={24} anchor="end" />
        </g>
        <Mark x={1660} y={232} r={46} kind="q" pop={tb.q} />
      </LFrame>
    );
  }

  const c = s.cards;
  const sh = c.shrink;
  // observing: left → onto the experiments slot (mix) → small top-left (shrink)
  const ox = lerp(lerp(200, 1120, c.mix), 190, sh);
  const oy = lerp(lerp(200, 240, c.mix), 190, sh);
  const ok = lerp(1, 0.5, sh);
  const ex = lerp(1160, 1450, sh);
  const ey = lerp(200, 190, sh);
  const ek = lerp(1, 0.5, sh);
  const walkers = [0, 2, 3];
  return (
    <LFrame vertical={p.vertical}>
      <KindCard x={ex} y={ey} k={ek} title="experiments" color={C.ok} opacity={c.exp * (1 - 0.55 * c.mix)}>
        <Pic src="draw/lab-bench.png" x={CW / 2} y={260} w={360} opacity={c.lab} />
      </KindCard>
      <KindCard x={ox} y={oy} k={ok} title="observing people" color={C.warm} opacity={c.obs}>
        <line x1={50} x2={CW - 40} y1={370} y2={370} stroke={C.text} strokeWidth={4} />
        <path d={`M ${CW - 56} 356 l 18 14 l -18 14`} fill="none" stroke={C.text} strokeWidth={4} />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={70 + i * 85} x2={70 + i * 85} y1={360} y2={380} stroke={C.text} strokeWidth={3} />
        ))}
        <text x={CW - 40} y={412} textAnchor="end" fontSize={28} fontWeight={700} fill={C.muted}>
          years
        </text>
        {walkers.map((pi, i) => (
          <Pic key={i} src={`draw/person-${pi + 1}.png`} x={110 + i * 110 + 230 * c.walk} y={262} w={88} ar={PERSON_AR} />
        ))}
      </KindCard>
      <Stamp x={1400} y={470} text="mixed up" pop={c.stamp} size={46} />
      {c.you > 0.001 && (
        <g opacity={c.you}>
          <Card x={680} y={250} w={560} h={500} color={C.accentText} lit={0.5} />
          <text x={960} y={318} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.accentText}>
            you
          </text>
          {/* goals: a target */}
          {[90, 62, 34].map((r, i) => (
            <circle key={r} cx={830} cy={500} r={r} fill={i % 2 ? C.bg1 : alpha(C.marker, 0.8)} stroke={C.bg0} strokeWidth={2} />
          ))}
          <circle cx={830} cy={500} r={12} fill={C.text} />
          <text x={830} y={640} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.text}>
            goals
          </text>
          {/* a calendar ticking weeks */}
          <rect x={1010} y={410} width={170} height={180} rx={14} fill={C.text} />
          <rect x={1010} y={410} width={170} height={48} rx={14} fill={C.marker} />
          <text x={1095} y={520} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.bg0}>
            week
          </text>
          <text x={1095} y={572} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.bg0}>
            {1 + Math.floor(c.weeks * 11.99)}
          </text>
          <text x={1095} y={640} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.text}>
            keep it up?
          </text>
        </g>
      )}
    </LFrame>
  );
};
