// The desk picture. See Desk.state.ts.
import React from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import type { AnimProps } from './types.ts';
import { C, alpha } from '../brand.ts';
import { K, Chip, Cross, Pic, Stamp, Tick, VFrame, cl } from './kit.tsx';
import { mix } from './kit.ts';
import { SHEET, frameState, type DeskProps, type Rect } from './Desk.state.ts';

export { frameState };

type Row = { name: string; hours: string; pay: string };
const THIS: Row[] = [
  { name: 'Ana', hours: '19 h', pay: '$380' },
  { name: 'Ben', hours: '20 h', pay: '$421' },
  { name: 'Carla', hours: '14 h', pay: '$295' },
  { name: 'Dan', hours: '9 h', pay: '$180' },
];
const CRAZY = '$2,950';
const LAST: Row[] = [
  { name: 'Ana', hours: '12 h', pay: '$240' },
  { name: 'Ben', hours: '20 h', pay: '$412' },
  { name: 'Carla', hours: '16 h', pay: '$337' },
  { name: 'Dan', hours: '8 h', pay: '$160' },
];
const LAST_AI_WRONG = '$421';
const OLD = ['1,384', '97.2', '6,015', '248'];

// SVG images do not hold the render while they load: fetch and decode them all before the first frame.
if (typeof window !== 'undefined') {
  const hold = delayRender('desk images', { timeoutInMilliseconds: 60000 });
  const poses = ['thinking', 'pointing', 'neutral', 'amazed', 'sceptical', 'embarrassed', 'thumbs-sin-auriculares'];
  const files = ['draw/office.jpg', 'draw/robot-write.png', 'draw/robot-away.png', 'draw/hand-point.png', 'nadia/nadia-pencil.png', ...poses.map((n) => `avatar/avatar-${n}.png`)];
  const keep = files.map((f) => Object.assign(new Image(), { src: staticFile(f) }));
  (window as unknown as { deskImages: HTMLImageElement[] }).deskImages = keep;
  Promise.all(keep.map((i) => i.decode())).then(() => continueRender(hold));
}

const rowY = (i: number) => SHEET.head + SHEET.row * (i + 0.5);
const PAD = 34;
const FLOOR = 1332;

const Paper: React.FC<{ r: Rect; flip?: number; title: string; tone?: string; children?: React.ReactNode }> = ({ r, flip = 0, title, tone = C.accent, children }) => {
  const f = cl(flip);
  const sx = Math.max(0.02, Math.abs(Math.cos(f * Math.PI)));
  const back = f > 0.5;
  return (
    <g transform={`translate(${r.x} ${r.y}) scale(${r.s})`}>
      <g transform={`translate(${SHEET.w / 2} 0) scale(${sx} 1) translate(${-SHEET.w / 2} 0)`}>
        <rect x={8} y={12} width={SHEET.w} height={SHEET.h} rx={20} fill="#000" opacity={0.35} />
        <rect width={SHEET.w} height={SHEET.h} rx={20} fill={back ? '#cbd2dd' : '#fbfaf5'} stroke={K.ink} strokeWidth={6} />
        {back ? (
          <>
            <rect x={26} y={26} width={SHEET.w - 52} height={SHEET.h - 52} rx={14} fill="none" stroke="#94a0b3" strokeWidth={5} strokeDasharray="18 14" />
            <text x={SHEET.w / 2} y={SHEET.h / 2 - 16} textAnchor="middle" fontSize={72} fontWeight={900} fill="#475569">The right</text>
            <text x={SHEET.w / 2} y={SHEET.h / 2 + 64} textAnchor="middle" fontSize={72} fontWeight={900} fill="#475569">answers</text>
          </>
        ) : (
          <>
            <path d={`M 3 ${SHEET.head - 8} V 20 A 17 17 0 0 1 20 3 H ${SHEET.w - 20} A 17 17 0 0 1 ${SHEET.w - 3} 20 V ${SHEET.head - 8} Z`} fill={tone} />
            <text x={SHEET.w / 2} y={62} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff">{title}</text>
            {[1, 2, 3].map((i) => (
              <line key={i} x1={24} x2={SHEET.w - 24} y1={SHEET.head + SHEET.row * i} y2={SHEET.head + SHEET.row * i} stroke="#d7dbe4" strokeWidth={4} />
            ))}
            {children}
          </>
        )}
      </g>
    </g>
  );
};

/** Text written left to right. */
const Written: React.FC<{ text: string; x: number; y: number; p: number; size?: number; color?: string; anchor?: 'start' | 'end' }> = ({ text, x, y, p, size = 54, color = K.ink, anchor = 'end' }) => {
  const n = Math.ceil(text.length * cl(p) - 0.001);
  return n <= 0 ? null : (
    <text x={x} y={y + size * 0.36} textAnchor={anchor} fontSize={size} fontWeight={800} fill={color}>{text.slice(0, n)}</text>
  );
};

const Rows: React.FC<{ rows: Row[]; names: number; pay: number[]; payX?: number; swap?: (i: number) => { text: string; color?: string } | null }> = ({ rows, names, pay, payX = SHEET.w - PAD, swap }) => (
  <>
    {rows.map((r, i) => {
      const o = swap?.(i);
      return (
        <g key={r.name}>
          <g opacity={cl(names * 4 - i)}>
            <text x={PAD} y={rowY(i) + 17} fontSize={48} fontWeight={700} fill={K.ink}>{r.name}</text>
            <text x={300} y={rowY(i) + 15} textAnchor="end" fontSize={40} fontWeight={600} fill="#64748b">{r.hours}</text>
          </g>
          <Written text={o?.text ?? r.pay} x={payX} y={rowY(i)} p={pay[i]} color={o?.color} />
        </g>
      );
    })}
  </>
);

/** Where the pencil tip of robot-write.png is, as a share of its box. */
const TIP = { x: 0.892, y: 0.795 };
const WRITE_AR = 1240 / 978;

/** The robot writing, its pencil tip at (x, y); `turn` 0 = facing right, 1 = turned round, facing left. */
const Writer: React.FC<{ x: number; y: number; w: number; turn?: number; opacity?: number; wiggle: number }> = ({ x, y, w, turn = 0, opacity = 1, wiggle }) => {
  const h = w * WRITE_AR;
  // A quick turn: it narrows a little and changes side half way, never down to a line.
  const k = 1 - 2 * cl(turn);
  const sx = (k < 0 ? -1 : 1) * (0.65 + 0.35 * Math.abs(k));
  return (
    <g transform={`translate(${x + 5 * Math.sin(wiggle * 22)} ${y + 3 * Math.cos(wiggle * 17)}) scale(${sx} 1)`}>
      <Pic src="draw/robot-write.png" x={(0.5 - TIP.x) * w} y={(0.5 - TIP.y) * h} w={w} ar={WRITE_AR} opacity={opacity} />
    </g>
  );
};

/** nadia-pencil.png: its size here, shape and pencil tip. */
const NW = 500;
const NAR = 783 / 620;
const NTIP = { x: 0.01, y: 0.054 };

const Me: React.FC<{ pose: string; x: number; w?: number; opacity?: number; folder?: string; ar?: number }> = ({ pose, x, w = 390, opacity = 1, folder = 'avatar/avatar', ar = 1 }) => (
  <Pic src={`${folder}-${pose}.png`} x={x} y={FLOOR + (['neutral', 'amazed', 'sceptical'].includes(pose) ? 64 : 24) - (w * ar) / 2} w={w} ar={ar} opacity={opacity} />
);

/** A hand-drawn ring, `draw` 0..1. */
const Ring: React.FC<{ x: number; y: number; rx: number; ry: number; draw: number; color: string }> = ({ x, y, rx, ry, draw, color }) =>
  draw <= 0.001 ? null : <ellipse cx={x} cy={y} rx={rx} ry={ry} pathLength={1} strokeDasharray={`${cl(draw)} 1`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" transform={`rotate(-4 ${x} ${y})`} />;

export const Desk: React.FC<AnimProps & DeskProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const { mode } = p;
  const swing = mix(0, 1, cl((s.a.s - 0.74) / 0.26)); // 1 = A big, robot at its right; 0 = two sheets, robot below
  const busy = mode === 'ask' ? s.old[3] < 1 : s.pay[0] > 0 && s.pay[3] < 1;
  const wiggle = busy ? p.t : 0;
  // The robot's pencil: on the row being written (A big), or at the foot of A (two sheets).
  const tipBig = { x: s.a.x + SHEET.w - 26, y: s.a.y + rowY(s.writing) + 14 };
  const tipLow = { x: 400, y: FLOOR - (1 - TIP.y) * 300 * WRITE_AR };
  const writeY = mode === 'month' ? s.a.y + s.a.s * (rowY(s.writing) + 10) : 0;
  const stageOnly = mode === 'blame';
  return (
    <VFrame vertical={p.vertical}>
      <defs>
        <linearGradient id="desk-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.12" stopColor="#fff" />
          <stop offset="0.72" stopColor="#fff" />
          <stop offset="0.86" stopColor="#555" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="desk-room" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <rect width={1080} height={1920} fill="url(#desk-fade)" />
        </mask>
        <clipPath id="desk-floor"><rect x={0} y={0} width={1080} height={FLOOR} /></clipPath>
      </defs>
      <image href={staticFile('draw/office.jpg')} width={1080} height={1920} mask="url(#desk-room)" opacity={stageOnly ? 0.35 : 0.9} />
      <g clipPath="url(#desk-floor)">
        {mode === 'blame' && (
          <>
            <rect x={60} y={292} width={960} height={1010} rx={46} fill={alpha(C.bg0, 0.55)} stroke={C.muted} strokeWidth={6} strokeDasharray="26 20" />
            <g opacity={s.slip} transform={`translate(300 ${mix(280, 350, s.slip)}) rotate(-3)`}>
              <rect width={480} height={130} rx={18} fill="#fbfaf5" stroke={K.no} strokeWidth={7} />
              <text x={36} y={86} fontSize={58} fontWeight={800} fill={K.ink}>Ben</text>
              <text x={330} y={86} textAnchor="end" fontSize={58} fontWeight={800} fill={K.no}>$421</text>
              <Cross x={410} y={65} r={30} draw={s.wrong} />
            </g>
            <Pic src="draw/robot-away.png" x={225} y={1300 - 190} w={286} ar={1224 / 921} />
            <Pic src="avatar/avatar-embarrassed.png" x={555} y={1345 - 360} w={360} ar={1232 / 612} />
            {s.bubble > 0.001 && (
              <g>
                <rect x={100} y={516} width={400} height={96} rx={24} fill="#fff" opacity={s.bubble} />
                <text x={300} y={581} textAnchor="middle" fontSize={48} fontWeight={700} fill={K.ink} opacity={s.bubble}>The AI told me</text>
                <line x1={116} x2={mix(116, 484, s.crossed)} y1={566} y2={566} stroke={K.no} strokeWidth={s.crossed > 0 ? 12 : 0} strokeLinecap="round" />
              </g>
            )}
            {s.hand > 0.001 && <Pic src="draw/hand-point.png" x={mix(1330, 898, s.hand)} y={800} w={460} ar={592 / 1210} />}
          </>
        )}
        {mode !== 'blame' && (
          <>
            {/* The author, behind the desk */}
            {mode === 'ask' && <Me pose="thinking" x={300} w={420} />}
            {mode === 'job' && <Me pose={s.stamp > 0.5 ? 'pointing' : 'thinking'} x={mix(870, 300, swing)} w={mix(380, 420, swing)} />}
            {mode === 'overtime' && <Me pose={s.fine > 0.5 ? 'thumbs-sin-auriculares' : s.focus > 0.5 ? 'neutral' : s.circle > 0.3 ? 'amazed' : swing < 0.5 ? 'pointing' : 'neutral'} x={mix(870, 300, swing)} w={mix(380, 420, swing)} />}
            {mode === 'month' && <Me pose={s.flip > 0.5 ? 'neutral' : 'pointing'} x={870} w={380} />}
            {mode === 'compare' && <Me pose={s.off > 0.3 ? 'sceptical' : 'neutral'} x={870} w={380} />}
            {mode === 'match' && <Me pose={s.happy > 0.5 ? 'thumbs-sin-auriculares' : s.off > 0.5 ? 'sceptical' : 'neutral'} x={mix(870, 250, s.month)} w={380} />}

            {/* The AI's sheet */}
            <Paper r={s.a} title={mode === 'ask' ? "The AI's work" : mode === 'job' ? (s.old[0] > 0.5 ? "The AI's work" : 'Old job, by AI') : mode === 'overtime' ? (s.names > 0.1 ? 'Overtime: this month' : 'Old job, by AI') : 'Last month, by AI'}>
              {(mode === 'ask' || mode === 'job') &&
                OLD.map((n, i) => (
                  <g key={n} opacity={mode === 'job' ? s.old[i] : 1}>
                    <Written text={n} x={SHEET.w - 70} y={rowY(i)} p={mode === 'job' ? 1 : s.old[i]} size={64} />
                    {s.doubts[i] > 0.001 && (
                      <text x={90} y={rowY(i) + 24} fontSize={66} fontWeight={900} fill={K.no} opacity={cl(s.doubts[i])}>?</text>
                    )}
                  </g>
                ))}
              {mode === 'overtime' && (
                <>
                  <rect x={10} y={rowY(1) - 50} width={SHEET.w - 20} height={100} rx={14} fill={K.warm} opacity={0.35 * cl(s.focus)} />
                  <Rows rows={THIS} names={s.names} pay={s.pay} swap={(i) => (i === 2 && s.fixed < 0.5 ? { text: CRAZY, color: s.circle > 0 ? K.no : undefined } : null)} />
                  <Ring x={SHEET.w - 122} y={rowY(2)} rx={136} ry={50} draw={s.fixed > 0.5 ? 0 : s.circle} color={K.no} />
                </>
              )}
              {(mode === 'month' || mode === 'compare' || mode === 'match') && (
                <>
                  {s.off > 0.001 && <rect x={10} y={rowY(1) - 50} width={SHEET.w - 20} height={100} rx={14} fill={K.no} opacity={0.35 * cl(s.off)} />}
                  <Rows rows={LAST} names={s.names} pay={s.pay} swap={(i) => (i === 1 && (mode !== 'match' || s.fixed < 0.5) ? { text: LAST_AI_WRONG } : null)} />
                </>
              )}
            </Paper>

            {/* The checked sheet */}
            {s.b.x < 1100 && (
              <Paper r={s.b} flip={s.flip} title={mode === 'job' || mode === 'overtime' ? 'Old job' : 'Last month'} tone="#0f766e">
                {mode === 'job' || mode === 'overtime' ? (
                  ['512', '74.8', '3,260', '905'].map((n, i) => <Written key={n} text={n} x={380} y={rowY(i)} p={1} size={64} />)
                ) : (
                  <>
                    {s.off > 0.001 && <rect x={10} y={rowY(1) - 50} width={SHEET.w - 20} height={100} rx={14} fill={K.ok} opacity={0.35 * cl(s.off)} />}
                    <Rows rows={LAST} names={1} pay={[1, 1, 1, 1]} payX={SHEET.w - 100} />
                  </>
                )}
                {[0, 1, 2, 3].map((i) => <Tick key={i} x={SHEET.w - 50} y={rowY(i)} r={30} pop={s.bTicks[i]} />)}
                <Stamp x={SHEET.w / 2} y={SHEET.h + 40} text="Checked" pop={s.stamp} fade={s.stampOut} size={62} color={K.ok} rot={-5} />
              </Paper>
            )}

            {/* Verdict per row, between the two sheets */}
            {(mode === 'compare' || mode === 'match') &&
              s.verdicts.map((v, i) => {
                const x = 540 + (s.a.x - 56);
                const y = s.a.y + s.a.s * rowY(i);
                return i === 1 && s.off > 0.001 ? (
                  <g key={i} opacity={cl(s.off)}>
                    {<circle cx={x} cy={y} r={mode === 'match' ? 40 : 40 * cl(s.off)} fill={C.bg0} stroke={K.no} strokeWidth={5} />}
                    <Cross x={x} y={y} r={18} draw={mode === 'match' ? 1 : s.off} />
                  </g>
                ) : (
                  <Tick key={i} x={x} y={y} r={32} pop={v} />
                );
              })}
            {mode === 'match' && <Stamp x={540} y={870} text="Good start" pop={s.good} fade={s.goodOut} size={62} rot={-4} color={K.ok} />}

            {/* This month's sheet: waiting (compare), or in front (match) */}
            {s.wait > 0.001 && (
              <g>
                <Paper r={{ x: 392, y: mix(1340, 900, s.wait), s: 0.54 }} title="This month"><Rows rows={THIS} names={1} pay={[0, 0, 0, 0]} /></Paper>
                <Stamp x={548} y={mix(1340, 900, s.wait) + 358} text="Not yet" pop={s.notYet} fade={s.stampOut} size={46} rot={-4} color={K.no} />
              </g>
            )}
            {mode === 'match' && s.month > 0.001 && (
              <Paper r={{ x: mix(1120, 40, s.month), y: 360, s: 1 }} title="Overtime: this month">
                <Rows rows={THIS.map((r) => (r.name === 'Ben' ? { ...r, pay: '$412' } : r))} names={1} pay={[1, 1, 1, 1]} payX={SHEET.w - 110} />
                <Tick x={SHEET.w - 56} y={rowY(2)} r={34} pop={s.signed[0]} />
                <Tick x={SHEET.w - 56} y={rowY(3)} r={34} pop={s.signed[1]} />
              </Paper>
            )}
            {mode === 'match' && s.colleague > 0.001 && (() => {
              // Her pencil tip rests just under the sheet's corner and goes up to each row she ticks.
              const up = cl(s.lift);
              const row = 2 + s.next;
              const tip = { x: 40 + SHEET.w - 60, y: mix(980, 360 + rowY(row) + 10, up) };
              return <Pic src="nadia/nadia-pencil.png" x={tip.x + (0.5 - NTIP.x) * NW } y={tip.y + (0.5 - NTIP.y) * NW * NAR + (1 - s.colleague) * 700} w={NW} ar={NAR} />;
            })()}

            {/* The robot */}
            {mode === 'month' ? (
              <Writer x={mix(tipLow.x, s.a.x + s.a.s * (SHEET.w - 26), s.reach)} y={mix(tipLow.y, writeY, s.reach)} w={mix(300, 220, s.reach)} turn={s.reach} wiggle={wiggle} />
            ) : (
              <Writer x={swing > 0.5 ? tipBig.x : tipLow.x} y={swing > 0.5 ? tipBig.y : tipLow.y} w={300} turn={swing > 0.5 ? 1 : 0} wiggle={wiggle} opacity={s.robot * cl(Math.abs(swing - 0.5) * 4)} />
            )}

            {mode === 'ask' || mode === 'job' ? (
              <text x={560} y={1240} textAnchor="middle" fontSize={300 * (0.4 + 0.6 * s.question) * (1 + 0.16 * s.beat)} fontWeight={900} fill={K.warm} opacity={s.question}>?</text>
            ) : null}
            {mode === 'overtime' && (
              <>
                <Chip x={770} y={1010} text="should be $412" size={46} opacity={s.should} color={K.no} fill={C.bg0} />
                <Chip x={770} y={1130} text="looks fine" size={42} opacity={s.fine} color={K.ok} fill={C.bg0} />
              </>
            )}
          </>
        )}
      </g>
    </VFrame>
  );
};
