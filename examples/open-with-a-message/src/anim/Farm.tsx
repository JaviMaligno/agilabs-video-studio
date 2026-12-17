// The farm picture (lines 1-5). See Farm.state.ts.
import React from 'react';
import type { AnimProps } from './types.ts';
import { Bubble, Chip, Cross, K, Phone, Pic, Reveal, Sketch, VFrame, Wire, cl } from './kit.tsx';
import { mix } from './kit.ts';
import { frameState, type FarmProps } from './Farm.state.ts';

export { frameState };
export type { FarmProps };

// Greenhouse image (1536x768): the open side band and the top pipe, as fractions of the image.
const GH = { cx: 540, cy: 1110, w: 930, ar: 0.5 };
const GH_L = GH.cx - GH.w / 2;
const GH_T = GH.cy - (GH.w * GH.ar) / 2;
const GH_H = GH.w * GH.ar;
export const BAND = { x0: GH_L + 0.06 * GH.w, x1: GH_L + 0.94 * GH.w, top: GH_T + 0.593 * GH_H, bottom: GH_T + 0.9 * GH_H };

export const PHONE = { x: 90, y: 296, w: 340, h: 560 };
/** Shift that centres the phone over the greenhouse on frame 0. */
const PHONE_CENTRED_DX = 540 - (PHONE.x + PHONE.w / 2);
const INSET = Math.max(10, PHONE.w * 0.035);
const SX = PHONE.x + INSET;
const SY = PHONE.y + INSET;
const SW = PHONE.w - 2 * INSET;
const SH = PHONE.h - 2 * INSET;

const FARMER_TOP = { x: 650, y: 515, w: 250 };
const FARMER_GH = { x: 905, y: 1140, w: 190 };
const ICON_X = 890;
const BOARD = { x: 640, y: 470, w: 220 };
const MOTOR = { x: 880, y: 470, w: 200 };
const THERMO = { x: 720, y: 1050, w: 120 };

/** The plastic side wall: film from the top pipe down to the roller, `wall` 1 = fully rolled up. */
const SideWall: React.FC<{ wall: number }> = ({ wall }) => {
  const h = (BAND.bottom - BAND.top) * (1 - cl(wall));
  const rollerY = BAND.top + h;
  const r = 11 + 5 * cl(wall);
  return (
    <g>
      {h > 1 && (
        <g>
          <rect x={BAND.x0} y={BAND.top} width={BAND.x1 - BAND.x0} height={h} fill="#dbe7f8" opacity={0.9} />
          {Array.from({ length: Math.floor(h / 28) }, (_, i) => (
            <line key={i} x1={BAND.x0 + 6} x2={BAND.x1 - 6} y1={BAND.top + 20 + i * 28} y2={BAND.top + 22 + i * 28} stroke="#ffffff" strokeWidth={3} opacity={0.7} />
          ))}
          <rect x={BAND.x0} y={BAND.top} width={BAND.x1 - BAND.x0} height={h} fill="none" stroke={K.ink} strokeWidth={3} />
        </g>
      )}
      <rect x={BAND.x0 - 6} y={rollerY - r} width={BAND.x1 - BAND.x0 + 12} height={2 * r} rx={r} fill="#cfd5dd" stroke={K.ink} strokeWidth={3} />
      <rect x={BAND.x0} y={rollerY - r * 0.45} width={BAND.x1 - BAND.x0} height={r * 0.35} rx={3} fill="#ffffff" opacity={0.6} />
    </g>
  );
};

/** A hand crank at the roller's left end, turned `turn` (0..1 = two turns). */
const Crank: React.FC<{ x: number; y: number; turn: number; opacity: number }> = ({ x, y, turn, opacity }) => {
  if (opacity <= 0.001) return null;
  const a = turn * 720;
  return (
    <g opacity={cl(opacity)} transform={`translate(${x} ${y})`}>
      <circle r={20} fill="#9ca3af" stroke={K.ink} strokeWidth={3} />
      <g transform={`rotate(${a})`}>
        <rect x={-6} y={-62} width={12} height={62} rx={6} fill="#6b7280" stroke={K.ink} strokeWidth={3} />
        <circle cy={-62} r={13} fill={K.warm} stroke={K.ink} strokeWidth={3} />
      </g>
    </g>
  );
};

/** The phone's two chats: the team chat (slides out) and the ChatGPT chat (slides in). */
const Screen: React.FC<{ s: ReturnType<typeof frameState>; t: number }> = ({ s, t }) => {
  const caret = Math.floor(t * 2.2) % 2 === 0;
  const word = 'open';
  const typed = s.sent > 0.001 ? '' : word.slice(0, Math.ceil(word.length * cl(s.typed)));
  const q = 'What parts do I need?';
  const qTyped = s.askSent > 0.001 ? '' : q.slice(0, Math.ceil(q.length * cl(s.askTyped)));
  const team = -s.ai * SW;
  const ai = (1 - s.ai) * SW;
  const composer = (text: string, active: boolean) => (
    <g>
      <rect x={SX} y={SY + SH - 70} width={SW} height={70} fill="#ffffff" />
      <rect x={SX + 12} y={SY + SH - 58} width={SW - 80} height={46} rx={23} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={2} />
      <text x={SX + 30} y={SY + SH - 26} fontSize={text.length > 14 ? 19 : 28} fontWeight={600} fill={K.ink}>
        {text}
        {active && caret ? '|' : ''}
      </text>
      <circle cx={SX + SW - 36} cy={SY + SH - 35} r={22} fill={K.chatGreen} />
      <path d={`M ${SX + SW - 45} ${SY + SH - 44} L ${SX + SW - 25} ${SY + SH - 35} L ${SX + SW - 45} ${SY + SH - 26} Z`} fill="#ffffff" />
    </g>
  );
  return (
    <g>
      <g transform={`translate(${team} 0)`}>
        <rect x={SX} y={SY} width={SW} height={SH} fill={K.paper} />
        <rect x={SX} y={SY} width={SW} height={78} fill={K.chatGreen} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={SX + 34 + i * 16} cy={SY + 46} r={12} fill={i === 1 ? '#bbf7d0' : '#ffffff'} stroke={K.chatGreen} strokeWidth={3} />
        ))}
        <text x={SX + 90} y={SY + 55} fontSize={27} fontWeight={800} fill="#ffffff">
          Farm team
        </text>
        <Bubble x={SX + SW - 16} y={SY + 104} side="user" text="open" size={34} maxW={220} fill={K.bubbleGreen} pop={s.sent} />
        {composer(typed, s.sent < 0.001)}
      </g>
      {s.ai > 0.001 && (
        <g transform={`translate(${ai} 0)`}>
          <rect x={SX} y={SY} width={SW} height={SH} fill="#ffffff" />
          <rect x={SX} y={SY} width={SW} height={78} fill="#202123" />
          <text x={SX + SW / 2} y={SY + 55} textAnchor="middle" fontSize={27} fontWeight={800} fill="#ffffff">
            ChatGPT
          </text>
          <Bubble x={SX + SW - 16} y={SY + 100} side="user" text={q} size={24} maxW={230} fill="#e5e7eb" pop={s.askSent} />
          {s.photo > 0.001 && (
            <g opacity={cl(s.photo)}>
              <rect x={SX + SW - 16 - 210} y={SY + 196} width={210} height={124} rx={16} fill="#e5e7eb" />
              <rect x={SX + SW - 16 - 202} y={SY + 204} width={194} height={108} rx={10} fill="#f8fafc" />
              <Pic src="draw/board.png" x={SX + SW - 16 - 150} y={SY + 258} w={100} ar={1} />
              <Pic src="draw/motor.png" x={SX + SW - 16 - 60} y={SY + 258} w={90} ar={1} />
            </g>
          )}
          {s.steps.map((p, i) => (
            <Bubble key={i} x={SX + 16} y={SY + 326 + i * 44} side="other" text={`Step ${i + 1}`} size={22} maxW={200} fill="#eef2ff" pop={p} />
          ))}
          {composer(qTyped, s.askSent < 0.001 && s.ai > 0.5)}
        </g>
      )}
    </g>
  );
};

export const Farm: React.FC<AnimProps & FarmProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const w = s.walk;
  const bob = w > 0.001 && w < 0.999 ? -Math.abs(Math.sin(w * Math.PI * 6)) * 14 : 0;
  // He walks out of the frame on the right at the top and comes back in at the greenhouse's level,
  // so he never crosses the roof.
  const OFF = 1200;
  const fx = w < 0.5 ? mix(FARMER_TOP.x, OFF, w * 2) : mix(OFF, FARMER_GH.x, (w - 0.5) * 2);
  const fy = (w < 0.5 ? FARMER_TOP.y : FARMER_GH.y) + bob;
  const fw = w < 0.5 ? FARMER_TOP.w : FARMER_GH.w;
  const rollerY = BAND.top + (BAND.bottom - BAND.top) * (1 - cl(s.wall));
  const wireEnd = { x: BAND.x1 + 2, y: BAND.top };
  return (
    <VFrame vertical={p.vertical}>
      {/* the greenhouse, its side wall and the wires */}
      {/* the closed plastic side is part of the sketch; it only changes when it rolls up */}
      <Reveal id="gh" x={GH_L} y={GH_T} w={GH.w} h={GH_H} draw={s.house}>
        <Pic src="draw/greenhouse.png" x={GH.cx} y={GH.cy} w={GH.w} ar={GH.ar} />
        <SideWall wall={s.wall} />
      </Reveal>
      <Sketch id="thermo" src="draw/thermometer.png" x={THERMO.x} y={THERMO.y} w={THERMO.w} ar={1} draw={s.thermo} />
      <Wire d={`M ${BOARD.x + 95} ${BOARD.y + 10} C ${BOARD.x + 125} ${BOARD.y + 40}, ${MOTOR.x - 120} ${MOTOR.y + 40}, ${MOTOR.x - 85} ${MOTOR.y + 15}`} draw={cl(s.wire * 3)} />
      {/* motor -> roller, run down the right of the "motor" label */}
      <Wire
        d={`M ${MOTOR.x + 80} ${MOTOR.y + 40} C ${MOTOR.x + 125} ${MOTOR.y + 170}, ${wireEnd.x + 50} ${wireEnd.y - 380}, ${wireEnd.x} ${wireEnd.y}`}
        draw={cl(s.wire * 1.5 - 0.5)}
      />
      {/* the farmer and who he is */}
      <Sketch id="farmer" src="draw/farmer.png" x={fx} y={fy} w={fw} ar={1.6} draw={s.farmer} />
      <g opacity={cl(s.icons)}>
        <Sketch id="books" src="draw/books.png" x={ICON_X} y={385} w={150} ar={1} draw={s.books} />
        <Sketch id="hat" src="draw/hardhat.png" x={ICON_X} y={550} w={150} ar={1} draw={s.hat} />
        <Cross x={ICON_X} y={550} r={52} draw={s.hatX} />
        <Sketch id="laptop" src="draw/laptop.png" x={ICON_X} y={715} w={150} ar={1} draw={s.laptop} />
        <Cross x={ICON_X} y={715} r={52} draw={s.laptopX} />
      </g>
      <Crank x={BAND.x1 + 2} y={rollerY} turn={s.turn} opacity={s.crank} />
      {/* parts */}
      <Sketch id="board" src="draw/board.png" x={BOARD.x} y={BOARD.y} w={BOARD.w} ar={1} draw={s.board} />
      <Sketch id="motor" src="draw/motor.png" x={MOTOR.x} y={MOTOR.y} w={MOTOR.w} ar={1} draw={s.motor} />
      <Chip x={BOARD.x} y={612} text="circuit board" size={26} opacity={s.labels} />
      <Chip x={MOTOR.x} y={612} text="motor" size={26} opacity={s.labels} />
      {/* the phone: centred on frame 0, then in its slot on the left */}
      <g transform={`translate(${mix(PHONE_CENTRED_DX, 0, s.slide)} 0)`}>
        <Phone id="farm" {...PHONE} on={1 - s.past}>
          <Screen s={s} t={p.t} />
        </Phone>
        <Chip x={PHONE.x + PHONE.w / 2} y={PHONE.y + PHONE.h / 2} text="Before" size={40} color={K.warm} opacity={s.past} />
      </g>
    </VFrame>
  );
};
