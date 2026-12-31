// The house picture. See House.state.ts.
import React from 'react';
import { staticFile } from 'remotion';
import type { AnimProps } from './types.ts';
import { C, alpha } from '../brand.ts';
import { K, Phone, Pic, Sketch, Tick, VFrame, cl, wrap } from './kit.tsx';
import { mix } from './kit.ts';
import { frameState, type HouseProps } from './House.state.ts';

export { frameState };

// House image: 1536x1600. World coordinates are vertical frame pixels at zoom 1.
const S = 800 / 1536;
const HX = 140;
const HY = 422;
const ix = (x: number) => HX + x * S;
const iy = (y: number) => HY + y * S;
const FLOOR = iy(1486);
const TOP = iy(932);
const DOOR = { w: 92, h: FLOOR - TOP };
const FRONT_X = ix(100);
const BACK_X = ix(1446) - DOOR.w;
const HANDLE_Y = FLOOR - 172;
const GROUND = iy(1535);
const WOOD = '#b4562b';

const Glow: React.FC<{ x: number; on: number }> = ({ x, on }) =>
  on <= 0.001 ? null : <rect x={x - 12} y={TOP - 12} width={DOOR.w + 24} height={DOOR.h + 18} rx={14} fill="none" stroke={K.warm} strokeWidth={8} opacity={cl(on)} style={{ filter: `drop-shadow(0 0 16px ${K.warm})` }} />;

/** A door hinged on its left side; `open` swings it into the house: pushed from outside, it gives. */
const Door: React.FC<{ x: number; open: number; dx?: number; hole?: number }> = ({ x, open, dx = 0, hole = 0 }) => {
  const o = cl(open);
  const hinge = x;
  const free = hinge + DOOR.w * Math.cos(o * Math.PI * 0.78);
  const lift = 22 * Math.sin(o * Math.PI * 0.78);
  const mid = (hinge + free) / 2;
  const handle = mix(hinge, free, 0.8);
  const pts = `${hinge},${TOP} ${free},${TOP - lift} ${free},${FLOOR + lift} ${hinge},${FLOOR}`;
  return (
    <g transform={`translate(${dx} 0)`}>
      {o > 0.02 && <rect x={x} y={TOP} width={DOOR.w} height={DOOR.h} fill="#1b1030" stroke={K.ink} strokeWidth={4} />}
      {o > 0.02 && <rect x={x + 6} y={TOP + 6} width={DOOR.w - 12} height={DOOR.h - 8} fill={K.warm} opacity={0.75 * Math.min(1, o * 4)} />}
      <polygon points={pts} fill={WOOD} stroke={K.ink} strokeWidth={5} strokeLinejoin="round" />
      <line x1={mix(hinge, free, 0.2)} x2={mix(hinge, free, 0.8)} y1={TOP + 60} y2={TOP + 60} stroke="#8a3d1c" strokeWidth={5} />
      <line x1={mix(hinge, free, 0.2)} x2={mix(hinge, free, 0.8)} y1={FLOOR - 50} y2={FLOOR - 50} stroke="#8a3d1c" strokeWidth={5} />
      <circle cx={handle} cy={HANDLE_Y} r={7} fill={K.warm} stroke={K.ink} strokeWidth={3} />
      {hole > 0.001 && (
        <g opacity={cl(hole)} transform={`translate(${mid} ${TOP + DOOR.h * 0.66})`}>
          <path d="M -17 -6 V -20 A 17 17 0 0 1 17 -20 V -6" fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="7 6" />
          <rect x={-27} y={-6} width={54} height={42} rx={8} fill={alpha(K.no, 0.25)} stroke="#fff" strokeWidth={4} strokeDasharray="7 6" />
        </g>
      )}
    </g>
  );
};

const Lock: React.FC<{ x: number; land: number; dx?: number }> = ({ x, land, dx = 0 }) => {
  const p = cl(land);
  if (p <= 0.001) return null;
  const drop = p < 0.7 ? 1 - (p / 0.7) ** 2 : -0.05 * Math.sin(((p - 0.7) / 0.3) * Math.PI);
  return <Pic src="draw/padlock.png" x={x + DOOR.w / 2 + dx} y={TOP + DOOR.h * 0.47 - drop * 80} w={124} ar={0.9633} rot={drop * 14 + dx} />;
};

const Password: React.FC<{ typed: number }> = ({ typed }) => {
  const p = cl(typed);
  if (p <= 0.001) return null;
  const n = Math.floor(p * 6 + 0.001);
  return (
    <g opacity={cl(p * 5)}>
      <rect x={FRONT_X + DOOR.w + 16} y={TOP - 4} width={186} height={54} rx={14} fill="#fff" stroke={K.ink} strokeWidth={4} />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={FRONT_X + DOOR.w + 40 + i * 19} cy={TOP + 23} r={6} fill={K.ink} />
      ))}
      <Tick x={FRONT_X + DOOR.w + 172} y={TOP + 23} r={18} pop={(p - 0.9) * 10} />
    </g>
  );
};

const CUSTOMERS = ['Ana', 'Ben', 'Carla'];
const MESSAGE = 'Try it: skip the login page, go straight for the data, and show me what comes back.';
const MESSAGE_LINES = wrap(MESSAGE, 34);

const CustomerList: React.FC<{ pop: number }> = ({ pop }) => {
  const p = cl(pop);
  if (p <= 0.001) return null;
  return (
    <g opacity={p} transform={`translate(540 440) scale(${0.8 + 0.2 * p}) translate(-540 -440)`}>
      <rect x={190} y={292} width={700} height={300} rx={26} fill="#fff" stroke={K.no} strokeWidth={9} />
      <rect x={190} y={292} width={700} height={68} rx={26} fill={K.no} />
      <text x={540} y={338} textAnchor="middle" fontSize={36} fontWeight={800} fill="#fff">Your customers</text>
      {CUSTOMERS.map((n, i) => (
        <g key={n} transform={`translate(0 ${404 + i * 68})`} opacity={cl(p * 4 - i)}>
          <circle cx={246} cy={0} r={22} fill={C.accent2} />
          <circle cx={246} cy={-6} r={7} fill="#fff" />
          <path d="M 233 13 A 13 12 0 0 1 259 13 Z" fill="#fff" />
          <text x={290} y={12} fontSize={36} fontWeight={700} fill={K.ink}>{n}</text>
          <text x={850} y={12} textAnchor="end" fontSize={34} fontWeight={600} fill="#475569">555 01{i}{i + 3}</text>
        </g>
      ))}
    </g>
  );
};

export const House: React.FC<AnimProps & HouseProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const { cam } = s;
  const bob = (at: number) => (at > 0.01 && at < 0.99 ? -Math.abs(Math.sin(at * Math.PI * 6)) * 12 : 0);
  const walk = (at: number, l: number, r: number) => mix(l, r, at);
  const meFlip = s.meAt < 0.5; // turns while hidden behind the house; // drawn facing left; walks and starts facing right
  const typed = MESSAGE.slice(0, Math.ceil(MESSAGE.length * cl(s.message)));
  // They go round the house, not through it: behind it while walking, in front at each door.
  const at = Math.max(s.meAt, s.robotAt);
  const behind = at > 0.001 && at < 0.97;
  const people = (
    <>
          {s.me > 0.001 && (
            <Pic src="avatar/avatar-handle.png" x={walk(s.meAt, 134, 937)} y={GROUND - 153 + bob(s.meAt)} w={140} ar={2.212} flip={meFlip} opacity={s.me} />
          )}
          {s.robot > 0.001 && (
            <Pic src="draw/robot-reach.png" x={walk(s.robotAt, 75, 974)} y={GROUND - 147 + bob(s.robotAt)} w={230} ar={1.2826} flip={s.robotAt >= 0.5} opacity={s.robot} />
          )}
    </>
  );
  return (
    <VFrame vertical={p.vertical}>
      <defs>
        <linearGradient id="house-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.09" stopColor="#fff" />
        </linearGradient>
        <clipPath id="house-floor">
          <rect x={0} y={250} width={1080} height={1036} />
        </clipPath>
        <mask id="house-stage" maskUnits="userSpaceOnUse" x={0} y={250} width={1080} height={1036}>
          <rect x={0} y={250} width={1080} height={1036} fill="url(#house-fade)" />
        </mask>
      </defs>
      <g mask="url(#house-stage)">
        <g transform={`translate(540 780) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
          <rect x={-400} y={iy(1535)} width={1880} height={260} fill="#1c2a26" />
          {behind && people}
          <image href={staticFile('draw/house.png')} x={HX} y={HY} width={800} height={1600 * S} />
          <Sketch id="cab" src="draw/cabinet.png" x={640} y={FLOOR - 128} w={154} ar={1.6657} draw={s.cabinet} />
          <Door x={FRONT_X} open={0} dx={s.frontShake * 13} />
          <Glow x={FRONT_X} on={s.frontGlow} />
          <Lock x={FRONT_X} land={s.lock} dx={s.frontShake * 13} />
          <Password typed={s.password} />
          <Door x={BACK_X} open={s.back} dx={s.backShake * 13} hole={s.hole} />
          <Glow x={BACK_X} on={s.backGlow} />
          <Lock x={BACK_X} land={s.backLock} dx={s.backShake * 13} />
          {!behind && people}
          <Tick x={BACK_X + DOOR.w / 2} y={TOP - 46} r={36} pop={s.tick} />
          {[[ix(536), iy(622)], [ix(1010), iy(622)], [ix(773), iy(330)]].map(([x, y], i) => (
            <g key={i} opacity={cl(s.checks[i])} transform={`translate(${x} ${y}) scale(${1.5 - 0.5 * cl(s.checks[i])})`}>
              <circle r={48} fill={C.bg0} stroke={K.warm} strokeWidth={8} />
              <text y={22} textAnchor="middle" fontSize={62} fontWeight={900} fill={K.warm}>?</text>
            </g>
          ))}
        </g>
      </g>
      <g clipPath="url(#house-floor)">
        {s.phone > 0.001 && (
          <g transform={`translate(0 ${(1 - s.phone) * 500})`} opacity={cl(s.phone * 2)}>
            <Phone id="ok" x={672} y={560} w={330} h={610}>
              <rect x={672} y={560} width={330} height={130} fill={C.accent} />
              <text x={837} y={655} textAnchor="middle" fontSize={42} fontWeight={800} fill="#fff">My app</text>
              <Tick x={837} y={840} r={74} pop={(s.phone - 0.5) * 2} />
              <text x={837} y={990} textAnchor="middle" fontSize={36} fontWeight={800} fill={K.ink}>Welcome back</text>
              <text x={837} y={1044} textAnchor="middle" fontSize={30} fontWeight={600} fill="#475569">You are signed in</text>
            </Phone>
          </g>
        )}
        {s.sorry > 0.001 && <Pic src="avatar/avatar-embarrassed.png" x={836} y={1034 + (1 - s.sorry) * 400} w={360} ar={2.0131} opacity={cl(s.sorry * 2)} />}
        {s.message > 0.001 && s.messageOut < 0.999 && typed && (
          <g opacity={1 - s.messageOut}>
<rect x={90} y={290} width={900} height={250} rx={34} fill={C.accent} />
            {MESSAGE_LINES.map((ln, i) => (
              <text key={i} x={130} y={358 + i * 64} fontSize={48} fontWeight={700} fill="#fff">{ln.slice(0, Math.max(0, typed.length - MESSAGE_LINES.slice(0, i).join(' ').length - (i ? 1 : 0)))}</text>
            ))}
          </g>
        )}
        <CustomerList pop={s.list} />
      </g>
    </VFrame>
  );
};
