// TestBars: the test of the obvious fix and the few-shot collapse, drawn as situations and
// consequences. State in TestBars.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import {
  ANSWERS,
  ARTICLES,
  EXAMPLES,
  FEWSHOT_LABEL,
  FLIPS,
  HOTPOT_LABEL,
  NEEDED,
  OUTPUTS,
  RIGHT_BEFORE,
  frameState,
  type TestBarsProps,
  type TestFrame,
} from './TestBars.state.ts';
import { AMBER, Chip, Cross, GREEN, H, INK, Ink, PAPER, RED, RubberStamp, W } from './draw.tsx';

// deterministic offsets for the drift / scatter
const jitter = (i: number) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.678;
  return { dx: (a - Math.floor(a) - 0.5) * 2, dy: (b - Math.floor(b) - 0.5) * 2 };
};

/** A small ✓ / ✗ tile. */
const Mark: React.FC<{ x: number; y: number; w: number; h: number; ok: boolean; flash?: number }> = ({ x, y, w, h, ok, flash = 0 }) => (
  <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${1 + 0.25 * flash}) translate(${-w / 2} ${-h / 2})`}>
    <rect x={0} y={0} width={w} height={h} rx={14} fill={ok ? alpha('#14532d', 0.9) : alpha('#7f1d1d', 0.9)} stroke={ok ? GREEN : RED} strokeWidth={4} />
    <text x={w / 2} y={h / 2 + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={ok ? GREEN : RED}>
      {ok ? '✓' : '✗'}
    </text>
  </g>
);

const CARD_W = 150;
const CARD_H = 150;
/** Row 2 sits 300 below row 1, so the broken join and the page-number stamp have a gap of their own
 * between the rows (≈ 150), clear of every card. */
const cardPos = (i: number) => ({ c: i % 5, r: Math.floor(i / 5), x: 45 + (i % 5) * 180, y: i < 5 ? 290 : 590 });
/** Answers, figure and pill, below row 2. */
const ANS_Y = 822;

const Test: React.FC<{ f: TestFrame }> = ({ f }) => {
  const at = (i: number) => {
    const p = cardPos(i);
    const j = jitter(i + 3);
    return {
      x: p.x + ((p.c - 2) * 22 + j.dx * 14) * f.apart,
      y: p.y + (p.r === 0 ? -10 : 18) * f.apart + j.dy * 10 * f.apart,
      rot: j.dx * 7 * f.apart,
    };
  };
  const A = at(NEEDED[0]);
  const B = at(NEEDED[1]);
  const aBot = { x: A.x + CARD_W / 2, y: A.y + CARD_H };
  const bBot = { x: B.x + CARD_W / 2, y: B.y + CARD_H };
  const mid = { x: (aBot.x + bBot.x) / 2, y: (aBot.y + bBot.y) / 2 + 40 };
  const gap = 46 * f.broken;
  const joinColor = f.broken > 0.5 ? RED : C.accentText;
  return (
    <g>
      <Chip x={480} y={40} text="a small open model" color={C.accentText} p={f.title} font={38} />

      {/* the question, linked to the two articles it needs */}
      {f.links > 0.01 && (
        <g opacity={f.links}>
          {[A, B].map((p, k) => (
            <line key={k} x1={480} y1={195} x2={p.x + CARD_W / 2} y2={p.y} stroke={C.accentText} strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
      )}
      {f.question > 0.01 && (
        <g opacity={f.question} transform={`translate(480 145) scale(${1 + 0.08 * f.qHi}) translate(-480 -145)`}>
          <rect x={290} y={95} width={380} height={100} rx={22} fill={C.card} stroke={C.accentText} strokeWidth={5 + 3 * f.qHi} />
          <text x={320} y={160} fontSize={40} fontWeight={900} fill={C.text}>
            question
          </text>
          <circle cx={620} cy={145} r={30} fill={C.accent} />
          <text x={620} y={160} textAnchor="middle" fontSize={42} fontWeight={900} fill={C.text}>
            ?
          </text>
        </g>
      )}

      {/* ten article cards */}
      {Array.from({ length: ARTICLES }, (_, i) => {
        const p = at(i);
        const needed = (NEEDED as readonly number[]).includes(i);
        const hi = needed ? f.links : 0;
        return (
          <g key={i} opacity={f.articles * (needed || f.links < 0.01 ? 1 : 1 - 0.35 * f.links)} transform={`rotate(${p.rot} ${p.x + CARD_W / 2} ${p.y + CARD_H / 2})`}>
            {hi > 0.01 && <rect x={p.x - 9} y={p.y - 9} width={CARD_W + 18} height={CARD_H + 18} rx={20} fill="none" stroke={C.accentText} strokeWidth={7} opacity={hi} />}
            <rect x={p.x} y={p.y} width={CARD_W} height={CARD_H} rx={14} fill={PAPER} stroke={INK} strokeWidth={4} />
            {/* cached on its own: every card gets a green border (no label); only the two linked
                cards say "cached", inside the card, so nothing hangs over its edge */}
            {f.cached[i] > 0.01 && <rect x={p.x + 2} y={p.y + 2} width={CARD_W - 4} height={CARD_H - 4} rx={12} fill="none" stroke={GREEN} strokeWidth={6} opacity={f.cached[i]} />}
            <text x={p.x + 16} y={p.y + 44} fontSize={34} fontWeight={900} fill="#475569" fontFamily="Georgia, serif">
              W
            </text>
            {/* the two linked cards keep two lines: the third line's place holds their "cached" label */}
            {(needed && f.cached[i] > 0.01 ? [0, 1] : [0, 1, 2]).map((k) => (
              <rect key={k} x={p.x + 16} y={p.y + 66 + k * 22} width={k === 2 ? 70 : 115} height={11} rx={5} fill={alpha('#64748b', 0.55)} />
            ))}
            {needed && <Ink x={p.x + CARD_W / 2} y={p.y + CARD_H - 28} text="cached" p={f.cached[i]} color={GREEN} font={24} rot={0} />}
            {needed && <Ink x={p.x + CARD_W - 38} y={p.y + 30} text={`p.${i + 1}`} p={f.fixInk} color={RED} font={22} rot={6} />}
          </g>
        );
      })}

      {/* the join between the two needed articles: both facts together; it breaks when cached apart */}
      {f.links > 0.01 && (
        <g opacity={f.links}>
          <path
            d={`M ${aBot.x} ${aBot.y + 6} Q ${aBot.x + (mid.x - aBot.x) * 0.5} ${mid.y} ${mid.x - gap} ${mid.y - 6}`}
            fill="none"
            stroke={joinColor}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={f.broken > 0.5 ? '14 10' : undefined}
          />
          <path
            d={`M ${bBot.x} ${bBot.y + 6} Q ${bBot.x + (mid.x - bBot.x) * 0.5} ${mid.y} ${mid.x + gap} ${mid.y - 6}`}
            fill="none"
            stroke={joinColor}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={f.broken > 0.5 ? '14 10' : undefined}
          />
          {f.broken < 0.5 && <circle cx={mid.x} cy={mid.y - 6} r={20} fill={C.accent} stroke={C.accentText} strokeWidth={4} />}
          {f.broken < 0.5 && (
            <text x={mid.x} y={mid.y + 6} textAnchor="middle" fontSize={34} fontWeight={900} fill={C.text}>
              +
            </text>
          )}
          <Cross x={mid.x} y={mid.y + 20} p={f.broken} size={64} />
        </g>
      )}

      {/* the answers: half right with the full prompt; once pasted, more of them wrong */}
      {f.answers > 0.01 && (
        <g opacity={f.answers}>
          <text x={45} y={ANS_Y - 18} fontSize={30} fontWeight={800} fill={C.muted}>
            answers
          </text>
          {Array.from({ length: ANSWERS }, (_, i) => {
            const k = (FLIPS as readonly number[]).indexOf(i);
            const flipped = k >= 0 && f.flips[k] > 0.5;
            const ok = (RIGHT_BEFORE as readonly number[]).includes(i) && !flipped;
            const flash = k >= 0 ? f.flips[k] * (1 - f.flips[k]) * 4 : 0;
            return <Mark key={i} x={45 + i * 88} y={ANS_Y} w={78} h={78} ok={ok} flash={flash + (f.still > 0.01 && !ok ? 0.12 * f.still * (1 - f.still) * 4 : 0)} />;
          })}
        </g>
      )}
      {f.figure > 0.01 && (
        <text x={480} y={ANS_Y + 125} textAnchor="middle" fontSize={32} fontWeight={800} fill={C.muted} opacity={f.figure}>
          {HOTPOT_LABEL.split('→')[0]}
          <tspan fill={RED}>→{HOTPOT_LABEL.split('→')[1]}</tspan>
        </text>
      )}
      <Chip x={480} y={ANS_Y + 182} text="positions fixed · still ✗" color={AMBER} p={f.still} font={34} rot={-2} />

      {/* the page-number stamp tries: it comes down onto the article cards, never over the header */}
      {/* it comes down onto the broken join between the rows (never over a card) and lifts: the ✗ stays */}
      {f.stampLift < 0.999 && <RubberStamp cx={480} bottom={590 - 40 * f.stampLift} h={130} opacity={Math.min(1, (1 - f.stampLift) * 3)} />}
    </g>
  );
};

const EX: [string, string][] = [
  ['Where is Rome?', 'place'],
  ['Who wrote Emma?', 'person'],
  ['How tall is K2?', 'number'],
  ['Where is Lima?', 'place'],
  ['Who sang Hello?', 'person'],
  ['How old is Rome?', 'number'],
];
const OUT: { text: string; ok: boolean }[] = [
  { text: 'Type: person', ok: true },
  { text: "I think it's a painter", ok: false },
  { text: 'PERSON!!', ok: false },
  { text: 'Leonardo, I guess', ok: false },
];

const FewShot: React.FC<{ f: TestFrame }> = ({ f }) => {
  const cw = 290;
  const ch = 140;
  return (
    <g>
      <Chip x={480} y={40} text="few-shot: worked examples" color={C.accentText} p={f.title} font={36} />
      {Array.from({ length: EXAMPLES }, (_, i) => {
        const p = f.cards[i];
        if (p <= 0.01) return null;
        const j = jitter(i);
        // scattered, each card shrinks a little and drifts within its own cell, so none overlaps
        // another card or the title above
        const x = 20 + (i % 3) * 315 + j.dx * 22 * f.scatter;
        const y = 130 + Math.floor(i / 3) * 165 + j.dy * 6 * f.scatter;
        const lit = f.format * (1 - f.forgot);
        return (
          <g key={i} opacity={p} transform={`translate(${x + cw / 2} ${y + ch / 2}) rotate(${j.dx * 6 * f.scatter}) scale(${(0.6 + 0.4 * p) * (1 - 0.18 * f.scatter)}) translate(${-cw / 2} ${-ch / 2})`}>
            <rect x={0} y={0} width={cw} height={ch} rx={14} fill={PAPER} stroke={INK} strokeWidth={4} />
            <text x={16} y={46} fontSize={27} fontWeight={800} fill={INK}>
              {EX[i][0]}
            </text>
            {/* fits its text: 12 px pad + ~0.6 em a character + 12 px pad, the same margin for every type */}
            <rect x={12} y={70} width={24 + `Type: ${EX[i][1]}`.length * 28 * 0.6} height={50} rx={10} fill={lit > 0.5 ? alpha(GREEN, 0.35) : alpha('#64748b', 0.18)} stroke={lit > 0.5 ? '#16a34a' : alpha('#64748b', 0.5)} strokeWidth={3} />
            <text x={24} y={105} fontSize={28} fontWeight={900} fill={INK} opacity={1 - 0.6 * f.forgot}>
              Type: {EX[i][1]}
            </text>
            {f.stamps[i] > 0.01 && <circle cx={cw - 24} cy={ch - 26} r={14 * f.stamps[i]} fill={GREEN} stroke={INK} strokeWidth={3} />}
          </g>
        );
      })}
      {f.format > 0.01 && (
        <text x={480} y={490} textAnchor="middle" fontSize={34} fontWeight={800} fill={GREEN} opacity={f.format * Math.max(0, 1 - 3 * f.scatter)}>
          same format every time
        </text>
      )}
      {f.scatter > 0.3 && (
        <text x={480} y={490} textAnchor="middle" fontSize={34} fontWeight={800} fill={AMBER} opacity={Math.min(1, (f.scatter - 0.3) * 2)}>
          each cached on its own
        </text>
      )}
      {f.newQ > 0.01 && (
        <g opacity={f.newQ} transform={`translate(0 ${(1 - f.newQ) * 30})`}>
          <rect x={110} y={514} width={660} height={86} rx={16} fill={C.card} stroke={C.accentText} strokeWidth={5} />
          <text x={140} y={569} fontSize={32} fontWeight={800} fill={C.text}>
            Who painted the Mona Lisa?
          </text>
        </g>
      )}
      {OUT.map((o, i) => {
        const p = f.outputs[i];
        if (p <= 0.01 || i >= OUTPUTS) return null;
        const y = 626 + i * 86;
        const wrong = !o.ok && f.bad > 0.5;
        return (
          <g key={i} opacity={p} transform={`translate(${(1 - p) * -30} 0)`}>
            <rect x={110} y={y} width={560} height={70} rx={14} fill={wrong ? alpha('#7f1d1d', 0.6) : alpha(C.card, 0.9)} stroke={wrong ? RED : o.ok && f.bad > 0.5 ? GREEN : alpha(C.muted, 0.7)} strokeWidth={4} />
            <text x={136} y={y + 47} fontSize={32} fontWeight={800} fill={C.text}>
              {o.text}
            </text>
            {o.ok ? (
              f.bad > 0.01 && (
                <text x={720} y={y + 54} textAnchor="middle" fontSize={60} fontWeight={900} fill={GREEN} opacity={Math.min(1, f.bad * 2)}>
                  ✓
                </text>
              )
            ) : (
              <Cross x={720} y={y + 58} p={f.bad} size={72} />
            )}
          </g>
        );
      })}
      {f.figure > 0.01 && (
        <text x={390} y={1010} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted} opacity={f.figure}>
          {FEWSHOT_LABEL}
        </text>
      )}
    </g>
  );
};

export const TestBars: React.FC<AnimProps & TestBarsProps> = ({ t, beats, dur, vertical, mode, marksAt }) => {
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
        {mode === 'test' ? <Test f={f} /> : <FewShot f={f} />}
      </svg>
    </Stage>
  );
};
