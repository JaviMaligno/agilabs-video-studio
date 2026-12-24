import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { SETTINGS } from '../settings.ts';
import type { AnimProps } from './types.ts';
import { CONDITIONS, FRIENDS, frameState, type DinnerPartyProps } from './DinnerParty.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';
import { fontFamily } from '../theme.ts';

export { frameState };
export type { DinnerPartyProps };

export const GREEN = '#34d399';
export const RED = '#f87171';

const PORTRAIT = 130;
// Where each friend stands when not coming (the lane) and sits when coming (at the table).
const LANE = (i: number) => ({ x: 95 + i * 180, y: 95 });
const SEAT = (i: number) => ({ x: 125 + i * 170, y: 350 });
const TABLE = { x: 30, y: 412, w: 700, h: 170 };

/** One friend: caricature in a ring, a name, and a small yes/no badge read from where they are. */
const Friend: React.FC<{ i: number; seat: number; appear: number; step: number; badges: number; es: boolean }> = ({ i, seat, appear, step, badges, es }) => {
  const a = LANE(i);
  const b = SEAT(i);
  // Walk along a gentle arc between the lane and the seat.
  const x = a.x + (b.x - a.x) * seat + Math.sin(Math.PI * seat) * 26 + step * 34 + (1 - appear) * -260;
  const y = a.y + (b.y - a.y) * seat - Math.sin(Math.PI * seat) * 30;
  const yes = seat > 0.5;
  const nameBelow = 1 - seat;
  return (
    <div style={{ position: 'absolute', left: x - PORTRAIT / 2, top: y - PORTRAIT / 2, width: PORTRAIT, height: PORTRAIT, opacity: appear }}>
      <div
        style={{
          width: PORTRAIT,
          height: PORTRAIT,
          borderRadius: PORTRAIT / 2,
          background: C.card,
          border: `6px solid ${C.accentText}`,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          transform: `rotate(${Math.sin(Math.PI * seat) * 6}deg)`,
        }}
      >
        <Img src={staticFile(`friends/friend-${FRIENDS[i].toLowerCase()}.png`)} style={{ width: '112%', height: '112%', objectFit: 'cover', objectPosition: 'center 20%' }} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: -60,
          width: PORTRAIT + 120,
          top: nameBelow > 0.5 ? PORTRAIT + 6 : -50,
          textAlign: 'center',
          fontSize: 34,
          fontWeight: 700,
          color: C.text,
          opacity: Math.abs(nameBelow - 0.5) * 2,
        }}
      >
        {FRIENDS[i]}
      </div>
      <div
        style={{
          position: 'absolute',
          right: -26,
          top: -10,
          opacity: badges,
          padding: '2px 12px',
          borderRadius: 20,
          background: C.bg0,
          border: `3px solid ${yes ? GREEN : RED}`,
          color: yes ? GREEN : RED,
          fontSize: 24,
          fontWeight: 800,
        }}
      >
        {yes ? (es ? 'sí' : 'yes') : 'no'}
      </div>
    </div>
  );
};

/** The table, with a place setting in front of each seat. */
const Table: React.FC = () => (
  <svg width={760} height={690} viewBox="0 0 760 690" style={{ position: 'absolute', left: 0, top: 0 }}>
    <rect x={TABLE.x} y={TABLE.y} width={TABLE.w} height={TABLE.h} rx={40} fill={alpha(C.card, 0.97)} stroke={alpha(C.accentText, 0.55)} strokeWidth={4} />
    {FRIENDS.map((_, i) => {
      const s = SEAT(i);
      return (
        <g key={i} opacity={0.75}>
          <ellipse cx={s.x} cy={TABLE.y + 34} rx={46} ry={14} fill="none" stroke={alpha(C.muted, 0.6)} strokeWidth={3} />
          <ellipse cx={s.x} cy={TABLE.y + 34} rx={24} ry={7} fill="none" stroke={alpha(C.muted, 0.45)} strokeWidth={2} />
        </g>
      );
    })}
  </svg>
);

/** The dinner-party version of 3-SAT: a table, four friends coming or not, three conditions. */
export const DinnerParty: React.FC<AnimProps & DinnerPartyProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const dim = 1 - 0.6 * s.end;
  const credit = typeof SETTINGS.credit === 'string' ? SETTINGS.credit : SETTINGS.credit?.en ?? '';
  // Seated friends are drawn behind the table edge, standing ones in front of everything.
  const order = [0, 1, 2, 3];
  return (
    <>
      <LandStage vertical={p.vertical} opacity={dim * s.enter}>
        {order.filter((i) => s.seat[i] > 0.5).map((i) => (
          <Friend key={i} i={i} seat={s.seat[i]} appear={s.friends[i]} step={s.step[i]} badges={s.badges} es={es} />
        ))}
        <Table />
        {order.filter((i) => s.seat[i] <= 0.5).map((i) => (
          <Friend key={i} i={i} seat={s.seat[i]} appear={s.friends[i]} step={s.step[i]} badges={s.badges} es={es} />
        ))}
        {/* On the table: "?" while open, the 3-SAT stamp, or the banner at the close. */}
        <div style={{ position: 'absolute', left: TABLE.x, top: TABLE.y + 62, width: TABLE.w, height: TABLE.h - 70, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', fontSize: 120, fontWeight: 900, color: C.accentText, opacity: s.question }}>?</div>
          <div style={{ position: 'absolute', textAlign: 'center', opacity: s.stamp, transform: `scale(${1.3 - 0.3 * s.stamp}) rotate(-4deg)` }}>
            <div style={{ fontSize: 66, fontWeight: 900, letterSpacing: '0.02em', lineHeight: 1, ...gradientText }}>3-SAT</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: C.muted }}>{es ? 'satisfacibilidad' : 'satisfiability'}</div>
          </div>
          <div style={{ position: 'absolute', textAlign: 'center', opacity: s.banner, transform: `translateY(${(1 - s.banner) * 20}px)` }}>
            <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1, color: C.muted }}>{es ? 'deja de decidir' : 'stop deciding'}</div>
            <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.15, ...gradientText }}>{es ? 'empieza a contar' : 'start counting'}</div>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 840, top: 20, width: 760, display: 'flex', flexDirection: 'column', gap: 40, opacity: 1 - s.end }}>
          {CONDITIONS.map((c, i) => {
            const k = s.cards[i];
            return (
              <div
                key={i}
                style={{
                  opacity: k.appear,
                  // A card that acts leans towards the table.
                  transform: `translateX(${(1 - k.appear) * 120 - 34 * k.lean}px) scale(${1 + 0.03 * k.lean})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 170,
                  boxSizing: 'border-box',
                  padding: '0 40px',
                  borderRadius: 26,
                  background: alpha(C.card, 0.95),
                  border: `3px solid ${k.tick > 0.5 ? GREEN : k.lean > 0.3 ? C.accentText : alpha(C.muted, 0.35)}`,
                  fontSize: 44,
                  fontWeight: 600,
                  color: C.text,
                }}
              >
                <span>“{es ? c.es : c.en}”</span>
                <span style={{ color: GREEN, fontSize: 64, fontWeight: 800, opacity: k.tick, transform: `scale(${0.6 + 0.4 * k.tick})` }}>✓</span>
              </div>
            );
          })}
        </div>
      </LandStage>
      {s.end > 0 && !p.vertical ? (
        // YouTube end screen: the upper right (next-video box) and the circle under it stay free.
        <div style={{ position: 'absolute', inset: 0, opacity: s.end, fontFamily }}>
          <Img src={staticFile('avatar/avatar-pointing.png')} style={{ position: 'absolute', left: 820, top: 860 - 540 + 52 + (1 - s.end) * 30, width: 540, height: 540, objectFit: 'contain' }} />
          <div style={{ position: 'absolute', left: 0, top: 860, width: 1920, height: 220, background: C.bg0 }} />
          <div style={{ position: 'absolute', left: 120, top: 890, fontSize: 56, fontWeight: 800, color: C.accentText }}>javieraguilar.ai</div>
          <div style={{ position: 'absolute', left: 120, top: 970, width: 1700, fontSize: 28, fontWeight: 500, color: C.muted, lineHeight: 1.4 }}>{credit}</div>
        </div>
      ) : null}
    </>
  );
};
