import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { COLS, LANDINGS, ROWS, SERIES, WIN, frameState, type C4GameProps } from './C4Game.state.ts';
import { Stage, stageOf } from './Stage.tsx';
import { clamp01 } from './steps.ts';

export { frameState };
export type { C4GameProps };

const TEAL = '#2dd4bf';
const AMBER = '#f59e0b';
const PAPER = '#f5efe0';
const INK = '#1a1a24';
const BOARD = '#283044';
const HOLE = '#12121a';

// Vertical layout, in stage pixels (960 x 1090). Landscape fits it into its stage (see below).
const W = 960;
const CELL = 96;
const BX = (W - COLS * CELL) / 2;
const BY = 376;
const R = 38;

// Opus is clearly the big one (~1.9x Haiku's visible height), both fully in frame.
const OPUS = { x: 0, y: -14, size: 270 };
const HAIKU_HOME = { x: 820, y: 50, size: 140 };
const HAIKU_FOCUS = { x: 380, y: 420, size: 200 };
const PAGE = { x: 20, y: 420, w: 340, h: 540 };
const SHEET = { x: 600, y: 420, w: 340, h: 540 };
const DOCK = { x: 368, y: 34, s: 0.4 };
const CHIP = { x: 492, y: 160, size: 120 };
const CHIP_TRICK = { x: 400, y: 640, size: 170 };
/** Where Haiku holds its chip before plugging it in. */
const CHIP_HAND = { x: 812, y: 120, size: 56 };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const cx = (c: number, cell = CELL, x0 = BX) => x0 + c * cell + cell / 2;
const cy = (r: number, cell = CELL, y0 = BY) => y0 + r * cell + cell / 2;
const isWin = (r: number, c: number) => WIN.some(([a, b]) => a === r && b === c);

/** A board with the first `placed` plies on it, one disc falling, and the winning four lit. */
const Board: React.FC<{
  x0: number;
  y0: number;
  cell: number;
  placed: number;
  dropPly: number;
  dropP: number;
  win: number;
  extra?: { r: number; c: number; side: 'opus' | 'haiku' }[];
}> = ({ x0, y0, cell, placed, dropPly, dropP, win, extra = [] }) => {
  const r = cell * (R / CELL);
  const pad = cell * 0.14;
  const on = new Map<string, 'opus' | 'haiku'>();
  LANDINGS.slice(0, placed).forEach((d) => on.set(`${d.r},${d.c}`, d.side));
  extra.forEach((d) => on.set(`${d.r},${d.c}`, d.side));
  const falling = dropPly >= 0 ? LANDINGS[dropPly] : null;
  const fallY = falling ? lerp(y0 - cell * 0.9, cy(falling.r, cell, y0), dropP * dropP) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x0 - pad, top: y0 - pad, width: COLS * cell + 2 * pad, height: ROWS * cell + 2 * pad, borderRadius: cell * 0.22, background: BOARD, boxShadow: '0 10px 30px rgba(0,0,0,0.45)' }} />
      {Array.from({ length: ROWS * COLS }, (_, i) => {
        const rr = Math.floor(i / COLS);
        const c = i % COLS;
        const side = on.get(`${rr},${c}`);
        const lit = win > 0 && isWin(rr, c);
        const fill = side === 'opus' ? AMBER : side === 'haiku' ? TEAL : HOLE;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cx(c, cell, x0) - r,
              top: cy(rr, cell, y0) - r,
              width: 2 * r,
              height: 2 * r,
              borderRadius: '50%',
              background: fill,
              opacity: win > 0 && side && !lit ? 1 - 0.45 * win : 1,
              boxShadow: lit ? `0 0 0 ${cell * 0.06 * win}px #f8fafc, 0 0 ${cell * 0.4 * win}px ${alpha(TEAL, 0.9 * win)}` : side ? 'inset 0 -4px 0 rgba(0,0,0,0.18)' : 'inset 0 4px 8px rgba(0,0,0,0.6)',
            }}
          />
        );
      })}
      {falling && (
        <div
          style={{
            position: 'absolute',
            left: cx(falling.c, cell, x0) - r,
            top: fallY - r,
            width: 2 * r,
            height: 2 * r,
            borderRadius: '50%',
            background: falling.side === 'opus' ? AMBER : TEAL,
            boxShadow: '0 6px 14px rgba(0,0,0,0.4)',
          }}
        />
      )}
    </>
  );
};

const Sticker: React.FC<{ text: string; color: string; x: number; y: number; size: number; opacity: number }> = ({ text, color, x, y, size, opacity }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `rotate(-7deg) scale(${0.8 + 0.2 * opacity})`,
      opacity,
      background: PAPER,
      color: INK,
      border: `5px solid ${color}`,
      borderRadius: 14,
      padding: '6px 18px',
      fontSize: size,
      fontWeight: 800,
      whiteSpace: 'nowrap',
      boxShadow: '0 8px 18px rgba(0,0,0,0.45)',
    }}
  >
    {text}
  </div>
);

const SHEET_LINES = ['legal moves', 'what each move does', 'who has won'];

export const C4Game: React.FC<AnimProps & C4GameProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const box = stageOf(p.vertical);
  // Drawn for the vertical stage; landscape fits it into its own stage (stopgap, vertical-first reel).
  const k = Math.min(box.w / W, box.h / 1090);
  const haiku = {
    // L-shaped path: sideways first on the way in, up first on the way home, so the
    // robot never cuts diagonally across the board, the sheet or the header label.
    x: lerp(HAIKU_HOME.x, HAIKU_FOCUS.x, clamp01(s.haikuFocus * 1.6)),
    y: lerp(HAIKU_HOME.y, HAIKU_FOCUS.y, clamp01(s.haikuFocus * 1.6 - 0.6)),
    size: lerp(HAIKU_HOME.size, HAIKU_FOCUS.size, s.haikuFocus),
  };
  // L-shaped dock path (shrink and slide sideways first, then up), clear of the giant's head.
  const sheetX = lerp(SHEET.x, DOCK.x, clamp01(s.sheetDock * 1.6));
  const sheetY = lerp(SHEET.y, DOCK.y, clamp01(s.sheetDock * 1.6 - 0.6));
  const sheetS = lerp(1, DOCK.s, clamp01(s.sheetDock * 1.6));
  // The chip: carried from Haiku's hand to its docked sheet (search), or by the big sheet (trick).
  const docked = { x: lerp(CHIP_HAND.x, CHIP.x, s.chipPlug), y: lerp(CHIP_HAND.y, CHIP.y, s.chipPlug), size: lerp(CHIP_HAND.size, CHIP.size, s.chipPlug) };
  const chip = { x: lerp(docked.x, CHIP_TRICK.x, s.chipTrick), y: lerp(docked.y, CHIP_TRICK.y, s.chipTrick), size: lerp(docked.size, CHIP_TRICK.size, s.chipTrick) };
  const target = s.dropPly >= 0 ? LANDINGS[s.dropPly] : null;
  const mini = { cell: 46, x0: 34, y0: 470 };
  return (
    <Stage vertical={p.vertical} fill>
      <div style={{ position: 'absolute', left: (box.w - W * k) / 2, top: 0, width: W, height: 1090, transform: `scale(${k})`, transformOrigin: 'top left' }}>
        {/* THE BOARD */}
        <div style={{ position: 'absolute', inset: 0, opacity: s.boardOpacity }}>
          <Board x0={BX} y0={BY} cell={CELL} placed={s.placed} dropPly={s.dropPly} dropP={s.dropP} win={s.winGlow} />
        </div>

        {/* Futures the search tries: faint boards fanning out of the chip */}
        {s.futures.map((o, i) => {
          if (o <= 0) return null;
          // A 3 x 3 grid over the board; each future flies out of the chip to its place.
          const col = i % 3;
          const row = Math.floor(i / 3);
          const tx = 150 + col * 236;
          const ty = 430 + row * 190;
          const sx = CHIP.x + CHIP.size / 2 - 80;
          const sy = CHIP.y + CHIP.size / 2 - 70;
          const e = 1 - (1 - Math.min(1, o * 1.2)) ** 3;
          const fx = lerp(sx, tx, e);
          const fy = lerp(sy, ty, e);
          const extra = [
            { r: [1, 2, 3, 4, 1, 2, 4, 3, 2][i], c: [0, 1, 4, 5, 6, 0, 6, 1, 5][i], side: 'haiku' as const },
            { r: [3, 1, 2, 0, 3, 1, 3, 2, 4][i], c: [5, 6, 1, 3, 4, 3, 5, 6, 0][i], side: 'opus' as const },
          ].filter((d) => !LANDINGS.slice(0, 15).some((l) => l.r === d.r && l.c === d.c));
          return (
            <div key={i} style={{ position: 'absolute', left: fx, top: fy, opacity: 0.9 * o, width: 156, height: 136, transform: `scale(${0.5 + 0.5 * o})`, background: 'rgba(10,10,15,0.85)', borderRadius: 12, border: `2px solid ${alpha(TEAL, 0.5)}` }}>
              <Board x0={8} y0={8} cell={20} placed={15} dropPly={-1} dropP={0} win={0} extra={extra} />
            </div>
          );
        })}

        {/* The rules page Haiku reads */}
        {s.pageOpacity > 0 && (
          <div style={{ position: 'absolute', left: PAGE.x, top: PAGE.y + (1 - s.pageOpacity) * 40, width: PAGE.w, height: PAGE.h, opacity: s.pageOpacity, background: PAPER, borderRadius: 14, padding: '26px 26px', boxSizing: 'border-box', color: INK, boxShadow: '0 10px 24px rgba(0,0,0,0.4)' }}>
            <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 14 }}>Connect Four</div>
            <div style={{ fontSize: 23, lineHeight: 1.4, color: '#3b3f4e' }}>
              Two players take turns dropping a disc into one of seven columns. The disc falls to the lowest empty space. A full column can't be played. Four in a row, across, down or diagonally, wins. A full board is a draw.
            </div>
          </div>
        )}
        {s.arrowDraw > 0 && (
          <div style={{ position: 'absolute', left: 368, top: 690, width: 224 * s.arrowDraw, height: 8, borderRadius: 4, background: alpha(C.muted, 0.8) }}>
            {s.arrowDraw > 0.95 && <div style={{ position: 'absolute', right: -6, top: -14, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', borderLeft: `26px solid ${alpha(C.muted, 0.8)}` }} />}
          </div>
        )}

        {/* Haiku's sheet: the short program */}
        {s.sheetOpacity > 0 && (
          <div style={{ position: 'absolute', left: sheetX, top: sheetY, width: SHEET.w, height: SHEET.h, transform: `scale(${sheetS})`, transformOrigin: 'top left', opacity: s.sheetOpacity }}>
            <div style={{ position: 'absolute', inset: 0, background: PAPER, borderRadius: 14, border: `6px solid ${TEAL}`, boxShadow: '0 10px 24px rgba(0,0,0,0.4)' }} />
            <div style={{ position: 'absolute', left: 28, top: 26, fontSize: 30, fontWeight: 800, color: INK }}>Haiku's program</div>
            {SHEET_LINES.map((txt, i) => (
              <div key={txt} style={{ position: 'absolute', left: 28, right: 20, top: 110 + i * 140, display: 'flex', alignItems: 'flex-start', gap: 16, opacity: s.sheetLines[i] }}>
                <div style={{ flex: '0 0 auto', width: 48, height: 48, borderRadius: 10, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: TEAL, lineHeight: 1 }}>
                  <span style={{ opacity: s.sheetTicks[i], transform: `scale(${0.4 + 0.6 * s.sheetTicks[i]})` }}>✓</span>
                </div>
                <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.15, color: INK, clipPath: `inset(0 ${(1 - s.sheetLines[i]) * 100}% 0 0)` }}>{txt}</div>
              </div>
            ))}
          </div>
        )}

        {/* Trick: the chip replays the game on a small board */}
        {s.miniOpacity > 0 && (
          <div style={{ position: 'absolute', inset: 0, opacity: s.miniOpacity }}>
            <Board x0={mini.x0} y0={mini.y0} cell={mini.cell} placed={s.miniPlaced} dropPly={s.miniDropPly} dropP={s.miniDropP} win={s.miniWin} />
          </div>
        )}

        {/* The bonus: receipts per win, no figures */}
        {s.receiptsOpacity > 0 && (
          <div style={{ position: 'absolute', inset: 0, opacity: s.receiptsOpacity }}>
            <div style={{ position: 'absolute', left: 30, top: 390, fontSize: 28, fontWeight: 800, color: AMBER, whiteSpace: 'nowrap' }}>Opus, per win</div>
            <div style={{ position: 'absolute', left: 52, top: 450, width: 206, height: 640 * s.longReceipt, background: PAPER, borderRadius: '6px 6px 0 0', overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to bottom, black 85%, transparent)', maskImage: 'linear-gradient(to bottom, black 85%, transparent)' }}>
              {Array.from({ length: 26 }, (_, i) => (
                <div key={i} style={{ position: 'absolute', left: 18, right: 18 + ((i * 37) % 50), top: 22 + i * 26, height: 6, borderRadius: 3, background: alpha('#64748b', 0.55) }} />
              ))}
            </div>
            <div style={{ position: 'absolute', left: 40, top: 430, width: 230, height: 30, borderRadius: 10, background: '#2a2a36', border: `4px solid ${AMBER}` }} />
            <div style={{ position: 'absolute', right: 0, top: 390, fontSize: 28, fontWeight: 800, color: TEAL, whiteSpace: 'nowrap' }}>Haiku's team, per win</div>
            <div style={{ position: 'absolute', left: 772, top: 450, width: 150, height: 56 * s.tinyReceipt, background: PAPER, borderRadius: '0 0 6px 6px', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 16, right: 30, top: 22, height: 6, borderRadius: 3, background: alpha('#64748b', 0.55) }} />
            </div>
            <div style={{ position: 'absolute', left: 760, top: 430, width: 174, height: 30, borderRadius: 10, background: '#2a2a36', border: `4px solid ${TEAL}` }} />
            <div style={{ position: 'absolute', left: 300, right: 20, top: 600, opacity: s.cheaperOpacity, textAlign: 'right', fontSize: 74, fontWeight: 800, lineHeight: 1.08, color: TEAL, transform: `translateY(${(1 - s.cheaperOpacity) * 20}px)` }}>
              thousands of times cheaper per win
            </div>
          </div>
        )}
        <Sticker text="+ bonus" color={AMBER} x={340} y={250} size={58} opacity={s.bonusOpacity} />

        {/* Header: the two players, and under each its WINS counter (moves only when a game is won) */}
        <div style={{ position: 'absolute', inset: 0, opacity: s.headerDim }}>
          {(['robot-amber', 'robot-amber-stunned'] as const).map((img, i) => (
            <Img
              key={img}
              src={staticFile(`cast/${img}.png`)}
              style={{ position: 'absolute', left: OPUS.x + s.lean * 34, top: OPUS.y - s.lean * 14, width: OPUS.size, height: OPUS.size, transform: `rotate(${s.lean * 12}deg)`, transformOrigin: '50% 100%', opacity: i === 0 ? 1 : s.stun }}
            />
          ))}
          <div style={{ position: 'absolute', left: 14, top: 250, fontSize: 36, fontWeight: 800, color: C.text }}>Opus</div>
          <div style={{ position: 'absolute', left: 14, top: 294, display: 'flex', alignItems: 'baseline', gap: 12, opacity: s.winsOpacity }}>
            <span style={{ fontSize: 64, fontWeight: 800, color: AMBER, display: 'inline-block' }}>{s.opusWins}</span>
            <span style={{ fontSize: 26, fontWeight: 600, color: C.muted }}>wins</span>
          </div>
          <div style={{ position: 'absolute', right: 0, top: 196, textAlign: 'right', fontSize: 30, lineHeight: 1.15, fontWeight: 800, color: C.text, opacity: s.labelFull }}>
            Haiku's rules
            <br />+ search
          </div>
          <div style={{ position: 'absolute', right: 0, top: 230, textAlign: 'right', fontSize: 36, fontWeight: 800, color: C.text, opacity: 1 - s.labelFull }}>Haiku</div>
          <div style={{ position: 'absolute', right: 0, top: 278, display: 'flex', alignItems: 'baseline', gap: 12, opacity: s.winsOpacity }}>
            <span style={{ fontSize: 26, fontWeight: 600, color: C.muted }}>wins</span>
            <span style={{ fontSize: 64, fontWeight: 800, color: TEAL, display: 'inline-block', transform: `scale(${1 + 0.6 * s.winsPop})`, transformOrigin: 'right center', textShadow: s.winsPop > 0 ? `0 0 ${30 * s.winsPop}px ${TEAL}` : 'none' }}>{s.haikuWins}</span>
          </div>
        </div>
        <Img src={staticFile('cast/robot-teal.png')} style={{ position: 'absolute', left: haiku.x, top: haiku.y, width: haiku.size, height: haiku.size }} />
        {/* Haiku's own search chip, and its wire to the column it drops into  (drawn after Haiku so it comes out of his hand, not from behind him) */}
        {s.wireOpacity > 0 && target && (
          <svg width={W} height={1090} style={{ position: 'absolute', left: 0, top: 0, opacity: s.wireOpacity }}>
            <path d={`M ${chip.x + chip.size / 2} ${chip.y + chip.size * 0.8} Q ${cx(target.c)} ${chip.y + chip.size + 40} ${cx(target.c)} ${BY - 70}`} stroke={TEAL} strokeWidth={6} strokeDasharray="14 12" fill="none" />
          </svg>
        )}
        {s.chipOpacity > 0 && (
          <Img src={staticFile('cast/chip.png')} style={{ position: 'absolute', left: chip.x, top: chip.y, width: chip.size, height: chip.size, opacity: s.chipOpacity, filter: s.wireOpacity > 0.5 || (s.chipTrick > 0.5 && s.miniDropPly >= 0) ? `drop-shadow(0 0 18px ${TEAL})` : 'none' }} />
        )}


        {/* The series card: the 30 real results, one per finished game */}
        {s.cardOpacity > 0 && (
          <div style={{ position: 'absolute', left: 60, right: 60, top: 440, padding: '30px 30px 34px', borderRadius: 28, background: 'rgb(12,12,18)', border: `2px solid ${alpha(C.muted, 0.3)}`, opacity: s.cardOpacity, textAlign: 'center' }}>
            <div style={{ fontSize: 34, fontWeight: 700, color: C.muted }}>30 games</div>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, marginTop: 6 }}>
              <div style={{ width: 300 }}>
                <div style={{ fontSize: 140, fontWeight: 900, color: TEAL, lineHeight: 1, transform: `scale(${1 + 0.12 * s.cardPulse * (SERIES[s.cardGames - 1] === 'W' ? 1 : 0)})` }}>{s.cardHaiku}</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: TEAL, marginTop: 6 }}>Haiku</div>
              </div>
              <div style={{ fontSize: 90, fontWeight: 800, color: C.muted, lineHeight: 1, marginBottom: 50 }}>–</div>
              <div style={{ width: 300 }}>
                <div style={{ fontSize: 140, fontWeight: 900, color: AMBER, lineHeight: 1, transform: `scale(${1 + 0.12 * s.cardPulse * (SERIES[s.cardGames - 1] === 'L' ? 1 : 0)})` }}>{s.cardOpus}</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: AMBER, marginTop: 6 }}>Opus</div>
              </div>
            </div>
            {/* One pip per game, in order: teal = Haiku won, amber = Opus won, grey = draw */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(15, 1fr)', gap: 10, margin: '24px 10px 0' }}>
              {SERIES.map((r, i) => {
                const on = i < s.cardGames;
                const fresh = on && i === s.cardGames - 1 ? s.cardPulse : 0;
                const col = r === 'W' ? TEAL : r === 'L' ? AMBER : '#94a3b8';
                return <div key={i} style={{ height: 34, borderRadius: 17, background: on ? col : alpha(C.muted, 0.15), transform: `scale(${1 + 0.35 * fresh})`, boxShadow: fresh > 0 ? `0 0 ${16 * fresh}px ${col}` : 'none' }} />;
              })}
            </div>
            <div style={{ fontSize: 30, fontWeight: 600, color: C.muted, marginTop: 16, opacity: s.cardDraws ? 1 : 0 }}>1 draw</div>
          </div>
        )}
      </div>
    </Stage>
  );
};
