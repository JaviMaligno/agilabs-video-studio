import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { RECORDS, ROWS, WALL, frameState, xOf, type BaseDialProps, type PerFriend } from './BaseDial.state.ts';
import { FRIENDS } from './DinnerParty.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { BaseDialProps };

const AMBER = '#f59e0b';
const MONO = "ui-monospace, 'JetBrains Mono', monospace";
const LINE_Y = 340;
const BARS = [50, 80, 128, 205, 328];

/** "The base": the work per extra friend, on a number line from 1 to 2, and the bet's wall above 1. */
export const BaseDial: React.FC<AnimProps & BaseDialProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  if (p.mode === 'perfriend') return <PerFriendView s={s.pf} es={p.lang === 'es'} vertical={p.vertical} />;
  const es = p.lang === 'es';
  const chainO = 1 - s.chainOut;
  const recO = 1 - s.recordsOut;
  const rowsO = 1 - s.rowsOut;
  const wallO = 1 - s.wallGone;
  const px = xOf(s.pin);
  const ticks = Array.from({ length: 11 }, (_, i) => 1 + i / 10);
  return (
    <LandStage vertical={p.vertical}>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        {/* factor: the work above each friend, one fixed factor taller than the last. */}
        {chainO > 0
          ? BARS.map((h, i) => {
              const x = 260 + i * 270;
              const on = s.chain[i];
              return (
                <g key={i} opacity={on * chainO}>
                  <rect x={x - 60} y={520 - h * on} width={120} height={h * on} rx={10} fill={alpha(C.accent, 0.55)} stroke={C.accentText} strokeWidth={3} />
                </g>
              );
            })
          : null}
        {/* The number line of the base. */}
        <g opacity={s.line > 0 ? 1 : 0}>
          <line x1={xOf(1)} y1={LINE_Y} x2={xOf(1) + (xOf(2) - xOf(1)) * s.line} y2={LINE_Y} stroke={alpha(C.muted, 0.8)} strokeWidth={5} strokeLinecap="round" />
          {ticks.map((v, i) =>
            (v - 1) <= s.line + 1e-6 ? (
              <line key={i} x1={xOf(v)} y1={LINE_Y - (i % 5 === 0 ? 16 : 9)} x2={xOf(v)} y2={LINE_Y + (i % 5 === 0 ? 16 : 9)} stroke={alpha(C.muted, 0.8)} strokeWidth={3} />
            ) : null,
          )}
        </g>
        {/* "Nobody got near 1": the stretch from 1 to the best base, hatched. */}
        <defs>
          <pattern id="bd-hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={14} stroke={alpha(C.muted, 0.5)} strokeWidth={4} />
          </pattern>
        </defs>
        <rect x={xOf(1)} y={LINE_Y - 22} width={(xOf(1.308) - xOf(1)) * s.near1} height={44} fill="url(#bd-hatch)" opacity={s.near1 * (1 - s.wallGone * 0)} />
        {/* The records: a leader from each to its label. */}
        {RECORDS.map((r, i) => {
          const y = 128 + i * 58;
          return (
            <g key={r.v} opacity={s.records[i] * recO}>
              <line x1={xOf(r.v)} y1={LINE_Y - 34} x2={xOf(r.v)} y2={y + 10} stroke={alpha(C.accentText, 0.6)} strokeWidth={2} />
              <line x1={xOf(r.v)} y1={y + 10} x2={640} y2={y + 10} stroke={alpha(C.accentText, 0.6)} strokeWidth={2} />
            </g>
          );
        })}
        {/* The brace between 1.308 and 2. */}
        {s.brace > 0 ? (
          <path
            d={`M ${xOf(1.308)} ${LINE_Y + 66} q 0 18 18 18 L ${(xOf(1.308) + xOf(2)) / 2 - 18} ${LINE_Y + 84} q 18 0 18 18 q 0 -18 18 -18 L ${xOf(2) - 18} ${LINE_Y + 84} q 18 0 18 -18`}
            fill="none"
            stroke={alpha(C.muted, 0.9)}
            strokeWidth={4}
            opacity={s.brace * rowsO}
          />
        ) : null}
        {/* The wall of the bet, brick by brick from the line up; it comes apart in nofloor. */}
        {s.wall > 0
          ? Array.from({ length: 6 }, (_, i) => {
              const on = Math.min(1, Math.max(0, s.wall * 6 - i));
              const fall = s.wallGone * (40 + i * 30);
              return (
                <rect
                  key={i}
                  x={xOf(WALL) - 26 + (i % 2) * 6 - 3}
                  y={LINE_Y - 27 * (i + 1) + fall}
                  width={52}
                  height={27}
                  rx={3}
                  fill={alpha(AMBER, 0.85)}
                  stroke={C.bg0}
                  strokeWidth={2}
                  opacity={on * wallO}
                  transform={`rotate(${s.wallGone * (i % 2 ? 20 : -16)} ${xOf(WALL)} ${LINE_Y - 28 * i})`}
                />
              );
            })
          : null}
        {/* Where the marker has been on its way towards 1. */}
        {s.trail.map((v, i) => (
          <circle key={i} cx={xOf(v)} cy={LINE_Y} r={9} fill={alpha(C.accentText, 0.45)} />
        ))}
        {/* The marker. */}
        {s.pinOn > 0 ? (
          <g opacity={s.pinOn} transform={`translate(${px} ${LINE_Y})`}>
            <path d="M -20 -54 L 20 -54 L 0 -18 Z" fill={C.accentText} />
            <circle cx={0} cy={0} r={12} fill={C.accentText} />
          </g>
        ) : null}
      </svg>
      {/* factor: who joins, and what each costs. */}
      {chainO > 0
        ? BARS.map((_, i) => {
            const x = 260 + i * 270;
            const on = s.chain[i];
            const name = FRIENDS[i];
            return (
              <React.Fragment key={i}>
                <div style={{ position: 'absolute', left: x - 50, top: 540, width: 100, height: 100, borderRadius: 50, overflow: 'hidden', border: `4px solid ${C.accentText}`, background: C.card, opacity: on * chainO, transform: `translateY(${(1 - on) * 30}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, color: C.muted }}>
                  {name ? <Img src={staticFile(`friends/friend-${name.toLowerCase()}.png`)} style={{ width: '115%', height: '115%', objectFit: 'cover', objectPosition: 'center 20%' }} /> : '+1'}
                </div>
                {i > 0 ? (
                  <div style={{ position: 'absolute', left: x - 135 - 70, top: 568, width: 140, textAlign: 'center', fontSize: 34, fontWeight: 800, opacity: on * chainO, ...(s.chainAccent > 0.5 ? gradientText : { color: C.muted }) }}>
                    × {es ? 'base' : 'base'}
                  </div>
                ) : null}
              </React.Fragment>
            );
          })
        : null}
      {/* Line labels. */}
      <div style={{ position: 'absolute', left: xOf(1) - 30, width: 60, top: LINE_Y + 24, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.text, opacity: s.line > 0 ? 1 : 0 }}>1</div>
      <div style={{ position: 'absolute', left: xOf(2) - 30, width: 60, top: LINE_Y + 24, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.text, opacity: s.line >= 1 ? 1 : 0 }}>2</div>
      <div style={{ position: 'absolute', left: xOf(2) - 420, width: 440, top: 222, textAlign: 'right', opacity: s.tryLabel * recO, fontSize: 36, fontWeight: 700, color: C.text }}>
        2ⁿ <span style={{ color: C.muted, fontWeight: 600 }}>{es ? '· probar todas las listas' : '· try every list'}</span>
      </div>
      {RECORDS.map((r, i) => (
        <div key={r.v} style={{ position: 'absolute', left: 652, top: 128 + i * 58 - 12, opacity: s.records[i] * recO, fontSize: 34, fontWeight: 700, color: i === 2 ? C.text : C.muted, whiteSpace: 'nowrap' }}>
          <span style={i === 2 ? gradientText : { color: C.text }}>{r.v.toFixed(3)}ⁿ</span> · {r.label}
        </div>
      ))}
      {/* digits: the brace, and the two numbers written out for 100 friends. */}
      <div style={{ position: 'absolute', left: (xOf(1.308) + xOf(2)) / 2 - 200, width: 400, top: LINE_Y + 104, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: s.brace * rowsO }}>
        {es ? 'parece poco…' : 'sounds small…'}
      </div>
      {ROWS.map((r, i) => {
        const shown = Math.round(r.digits.length * s.rows[i]);
        return (
          <div key={r.base} style={{ position: 'absolute', left: 60, top: 505 + i * 85, width: 1500, opacity: (s.rows[i] > 0 ? 1 : 0) * rowsO, display: 'flex', alignItems: 'baseline', gap: 22, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 36, fontWeight: 800, color: i === 0 ? C.accentText : C.text, fontFamily: MONO }}>
              {r.base}¹⁰⁰ =
            </span>
            <span style={{ fontSize: 36, fontWeight: 700, color: C.text, fontFamily: MONO }}>{r.digits.slice(0, shown)}</span>
            <span style={{ fontSize: 32, fontWeight: 800, color: i === 0 ? C.accentText : AMBER, opacity: s.rows[i] >= 1 ? 1 : 0 }}>
              {r.count} {es ? 'cifras' : 'digits'}
            </span>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 250, width: 500, opacity: s.near1Label, fontSize: 34, fontWeight: 700, color: C.muted }}>
        {es ? 'nadie se acercó al 1' : 'nobody got near 1'}
      </div>
      {/* eth1999: the bet and who made it. */}
      <div style={{ position: 'absolute', left: 60, top: 30, opacity: Math.max(s.year, s.names) * (1 - s.notOne), display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: s.year, fontSize: 52, fontWeight: 900, ...gradientText }}>1999</span>
        <span style={{ opacity: s.names, fontSize: 36, fontWeight: 700, color: C.text }}>Russell Impagliazzo & Ramamohan Paturi</span>
      </div>
      <div style={{ position: 'absolute', left: xOf(WALL) - 120, top: 118, width: 640, opacity: s.wallLabel * wallO, fontSize: 36, fontWeight: 800, color: AMBER, whiteSpace: 'nowrap' }}>
        {es ? 'la apuesta (ETH): un suelo por encima de 1' : 'the bet (ETH): a floor somewhere above 1'}
      </div>
      <div style={{ position: 'absolute', left: xOf(WALL) + 110, top: 190, opacity: s.never, fontSize: 46, fontWeight: 900, ...gradientText, whiteSpace: 'nowrap' }}>
        {es ? 'nunca hasta 1' : 'never to 1'}
      </div>
      <div style={{ position: 'absolute', left: xOf(WALL) + 110, top: 248, opacity: s.multiplier, fontSize: 30, fontWeight: 600, color: C.muted, whiteSpace: 'nowrap' }}>
        {es ? 'cada amigo de más: siempre algún factor fijo por encima de 1' : 'every extra friend: always some fixed factor above 1'}
      </div>
      {/* nofloor. */}
      <div style={{ position: 'absolute', left: xOf(1) - 100, width: 400, top: LINE_Y + 78, opacity: s.notOne, fontSize: 32, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>
        {es ? 'no hace falta llegar a 1' : 'no need to reach 1'}
      </div>
      <div style={{ position: 'absolute', left: 560, top: 150, opacity: s.noFloor, transform: `translateY(${(1 - s.noFloor) * 14}px)`, whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 64, fontWeight: 900, ...gradientText }}>{es ? 'una base sin suelo' : 'a base with no floor'}</div>
        <div style={{ fontSize: 32, fontWeight: 600, color: C.muted, marginTop: 6, opacity: s.noFloorSub }}>{es ? 'sigue bajando hacia 1 según crece la cena' : 'it keeps sliding towards 1 as the dinner grows'}</div>
      </div>
    </LandStage>
  );
};

const TOP_Y = 250;
const BOT_Y = 520;

/** One ruler from 1 to 2 with its marker and value, title above the left end. */
const Ruler: React.FC<{ y: number; pin: number; title: string; on: number }> = ({ y, pin, title, on }) => {
  const ticks = Array.from({ length: 11 }, (_, i) => 1 + i / 10);
  return (
    <g opacity={on}>
      {/* Title above the right end: the left end is where the floor and the needles end up. */}
      <text x={xOf(2)} y={y - 92} fontSize={38} fontWeight={800} fill={C.text} textAnchor="end">{title}</text>
      <line x1={xOf(1)} y1={y} x2={xOf(2)} y2={y} stroke={alpha(C.muted, 0.8)} strokeWidth={5} strokeLinecap="round" />
      {ticks.map((v, i) => (
        <line key={i} x1={xOf(v)} y1={y - (i % 5 === 0 ? 16 : 9)} x2={xOf(v)} y2={y + (i % 5 === 0 ? 16 : 9)} stroke={alpha(C.muted, 0.8)} strokeWidth={3} />
      ))}
      <text x={xOf(1)} y={y + 60} fontSize={38} fontWeight={800} fill={C.text} textAnchor="middle">1</text>
      <text x={xOf(2)} y={y + 60} fontSize={38} fontWeight={800} fill={C.text} textAnchor="middle">2</text>
      <g transform={`translate(${xOf(pin)} ${y})`}>
        <path d="M -20 -54 L 20 -54 L 0 -18 Z" fill={C.accentText} />
        <circle cx={0} cy={0} r={12} fill={C.accentText} />
      </g>
      {/* The value sits above the floor's bricks, so the needle pressing on the floor stays readable. */}
      <text x={xOf(pin)} y={y - 92} fontSize={30} fontWeight={800} fill={C.accentText} textAnchor="middle" fontFamily={MONO}>{/* Never "1.000": the base tends to 1, it never reaches it. */ pin < 1.01 ? '→ 1' : pin.toFixed(3)}</text>
    </g>
  );
};

/** perfriend: the base per bit and the base per friend, stacked, sliding to 1 together. */
const PerFriendView: React.FC<{ s: PerFriend; es: boolean; vertical: boolean }> = ({ s, es, vertical }) => {
  const floorO = 1 - s.floorGone;
  return (
    <LandStage vertical={vertical}>
      <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0 }}>
        <Ruler y={TOP_Y} pin={s.bitPin} title={es ? 'base por bit' : 'base per bit'} on={s.on} />
        <Ruler y={BOT_Y} pin={s.friendPin} title={es ? 'base por amigo' : 'base per friend'} on={s.on} />
        {/* The bet's floor on the per-friend ruler; it comes apart on "no floor". */}
        {Array.from({ length: 3 }, (_, i) => {
          const fall = s.floorGone * (40 + i * 30);
          return (
            <rect
              key={i}
              x={xOf(WALL) - 26 + (i % 2) * 6 - 3}
              y={BOT_Y - 27 * (i + 1) + fall}
              width={52}
              height={27}
              rx={3}
              fill={alpha(AMBER, 0.85)}
              stroke={C.bg0}
              strokeWidth={2}
              opacity={s.on * floorO}
              transform={`rotate(${s.floorGone * (i % 2 ? 20 : -16)} ${xOf(WALL)} ${BOT_Y - 28 * i})`}
            />
          );
        })}
        {/* "bits ∝ friends": a link from one ruler to the other. */}
        <g opacity={s.link}>
          <line x1={1530} y1={TOP_Y + 10} x2={1530} y2={BOT_Y - 10} stroke={C.accentText} strokeWidth={4} strokeDasharray="10 8" />
          <path d={`M 1516 ${TOP_Y + 28} L 1530 ${TOP_Y + 8} L 1544 ${TOP_Y + 28}`} fill="none" stroke={C.accentText} strokeWidth={4} />
          <path d={`M 1516 ${BOT_Y - 28} L 1530 ${BOT_Y - 8} L 1544 ${BOT_Y - 28}`} fill="none" stroke={C.accentText} strokeWidth={4} />
        </g>
      </svg>
      {/* In the empty middle between the rulers, clear of the right-hand titles. */}
      <div style={{ position: 'absolute', left: 500, width: 600, textAlign: 'center', top: (TOP_Y + BOT_Y) / 2 - 22, opacity: s.link, fontSize: 36, fontWeight: 800, color: C.accentText, whiteSpace: 'nowrap' }}>
        {es ? 'bits al paso de los amigos' : 'bits in step with friends'}
      </div>
      {/* Under the ruler, clear of the needle's value above it. */}
      <div style={{ position: 'absolute', left: xOf(WALL) - 40, top: BOT_Y + 26, opacity: s.on * floorO, fontSize: 28, fontWeight: 700, color: AMBER, whiteSpace: 'nowrap' }}>
        {es ? 'el suelo de la apuesta' : "the bet's floor"}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 4, textAlign: 'center', opacity: s.noFloor, transform: `translateY(${(1 - s.noFloor) * 14}px)` }}>
        <span style={{ fontSize: 56, fontWeight: 900, ...gradientText }}>{es ? 'una base sin suelo' : 'a base with no floor'}</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: BOT_Y + 92, display: 'flex', justifyContent: 'center', opacity: s.chip }}>
        <div style={{ padding: '10px 26px', borderRadius: 30, border: `3px solid ${alpha(C.accentText, 0.6)}`, background: alpha(C.card, 0.9), fontSize: 32, fontWeight: 700, color: C.text, whiteSpace: 'nowrap' }}>
          {es ? 'un doceavo por nivel · de la tabla de los octoniones' : "one twelfth per level · from the octonions' table"}
        </div>
      </div>
    </LandStage>
  );
};
