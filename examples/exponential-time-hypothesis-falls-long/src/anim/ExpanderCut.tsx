import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { CLUSTER, CLUSTER_EDGES, DINNER_EDGES, DINNER_NODES, RING, RING_EDGES, frameState, type ExpanderCutProps } from './ExpanderCut.state.ts';
import { LH, LW, LandStage, Pill } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { ExpanderCutProps };

const AMBER = '#f59e0b';

/** "The wall": conditions as dots, links where they share a friend, and cuts that always sever many. */
export const ExpanderCut: React.FC<AnimProps & ExpanderCutProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  // The ring moves left as it forms, to leave room for the wall's labels on the right.
  const cx = LW / 2 + (560 - LW / 2) * s.morph;
  const cy = 330;
  const R = 280;
  const pos = (i: number) => {
    const a = CLUSTER[i];
    const b = RING[i];
    const m = s.morph;
    return { x: cx + R * (a.x + (b.x - a.x) * m), y: cy + R * (a.y + (b.y - a.y) * m) };
  };
  if (s.mode === 'build') {
    const P = DINNER_NODES.map((n) => ({ x: LW / 2 + n.x * 560, y: cy + n.y * 330 }));
    return (
      <LandStage vertical={p.vertical}>
        <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
          {DINNER_EDGES.map((e, k) => (
            <line key={k} x1={P[e.a].x} y1={P[e.a].y} x2={P[e.b].x} y2={P[e.b].y} stroke={C.accentText} strokeWidth={8} opacity={s.dinner.links[k]} />
          ))}
          {P.map((q, i) => (
            <circle key={i} cx={q.x} cy={q.y} r={34 * s.dinner.dots[i]} fill={C.card} stroke={C.accentText} strokeWidth={8} />
          ))}
        </svg>
        {P.map((q, i) => (
          <div key={i} style={{ position: 'absolute', left: q.x - 300, width: 600, top: q.y + (i === 2 ? 50 : -110), textAlign: 'center', fontSize: 40, fontWeight: 700, color: C.text, opacity: s.dinner.dots[i] }}>
            “{es ? DINNER_NODES[i].label.es : DINNER_NODES[i].label.en}”
          </div>
        ))}
        {DINNER_EDGES.map((e, k) => {
          const mx = (P[e.a].x + P[e.b].x) / 2;
          const my = (P[e.a].y + P[e.b].y) / 2;
          return (
            <Pill key={k} style={{ left: mx + (k === 0 ? -260 : 40), top: my - 34, opacity: s.dinner.links[k], color: C.accentText }}>
              {e.label}
            </Pill>
          );
        })}
      </LandStage>
    );
  }
  const ringEdges = s.morph >= 0.5;
  const edges = ringEdges ? RING_EDGES : CLUSTER_EDGES;
  const edgeOpacity = ringEdges ? (s.morph - 0.5) * 2 : 1 - s.morph * 2;
  const L = s.mode === 'clustered' ? 250 : 420;
  const dx = Math.cos(s.cut.angle) * L;
  const dy = Math.sin(s.cut.angle) * L;
  const tokenCount = Math.round(s.tokens * 18);
  return (
    <LandStage vertical={p.vertical} opacity={s.appear}>
      <svg width={LW} height={LH} viewBox={`0 0 ${LW} ${LH}`} style={{ position: 'absolute', inset: 0 }}>
        {edges.map(([i, j], k) => {
          const a = pos(i);
          const b = pos(j);
          const on = s.crossing[k] === 1;
          return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={on ? AMBER : alpha(C.muted, 0.45)} strokeWidth={on ? 7 : 3.5} opacity={Math.max(0.15, edgeOpacity)} />;
        })}
        <line x1={cx - dx} y1={cy - dy} x2={cx + dx} y2={cy + dy} stroke={C.text} strokeWidth={5} strokeDasharray="22 16" opacity={s.cut.opacity} />
        {RING.map((_, i) => {
          const a = pos(i);
          return <circle key={i} cx={a.x} cy={a.y} r={22} fill={C.card} stroke={C.accentText} strokeWidth={6} />;
        })}
      </svg>
      {s.mode === 'clustered' ? (
        <Pill style={{ left: LW / 2 - 330, top: LH - 70, opacity: s.label, color: AMBER, width: 660, textAlign: 'center' }}>
          {es ? 'cruzan 2 enlaces: barato' : '2 links cross: cheap'}
        </Pill>
      ) : null}
      {s.mode === 'wall' ? (
        <div style={{ position: 'absolute', left: 980, top: 40, width: 620 }}>
          <div style={{ opacity: s.label, fontSize: 52, fontWeight: 700, color: C.text }}>
            <span style={{ color: AMBER, fontVariantNumeric: 'tabular-nums' }}>{s.crossCount}</span>
            {es ? ' enlaces cortados' : ' links cut'}
            <div style={{ fontSize: 38, fontWeight: 600, color: C.muted, marginTop: 8 }}>{es ? 'cortes por donde cortes' : 'wherever you cut'}</div>
          </div>
          <div style={{ marginTop: 40, fontSize: 120, fontWeight: 900, letterSpacing: '0.04em', opacity: s.wall, transform: `scale(${1.3 - 0.3 * s.wall})`, transformOrigin: 'left center', ...gradientText }}>
            {es ? 'EL MURO' : 'THE WALL'}
          </div>
          <div style={{ marginTop: 30, display: 'flex', flexWrap: 'wrap', gap: 12, width: 600 }}>
            {Array.from({ length: tokenCount }, (_, i) => (
              <div key={i} style={{ width: 56, height: 56, borderRadius: 28, border: `3px solid ${C.accentText}`, color: C.accentText, fontSize: 40, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                +
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, fontSize: 34, fontWeight: 600, color: C.muted, opacity: s.tokens > 0.3 ? 1 : 0 }}>{es ? 'una cuenta nunca es negativa' : 'a count is never negative'}</div>
        </div>
      ) : null}
    </LandStage>
  );
};
