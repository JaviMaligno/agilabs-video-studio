// TapeVsRebuild: the list being taped (left) against the machine (right). State in TapeVsRebuild.state.ts.
// The patch scene opens on the story's last picture (same napkin coordinates, same camera, the big
// complaint where it landed), so the cross-fade from the story shows one picture carrying on.
import React from 'react';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type TapeVsRebuildFrame, type TapeVsRebuildProps } from './TapeVsRebuild.state.ts';
import { H, ListSheet, Machine, Note, TimeBox, Token, W, lerp, type Row } from './napkin.tsx';
import { BASE_ROWS, BIG_NOTE, BOX, LIST, STORY_ZOOM } from './ListGrows.tsx';

const HELD = 'an hour and 15 minutes';
/** Rebuild camera: scale 1, shifted left by SHIFT so the list starts at x = 20. */
const SHIFT = 90;
/** The machine, in screen space (right half once the camera has pulled back). */
const MACH = { x: 450, y: 420, w: 480 };

/** Screen position of a napkin point under the camera. */
const toScreen = (cam: number, x: number, y: number) => {
  const s = 1 + STORY_ZOOM * (1 - cam);
  return { x: W / 2 - SHIFT * cam + (x - W / 2) * s, y: BOX.y + (y - BOX.y) * s, s };
};

const Scene: React.FC<{ f: TapeVsRebuildFrame }> = ({ f }) => {
  const rows: Row[] = [
    ...BASE_ROWS.map((text) => ({ text, p: 1 })),
    { text: '1.5h', p: f.rowA, tape: true },
    { text: '2 hrs 30 mins', p: f.rowB, tape: true },
  ];
  const value = f.boxInput === 0 ? '1.5h' : f.boxInput === 1 ? '2 hrs 30 mins' : HELD.slice(0, Math.ceil(HELD.length * f.typed));
  const out = f.notesOut;
  const o = toScreen(f.cam, 0, 0);
  const cam = `translate(${o.x} ${o.y}) scale(${o.s})`;
  // the held-out input: copy A falls on the list and bounces with a ✗, copy B flies to the machine
  const fieldC = toScreen(f.cam, BOX.x + BOX.w * 0.6, BOX.y + 66);
  const listC = toScreen(f.cam, LIST.x + LIST.w / 2, LIST.y + 640);
  const bTo = { x: MACH.x + MACH.w / 2, y: MACH.y - 40 };
  const ax = lerp(fieldC.x, listC.x, f.dropA) - 30 * f.badA;
  const ay = lerp(fieldC.y, listC.y, f.dropA * f.dropA) - 40 * Math.sin(Math.PI * f.badA);
  const bx = lerp(fieldC.x, bTo.x, f.dropB);
  const by = lerp(fieldC.y, bTo.y, f.dropB) + Math.sin(Math.PI * f.dropB) * -80;
  return (
    <g>
      <g transform={cam}>
        <ListSheet x={LIST.x} y={LIST.y} w={LIST.w} rows={rows} font={44} rowH={72} />
        <TimeBox x={BOX.x} y={BOX.y} w={BOX.w} value={value} ok={f.boxOk} bad={f.boxBad} caret={f.boxInput === 2 && f.typed < 1} />
      </g>
      <Note x={BIG_NOTE.x + 160 * out} y={BIG_NOTE.y} size={BIG_NOTE.size} color="yellow" lines={['1.5h', "doesn't work"]} p={f.note1} rot={BIG_NOTE.rot} opacity={1 - out} />
      <Note x={600 + 160 * out} y={600} size={330} color="yellow" lines={['2 hrs 30 mins', "doesn't work"]} p={f.note2} rot={-6} from={{ dx: 240, dy: 200 }} opacity={1 - out} />
      <Machine x={MACH.x} y={MACH.y} w={MACH.w} on={f.machine} spin={f.spin} steps={f.steps} loop={f.loop} input={HELD} read={f.read} feed={f.read > 0 ? 1 : 0} ok={f.okB} font={30} inputFont={31} inputDx={9} />
      {f.dropA > 0.001 && f.outA < 0.999 && <Token x={ax} y={ay} text={HELD} p={1 - f.outA} font={30} bad={f.badA} rot={-8 * f.badA} />}
      {f.dropB > 0.001 && f.read <= 0 && <Token x={bx} y={by} text={HELD} p={1} font={30} />}
    </g>
  );
};

export const TapeVsRebuild: React.FC<AnimProps & TapeVsRebuildProps> = ({ t, beats, dur, vertical, mode, marksAt }) => {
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
