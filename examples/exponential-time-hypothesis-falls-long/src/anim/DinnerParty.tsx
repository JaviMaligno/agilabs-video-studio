import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { SETTINGS } from '../settings.ts';
import type { AnimProps } from './types.ts';
import { CONDITIONS, FRIENDS, LIST, frameState, type DinnerPartyProps } from './DinnerParty.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';
import { fontFamily } from '../theme.ts';

export { frameState };
export type { DinnerPartyProps };

export const GREEN = '#34d399';
export const RED = '#f87171';

/** One friend: caricature in a ring, name, yes/no chip. */
export const Friend: React.FC<{ name: string; appear: number; chip: number; fill: number; yes: boolean; t: number; i: number; es?: boolean; size?: number }> = ({
  name,
  appear,
  chip,
  fill,
  yes,
  t,
  i,
  es,
  size = 170,
}) => {
  const flickYes = Math.floor(t * 3 + i) % 2 === 0;
  const shownYes = fill > 0.5 ? yes : flickYes;
  const chipColor = fill > 0.5 ? (yes ? GREEN : RED) : C.muted;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: appear, transform: `translateY(${(1 - appear) * 30}px)` }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          background: C.card,
          border: `6px solid ${C.accentText}`,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        <Img src={staticFile(`friends/friend-${name.toLowerCase()}.png`)} style={{ width: '112%', height: '112%', objectFit: 'cover', objectPosition: 'center 20%' }} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 700, color: C.text }}>{name}</div>
      <div
        style={{
          opacity: chip,
          minWidth: 110,
          padding: '6px 20px',
          borderRadius: 40,
          border: `4px solid ${chipColor}`,
          color: chipColor,
          fontSize: 34,
          fontWeight: 800,
          textAlign: 'center',
        }}
      >
        {shownYes ? (es ? 'sí' : 'yes') : 'no'}
      </div>
    </div>
  );
};

/** The dinner-party version of 3-SAT: friends on the left, the three conditions on the right. */
export const DinnerParty: React.FC<AnimProps & DinnerPartyProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const es = p.lang === 'es';
  const dim = 1 - 0.6 * s.end;
  const credit = typeof SETTINGS.credit === 'string' ? SETTINGS.credit : SETTINGS.credit?.en ?? '';
  return (
    <>
      <LandStage vertical={p.vertical} opacity={dim}>
        <div style={{ position: 'absolute', left: 0, top: 10, width: 760, display: 'flex', justifyContent: 'space-between' }}>
          {FRIENDS.map((name, i) => (
            <Friend key={name} name={name} i={i} t={p.t} es={es} appear={s.friends[i]} chip={s.chips[i].appear} fill={s.chips[i].fill} yes={LIST[i]} />
          ))}
        </div>
        {/* The guest list slot: "?" while open, the 3-SAT stamp, or the banner at the close. */}
        <div style={{ position: 'absolute', left: 0, top: 380, width: 760, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', fontSize: 220, fontWeight: 900, color: C.accentText, opacity: s.question, transform: `scale(${0.8 + 0.2 * s.question})` }}>?</div>
          <div style={{ position: 'absolute', textAlign: 'center', opacity: s.stamp, transform: `scale(${1.3 - 0.3 * s.stamp})` }}>
            <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: '0.02em', ...gradientText }}>3-SAT</div>
            <div style={{ fontSize: 40, fontWeight: 600, color: C.muted, marginTop: -6 }}>{es ? 'satisfacibilidad' : 'satisfiability'}</div>
          </div>
          <div style={{ position: 'absolute', textAlign: 'center', opacity: s.banner, transform: `translateY(${(1 - s.banner) * 20}px)` }}>
            <div style={{ fontSize: 64, fontWeight: 800, color: C.muted }}>{es ? 'deja de decidir' : 'stop deciding'}</div>
            <div style={{ fontSize: 76, fontWeight: 900, ...gradientText }}>{es ? 'empieza a contar' : 'start counting'}</div>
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
                  transform: `translateX(${(1 - k.appear) * 60}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 170,
                  boxSizing: 'border-box',
                  padding: '0 40px',
                  borderRadius: 26,
                  background: alpha(C.card, 0.95),
                  border: `3px solid ${k.tick > 0.5 ? GREEN : alpha(C.muted, 0.35)}`,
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
          <div style={{ position: 'absolute', left: 0, top: 860, width: 1920, height: 220, background: alpha(C.bg0, 0.96) }} />
          <div style={{ position: 'absolute', left: 120, top: 890, fontSize: 56, fontWeight: 800, color: C.accentText }}>javieraguilar.ai</div>
          <div style={{ position: 'absolute', left: 120, top: 970, width: 1700, fontSize: 28, fontWeight: 500, color: C.muted, lineHeight: 1.4 }}>{credit}</div>
        </div>
      ) : null}
    </>
  );
};
