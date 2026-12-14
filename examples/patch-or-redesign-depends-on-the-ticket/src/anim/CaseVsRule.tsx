// CaseVsRule: the complaint with its rule, Codex rebuilding at once, and the closing card.
// State in CaseVsRule.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type CaseVsRuleFrame, type CaseVsRuleProps } from './CaseVsRule.state.ts';
import { H, INK, ListSheet, Machine, Note, Robot, TEAL, Tape, TimeBox, W, YELLOW, lerp, type Row } from './napkin.tsx';
import { BASE_ROWS } from './ListGrows.tsx';

const RULE = ['any part', 'can be', 'a decimal'];

const Arrow: React.FC<{ d: string; p: number; color?: string }> = ({ d, p, color = C.accentText }) =>
  p <= 0.001 ? null : (
    <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} markerEnd={p > 0.95 ? 'url(#arrowhead)' : undefined} />
  );

const Defs: React.FC = () => (
  <defs>
    <marker id="arrowhead" viewBox="0 0 10 10" refX="5" refY="5" markerWidth={4} markerHeight={4} orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill={C.accentText} />
    </marker>
  </defs>
);

const RuleScene: React.FC<{ f: CaseVsRuleFrame }> = ({ f }) => {
  const rows: Row[] = BASE_ROWS.map((text) => ({ text, p: 1 }));
  return (
    <g>
      <Defs />
      <g opacity={f.fresh} transform={`translate(0 ${(1 - f.fresh) * 40})`}>
        <TimeBox x={20} y={30} w={640} value="2h 30m" ok={1} font={40} />
        <ListSheet x={30} y={200} w={400} rows={rows} font={44} rowH={72} crumple={f.crumple} opacity={1 - Math.min(1, f.crumple * 1.8)} />
        <Robot who="codex" cx={790} bottom={450} h={340} on={1} font={44} />
      </g>
      <Machine x={20} y={280} w={430} on={f.machine} spin={f.spin} steps={3} input="1 hour 30m" read={f.read} feed={f.read > 0 ? 1 : 0} ok={f.ok} font={28} />
      <Note x={490} y={700} size={232} color="yellow" lines={['1.5h', 'should work']} p={f.caseNote} rot={-6} from={{ dx: -200, dy: 400 }} />
      <Note x={726} y={705} size={232} color="teal" lines={RULE} p={f.ruleNote} rot={4} from={{ dx: 300, dy: 400 }} />
      <Tape cx={726} cy={718} w={120} rot={-40} p={f.pin} />
      <Arrow d="M 650 680 C 600 520, 630 390, 690 330" p={f.handOver} />
    </g>
  );
};

const Lane: React.FC<{ y: number; p: number; label: string; rule: boolean; tapes: number; machineX: number; spin: number }> = ({ y, p, label, rule, tapes, machineX, spin }) => {
  if (p <= 0.001) return null;
  const startX = rule ? 320 : 160;
  const arrowP = Math.min(1, p * 1.3);
  const endX = machineX - 20;
  const mOn = Math.max(0, Math.min(1, (p - 0.75) / 0.25));
  return (
    <g opacity={Math.min(1, p * 3)}>
      <text x={40} y={y - 92} fontSize={38} fontWeight={800} fill={C.muted}>
        {label}
      </text>
      <Note x={30} y={y - 65} size={130} color="yellow" lines={['1.5h']} p={1} rot={-5} font={34} />
      {rule && <Note x={175} y={y - 60} size={130} color="teal" lines={['rule']} p={1} rot={6} font={34} />}
      <path d={`M ${startX} ${y} L ${lerp(startX, endX, arrowP)} ${y}`} stroke={alpha(C.text, 0.7)} strokeWidth={7} strokeLinecap="round" strokeDasharray="2 16" />
      {Array.from({ length: tapes }, (_, i) => {
        const tx = lerp(startX, endX, (i + 1) / (tapes + 1));
        const on = arrowP > (i + 1) / (tapes + 1) ? 1 : 0;
        return on ? (
          <g key={i}>
            <rect x={tx - 70} y={y - 34} width={140} height={68} rx={10} fill="#eef2f8" stroke={INK} strokeWidth={4} />
            <Tape cx={tx} cy={y} w={150} rot={i % 2 ? 4 : -5} />
          </g>
        ) : null;
      })}
      <Machine x={machineX} y={y - 85} w={230} on={mOn} spin={spin} steps={3} labels={false} ok={mOn} />
    </g>
  );
};

const VerdictScene: React.FC<{ f: CaseVsRuleFrame }> = ({ f }) => {
  const up = f.agentsOut;
  const lanes = 1 - f.lanesOut;
  return (
    <g>
      <Defs />
      {f.agents > 0.001 && up < 0.999 && (
        <g opacity={f.agents * (1 - up)} transform={`translate(0 ${-140 * up})`}>
          <Robot who="claude" cx={245} bottom={370} h={320} on={1} font={44} />
          <Robot who="codex" cx={715} bottom={370} h={320} on={1} font={44} />
          <Machine x={45} y={480} w={400} on={1} spin={f.spin} steps={3} ok={1} font={26} />
          <Machine x={515} y={480} w={400} on={1} spin={f.spin} steps={3} ok={1} font={26} />
        </g>
      )}
      {lanes > 0.001 && (
        <g opacity={lanes}>
          <Lane y={360} p={f.lane1} label="the case" rule={false} tapes={2} machineX={690} spin={f.spin} />
          <Lane y={700} p={f.lane2} label="the case + the rule" rule tapes={0} machineX={560} spin={f.spin} />
        </g>
      )}
      {f.card > 0.001 && (
        <g opacity={Math.min(1, f.card * 1.5)} transform={`translate(480 560) scale(${0.85 + 0.15 * f.card}) translate(-480 -560)`}>
          <rect x={50} y={330} width={860} height={460} rx={36} fill={C.card} stroke={alpha(C.accentText, 0.8)} strokeWidth={6} />
          <text x={480} y={520} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.text}>
            Write the <tspan fill={TEAL}>rule</tspan>,
          </text>
          <text x={480} y={640} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.text}>
            not just the <tspan fill={YELLOW}>case</tspan>.
          </text>
          <Note x={700} y={180} size={230} color="teal" lines={RULE} p={f.cardNote} rot={9} from={{ dx: 90, dy: -200 }} />
        </g>
      )}
    </g>
  );
};

export const CaseVsRule: React.FC<AnimProps & CaseVsRuleProps> = ({ t, beats, dur, vertical, mode, marksAt }) => {
  const f = frameState({ mode, marksAt }, t, beats, dur);
  const st = stageOf(vertical);
  const scale = Math.min(st.w / W, st.h / H);
  return (
    <Stage vertical={vertical} fill>
      <svg
        width={W * scale}
        height={H * scale}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', left: (st.w - W * scale) / 2, top: (st.h - H * scale) / 2, overflow: 'visible', fontFamily }}
      >
        {mode === 'rule' ? <RuleScene f={f} /> : <VerdictScene f={f} />}
      </svg>
    </Stage>
  );
};
