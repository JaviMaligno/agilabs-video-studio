// Lab: Claude and Codex side by side, each with its list or its machine; the camera can move onto
// Codex's list (focus) for the checks. State in Lab.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type LabFrame, type LabProps } from './Lab.state.ts';
import { GREEN, H, ListSheet, Machine, Note, Robot, TimeBox, Token, W, lerp, listH, type Row } from './napkin.tsx';

export const LAB_ROWS = ['2h 30m', '90 minutes', '1:30'];
export const SIDE = { claude: 245, codex: 715 } as const;
export const ROBOT = { bottom: 380, h: 350 };
const LIST_Y = 485;
const LIST_W = 420;
const FONT = 38;
const ROW_H = 60;
const MACH_Y = 560;
const MACH_W = 420;
/** Focus: Codex's list scaled by FOCUS_S, its anchor (SIDE.codex, LIST_Y) moved to FOCUS_AT. */
const FOCUS_S = 1.3;
const FOCUS_AT = { x: 330, y: 250 };
const CHECK_X = 960;
const INPUT = '1 hour 30m';

const Side: React.FC<{
  cx: number;
  rows: Row[];
  list: number;
  crumple: number;
  machine: number;
  spin: number;
  input: string;
  read: number;
  ok: number;
  checkX?: number;
}> = ({ cx, rows, list, crumple, machine, spin, input, read, ok, checkX }) => (
  <g>
    <ListSheet x={cx - LIST_W / 2} y={LIST_Y + (1 - list) * 60} w={LIST_W} rows={rows} font={FONT} rowH={ROW_H} opacity={list} crumple={crumple} checkX={checkX} />
    <Machine x={cx - MACH_W / 2} y={MACH_Y} w={MACH_W} on={machine} spin={spin} steps={3} input={input} read={read} feed={read > 0 ? 1 : 0} ok={ok} font={26} />
  </g>
);

const Scene: React.FC<{ f: LabFrame }> = ({ f }) => {
  const k = f.focus;
  // Claude's side and the box/✓ column never overlap: the box and ✓ show only in the Codex half
  // of the camera move, Claude's side only in the first third of the other half
  const claudeOn = Math.max(0, (0.3 - k) / 0.3);
  const boxOn = Math.max(0, (k - 0.5) / 0.5);
  const claudeRows: Row[] = LAB_ROWS.map((text) => ({ text, p: 1 }));
  const codexRows: Row[] = [
    ...LAB_ROWS.map((text, i) => ({ text, p: 1, check: f.checks[i] * boxOn })),
    { text: '1.5h', p: f.rowA, tape: true, check: (f.checks[3] ?? 0) * boxOn },
    { text: '2 hrs', p: f.rowB, tape: true },
    { text: '1h and 30m', p: f.rowC, tape: true },
  ];
  // Codex's side under the focus camera: the list anchor moves and grows
  const s = 1 + (FOCUS_S - 1) * k;
  const ax = lerp(SIDE.codex, FOCUS_AT.x, k);
  const ay = lerp(LIST_Y, FOCUS_AT.y, k);
  const codexCam = `translate(${ax} ${ay}) scale(${s}) translate(${-SIDE.codex} ${-LIST_Y})`;
  // Codex itself moves to the top right corner, smaller
  const robotCx = lerp(SIDE.codex, 840, k);
  const robotBottom = lerp(ROBOT.bottom, 215, k);
  const robotH = lerp(ROBOT.h, 190, k);
  // the refused input, in screen space
  const lh = listH(codexRows, ROW_H) * FOCUS_S;
  // the refused input drops from the box onto the list's top edge and bounces off with a ✗,
  // staying in the gap between the box and the list (it never crosses the rows)
  const tx = lerp(400, 440, f.drop);
  const ty = lerp(95, FOCUS_AT.y - 45, f.drop * f.drop) - 16 * Math.sin(Math.PI * f.bad);
  const chipY = FOCUS_AT.y + lh + 70;
  return (
    <g>
      {/* setup: dim, unnamed silhouettes hold the agents' places until each is named */}
      {(['claude', 'codex'] as const).map((who) => {
        const p = who === 'claude' ? f.claudeSpot : f.codexSpot;
        return p > 0.001 ? (
          <g key={who} opacity={0.3 * p} style={{ filter: 'grayscale(1) brightness(0.55)' }}>
            <Robot who={who} cx={SIDE[who]} bottom={ROBOT.bottom} h={ROBOT.h} on={1} name={false} />
          </g>
        ) : null;
      })}
      {claudeOn > 0.001 && (
        <g opacity={claudeOn * (1 - 0.5 * f.claudeDim)}>
          <Robot who="claude" cx={SIDE.claude} bottom={ROBOT.bottom} h={ROBOT.h} on={f.claude} font={44} />
          <Side
            cx={SIDE.claude}
            rows={claudeRows}
            list={f.claudeList}
            crumple={f.claudeCrumple}
            machine={f.claudeMachine}
            spin={f.claudeSpin}
            input="1.5h"
            read={f.claudeRead}
            ok={f.claudeOk}
          />
        </g>
      )}
      <Robot who="codex" cx={robotCx} bottom={robotBottom} h={robotH} on={f.codex} font={lerp(44, 36, k)} />
      <g transform={codexCam}>
        <Side
          cx={SIDE.codex}
          rows={codexRows}
          list={f.codexList}
          crumple={f.codexCrumple}
          machine={f.codexMachine}
          spin={f.codexSpin}
          input={INPUT}
          read={f.codexRead}
          ok={f.codexOk}
          checkX={boxOn > 0.01 ? CHECK_X : undefined}
        />
      </g>
      {boxOn > 0.001 && (
        <g opacity={boxOn}>
          <TimeBox x={20} y={30} w={680} value={INPUT.slice(0, Math.ceil(INPUT.length * f.typed))} bad={f.bad} font={38} caret={f.typed > 0 && f.typed < 1} />
          {f.allPass > 0.01 && (
            <g opacity={Math.min(1, f.allPass * 2)} transform={`translate(660 ${chipY}) scale(${0.8 + 0.2 * f.allPass})`}>
              <rect x={-200} y={-42} width={400} height={84} rx={40} fill={alpha(GREEN, 0.2)} stroke={GREEN} strokeWidth={5} />
              <text x={0} y={14} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.text}>
                tests: all pass
              </text>
            </g>
          )}
          {f.drop > 0.001 && f.out < 0.999 && <Token x={tx} y={ty} text={INPUT} p={1 - f.out} font={34} bad={f.bad} rot={-6 * f.bad} />}
        </g>
      )}
      <Note x={SIDE.claude - 100} y={860} size={200} color="yellow" lines={['1.5h', 'should work']} p={f.claudeNote} rot={5} from={{ dx: -320, dy: 0 }} />
      <Note x={SIDE.codex - 100} y={860} size={200} color="yellow" lines={['1.5h', 'should work']} p={f.codexNote} rot={-5} from={{ dx: 320, dy: 0 }} opacity={1 - f.rowA} />
      {/* each twist complaint lands on Codex's list and turns into its taped row */}
      <Note x={392} y={40} size={175} color="yellow" lines={['2 hrs', 'should work']} p={f.codexNote2} rot={-5} from={{ dx: 0, dy: -300 }} opacity={(1 - 0.6 * f.rowB) * (1 - f.codexNotesOut)} />
      <Note x={418} y={225} size={175} color="yellow" lines={['1h and 30m', 'should work']} p={f.codexNote3} rot={4} from={{ dx: 0, dy: -300 }} opacity={(1 - 0.6 * f.rowC) * (1 - f.codexNotesOut)} />
    </g>
  );
};

export const Lab: React.FC<AnimProps & LabProps> = ({ t, beats, dur, vertical, mode, marksAt }) => {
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
        <Scene f={f} />
      </svg>
    </Stage>
  );
};
