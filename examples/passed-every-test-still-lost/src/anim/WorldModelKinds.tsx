// Three ways an AI gets a world model: chapter 1 (rows 10-14). See WorldModelKinds.state.ts for
// the modes and steps. Laid out for landscape (1920x1080): three tiles side by side fill the
// stage; the vertical cut fits the same drawing into its stage.
// Art: public/kinds/world-strip.png (a side-scrolling little world, cropped into film frames),
// public/kinds/head.png (a lilac robot head whose glass dome holds the board), and the kitchen
// notebook (public/kitchen/notebook.png). Everything else is drawn here.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import { KIND_CHIPS, KIND_HEADERS, frameState, type WorldModelKindsProps, type WorldModelKindsState } from './WorldModelKinds.state.ts';

export { frameState };
export type { WorldModelKindsProps };

const TILE = { x0: 160, y: 146, w: 500, h: 668, gap: 50 };
const tileX = (i: number) => TILE.x0 + i * (TILE.w + TILE.gap);
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const INK = '#1e1b4b';

const ART = ['kinds/world-strip.png', 'kinds/head.png', 'kitchen/notebook.png'];

/** SVG <image> is not awaited by Remotion: hold the frame until the art is loaded and decoded. */
const useArtReady = () => {
  const [handle] = useState(() => delayRender('WorldModelKinds art'));
  useEffect(() => {
    let released = false;
    const release = () => {
      if (!released) {
        released = true;
        continueRender(handle);
      }
    };
    Promise.all(
      ART.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => (img.decode ? img.decode().catch(() => undefined) : Promise.resolve()).then(() => resolve());
            img.onerror = () => resolve();
            img.src = staticFile(src);
          }),
      ),
    ).then(release);
    return release;
  }, [handle]);
};

const easeInOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** A rounded source chip at the foot of a tile. */
const Chip: React.FC<{ cx: number; y: number; text: string; o: number }> = ({ cx, y, text, o }) => {
  if (o <= 0) return null;
  const fs = Math.min(23, (TILE.w - 90) / (text.length * 0.55));
  const w = text.length * fs * 0.55 + 44;
  return (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 10})`}>
      <rect x={cx - w / 2} y={y - 22} width={w} height={44} rx={22} fill={alpha(C.accent, 0.16)} stroke={alpha(C.accentText, 0.55)} strokeWidth={2} />
      <text x={cx} y={y + 8} textAnchor="middle" fontSize={fs} fontWeight={600} fill={C.accentText}>
        {text}
      </text>
    </g>
  );
};

const Cross: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.rose} stroke={alpha(C.bg0, 0.8)} strokeWidth={3} />
    <path d={`M ${-r * 0.4} ${-r * 0.4} L ${r * 0.4} ${r * 0.4} M ${r * 0.4} ${-r * 0.4} L ${-r * 0.4} ${r * 0.4}`} stroke={C.text} strokeWidth={r * 0.22} strokeLinecap="round" />
  </g>
);

// ---- tile 1: the world in a film frame ------------------------------------------------------
const STRIP = { w: 2400, h: 800 };
const FRAME = { w: 420, h: 280 };
const STEPS = 3; // the frame moves on three times
const stripScale = FRAME.h / STRIP.h;
const MAX_OFF = STRIP.w * stripScale - FRAME.w;
/** Offset of the crop: each step slides in its first 55%, then holds. */
const offsetAt = (slide: number) => {
  const k = clamp(slide) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(k));
  const local = slide >= 1 ? 1 : easeInOut(clamp((k - i) / 0.55));
  return (MAX_OFF * (i + local)) / STEPS;
};

const WorldFrame: React.FC<{ cx: number; y: number; slide: number; o: number }> = ({ cx, y, slide, o }) => {
  const x = cx - FRAME.w / 2;
  const off = offsetAt(slide);
  const cur = slide >= 1 ? STEPS : Math.min(STEPS, Math.floor(clamp(slide) * STEPS + 0.45));
  const thumbW = 92;
  const thumbH = (thumbW * FRAME.h) / FRAME.w;
  const tY = y + FRAME.h + 64;
  const tGap = 14;
  const tX0 = cx - (4 * thumbW + 3 * tGap) / 2;
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="wmk-frame">
          <rect x={x} y={y} width={FRAME.w} height={FRAME.h} rx={6} />
        </clipPath>
        {[0, 1, 2, 3].map((i) => (
          <clipPath key={i} id={`wmk-thumb-${i}`}>
            <rect x={tX0 + i * (thumbW + tGap)} y={tY} width={thumbW} height={thumbH} rx={4} />
          </clipPath>
        ))}
      </defs>
      {/* film band with sprocket holes */}
      <rect x={x - 14} y={y - 34} width={FRAME.w + 28} height={FRAME.h + 68} rx={10} fill="#0b0b10" stroke={alpha(C.muted, 0.35)} strokeWidth={2} />
      {Array.from({ length: 12 }, (_, i) => {
        const hx = x + 6 + i * ((FRAME.w - 22) / 11) - ((off * 0.6) % ((FRAME.w - 22) / 11));
        return (
          <g key={i}>
            <rect x={hx} y={y - 25} width={16} height={14} rx={3} fill={alpha(C.muted, 0.45)} />
            <rect x={hx} y={y + FRAME.h + 11} width={16} height={14} rx={3} fill={alpha(C.muted, 0.45)} />
          </g>
        );
      })}
      <g clipPath="url(#wmk-frame)">
        <image href={staticFile('kinds/world-strip.png')} x={x - off} y={y} width={STRIP.w * stripScale} height={FRAME.h} preserveAspectRatio="none" />
      </g>
      <rect x={x} y={y} width={FRAME.w} height={FRAME.h} rx={6} fill="none" stroke={alpha(C.text, 0.85)} strokeWidth={3} />
      {/* the frames so far, and the next one still to predict */}
      {[0, 1, 2, 3].map((i) => {
        const tx = tX0 + i * (thumbW + tGap);
        const shown = i <= cur;
        const isNext = i === cur + 1;
        const isCur = i === cur;
        return (
          <g key={i}>
            {shown ? (
              <g clipPath={`url(#wmk-thumb-${i})`}>
                <image
                  href={staticFile('kinds/world-strip.png')}
                  x={tx - (MAX_OFF * i * (thumbW / FRAME.w)) / STEPS}
                  y={tY}
                  width={STRIP.w * stripScale * (thumbW / FRAME.w)}
                  height={thumbH}
                  preserveAspectRatio="none"
                  opacity={isCur ? 1 : 0.55}
                />
              </g>
            ) : (
              <g opacity={isNext ? 1 : 0.4}>
                <rect x={tx} y={tY} width={thumbW} height={thumbH} rx={4} fill={alpha(C.card, 0.9)} stroke={alpha(C.accentText, 0.7)} strokeWidth={2} strokeDasharray="6 5" />
                <text x={tx + thumbW / 2} y={tY + thumbH / 2 + 11} textAnchor="middle" fontSize={30} fontWeight={800} fill={alpha(C.accentText, 0.9)}>
                  ?
                </text>
              </g>
            )}
            <rect x={tx} y={tY} width={thumbW} height={thumbH} rx={4} fill="none" stroke={isCur ? C.gold : alpha(C.muted, 0.4)} strokeWidth={isCur ? 3 : 1.5} />
            {i < 3 && (
              <path d={`M ${tx + thumbW + 3} ${tY + thumbH / 2} l ${tGap - 6} 0`} stroke={alpha(C.muted, 0.7)} strokeWidth={2} markerEnd="" />
            )}
          </g>
        );
      })}
    </g>
  );
};

// ---- tile 2: moves into a head; a faint board forms in its dome -------------------------------
const HEAD_SIZE = 520; // head.png drawn at this size (1000 px source)
const DOME = { x: 462 / 1000, y: 402 / 1000, r: 222 / 1000 };
const MOVES = ['d3', 'c5', 'f6', 'f5', 'e6', 'e3', 'c3', 'd6', 'b4', 'c4', 'f4', 'e2'];
const TRAVEL = 4; // a token's trip, in token spacings
/** Othello discs in the order they are placed: [col, row, dark?] on a 6x6 board. */
const DISCS: [number, number, boolean][] = [
  [2, 2, false], [3, 3, false], [2, 3, true], [3, 2, true],
  [1, 2, true], [1, 1, false], [4, 3, true], [3, 4, false], [2, 4, true], [4, 1, false],
];

const HeadTile: React.FC<{ cx: number; y: number; s: WorldModelKindsState; o: number }> = ({ cx, y, s, o }) => {
  const hx = cx - HEAD_SIZE * 0.5 + 62;
  const hy = y - 4;
  const dc = { x: hx + DOME.x * HEAD_SIZE, y: hy + DOME.y * HEAD_SIZE };
  const dr = DOME.r * HEAD_SIZE;
  const side = dr * 1.22;
  const bx = dc.x - side / 2;
  const by = dc.y - side / 2;
  // the stream: moves while the board forms (row 12), scraps of text while it blurs (row 13)
  const N = MOVES.length;
  const src = { x: cx - 196, y: y + 440 };
  const along = (k: number) => {
    const e = easeInOut(clamp(k));
    const mx = (src.x + dc.x) / 2 - 40;
    const my = src.y - 30;
    const a = 1 - e;
    return { x: a * a * src.x + 2 * a * e * mx + e * e * (dc.x - dr * 0.35), y: a * a * src.y + 2 * a * e * my + e * e * (dc.y + dr * 0.2) };
  };
  const tokens = (u: number, scraps: boolean) =>
    MOVES.map((m, i) => {
      const k = (u - i) / TRAVEL;
      if (k <= 0 || k >= 1) return null;
      const p = along(k);
      const op = clamp(k * 5) * clamp((1 - k) * 4);
      return scraps ? (
        <g key={`s${i}`} opacity={op} transform={`translate(${p.x} ${p.y}) scale(${1 - 0.4 * k})`}>
          <rect x={-46} y={-20} width={92} height={40} rx={7} fill={alpha(C.muted, 0.22)} stroke={alpha(C.muted, 0.6)} strokeWidth={2} />
          <rect x={-34} y={-10} width={68} height={6} rx={3} fill={alpha(C.text, 0.7)} />
          <rect x={-34} y={3} width={44 + ((i * 13) % 20)} height={6} rx={3} fill={alpha(C.text, 0.5)} />
        </g>
      ) : (
        <g key={`m${i}`} opacity={op} transform={`translate(${p.x} ${p.y}) scale(${1 - 0.4 * k})`}>
          <rect x={-34} y={-22} width={68} height={44} rx={10} fill={alpha(C.accent, 0.3)} stroke={C.accentText} strokeWidth={2} />
          <text x={0} y={10} textAnchor="middle" fontSize={27} fontWeight={700} fontFamily={MONO} fill={C.text}>
            {m}
          </text>
        </g>
      );
    });
  const span = N - 1 + TRAVEL;
  const showMoves = s.mode === 'text';
  const showScraps = s.mode === 'blurry';
  const othello = 1 - s.blur;
  const discs = Math.round(s.board * DISCS.length);
  const faint = 0.25 + 0.45 * s.board;
  const sq6 = side / 6;
  const sq8 = side / 8;
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="wmk-dome">
          <circle cx={dc.x} cy={dc.y} r={dr - 4} />
        </clipPath>
      </defs>
      <image href={staticFile('kinds/head.png')} x={hx} y={hy} width={HEAD_SIZE} height={HEAD_SIZE} />
      <g clipPath="url(#wmk-dome)">
        {/* the Othello board it carries inside (faint) */}
        {s.board > 0 && othello > 0 && (
          <g opacity={faint * othello}>
            <rect x={bx} y={by} width={side} height={side} rx={6} fill={alpha('#15803d', 0.75)} />
            {Array.from({ length: 7 }, (_, i) => (
              <g key={i}>
                <line x1={bx + i * sq6} x2={bx + i * sq6} y1={by} y2={by + side} stroke={alpha('#052e16', 0.9)} strokeWidth={2} />
                <line y1={by + i * sq6} y2={by + i * sq6} x1={bx} x2={bx + side} stroke={alpha('#052e16', 0.9)} strokeWidth={2} />
              </g>
            ))}
            {DISCS.slice(0, discs).map(([c, r, dark], i) => (
              <circle key={i} cx={bx + (c + 0.5) * sq6} cy={by + (r + 0.5) * sq6} r={sq6 * 0.38} fill={dark ? '#111' : '#f1f5f9'} stroke={alpha('#000', 0.5)} strokeWidth={1.5} />
            ))}
          </g>
        )}
        {/* row 13: a chess board instead, blurry */}
        {s.blur > 0 && (
          <g opacity={0.75 * s.blur} style={{ filter: `blur(${(5 * s.blur).toFixed(2)}px)` }}>
            {Array.from({ length: 64 }, (_, i) => {
              const c = i % 8;
              const r = Math.floor(i / 8);
              return <rect key={i} x={bx + c * sq8} y={by + r * sq8} width={sq8 + 0.5} height={sq8 + 0.5} fill={(c + r) % 2 ? '#a16207' : '#fde68a'} />;
            })}
            {[[1, 6], [4, 6], [6, 1], [2, 1], [5, 4]].map(([c, r], i) => (
              <circle key={i} cx={bx + (c + 0.5) * sq8} cy={by + (r + 0.5) * sq8} r={sq8 * 0.34} fill={i < 2 ? '#f8fafc' : '#1f2937'} />
            ))}
          </g>
        )}
      </g>
      {showMoves && tokens(s.stream * span, false)}
      {showScraps && tokens(s.blur * span, true)}
      {s.cross > 0 && (
        <g>
          {s.flash > 0 && <circle cx={dc.x} cy={dc.y} r={dr * (0.5 + 0.45 * s.flash)} fill={alpha(C.rose, 0.25 * s.flash)} stroke={alpha(C.rose, 0.9 * s.flash)} strokeWidth={6} />}
          <Cross x={dc.x + dr * 0.18} y={dc.y - dr * 0.12} r={38 * (0.6 + 0.4 * s.cross) * (1 + 0.15 * s.flash)} o={s.cross} />
          <text x={dc.x + dr * 0.18} y={dc.y + dr * 0.42} textAnchor="middle" fontSize={26} fontWeight={800} fill={C.roseText} opacity={s.cross} stroke={alpha(C.bg0, 0.9)} strokeWidth={6} paintOrder="stroke">
            illegal
          </text>
        </g>
      )}
    </g>
  );
};

// ---- tile 3: the notebook, its exact lines -----------------------------------------------------
const NB = { w: 470, h: (470 * 600) / 800 };
const nbScale = NB.w / 800;
const RULES = ['moves(b)', 'next(b, m)', 'winner(b)'];

const NotebookTile: React.FC<{ cx: number; y: number; s: WorldModelKindsState; o: number }> = ({ cx, y, s, o }) => {
  const x = cx - NB.w / 2;
  const P = (ix: number, iy: number) => ({ x: x + ix * nbScale, y: y + iy * nbScale });
  // left page: an exact little board; right page: the rules, written in, each with a tick
  const board = P(120, 175);
  const bSide = 200 * nbScale;
  const sq = bSide / 5;
  const k = s.write * (RULES.length + 1); // first unit draws the board, then one per rule
  const boardP = clamp(k);
  return (
    <g opacity={o}>
      {s.light > 0 && <rect x={x - 6} y={y + 20} width={NB.w + 12} height={NB.h - 30} rx={30} fill={alpha(C.accent2, 0.35 * s.light)} style={{ filter: 'blur(24px)' }} />}
      <image href={staticFile('kitchen/notebook.png')} x={x} y={y} width={NB.w} height={NB.h} />
      <g transform={`rotate(-2 ${board.x} ${board.y})`}>
        {Array.from({ length: 25 }, (_, i) => {
          const c = i % 5;
          const r = Math.floor(i / 5);
          const on = clamp(boardP * 25 - i);
          return on > 0 ? <rect key={i} x={board.x + c * sq} y={board.y + r * sq} width={sq} height={sq} fill={(c + r) % 2 ? alpha(INK, 0.85 * on) : alpha(INK, 0.06 * on)} /> : null;
        })}
        {boardP > 0 && <rect x={board.x} y={board.y} width={bSide} height={bSide} fill="none" stroke={INK} strokeWidth={2.5} opacity={boardP} />}
      </g>
      {RULES.map((r, i) => {
        const p = clamp(k - 1 - i);
        if (p <= 0) return null;
        const at = P(452, 168 + i * 82);
        const n = Math.ceil(p * r.length);
        return (
          <g key={i} transform={`rotate(-3 ${at.x} ${at.y})`}>
            <text x={at.x} y={at.y} fontSize={21} fontWeight={700} fontFamily={MONO} fill={INK}>
              {r.slice(0, n)}
            </text>
            {p >= 1 && (
              <path d={`M ${at.x + 134} ${at.y - 7} l 5 5 l 10 -12`} fill="none" stroke="#15803d" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        );
      })}
      {s.tag > 0 && (
        <g opacity={s.tag} transform={`translate(${cx} ${y + NB.h + 34}) scale(${0.85 + 0.15 * s.tag})`}>
          <rect x={-120} y={-28} width={240} height={56} rx={14} fill={alpha(C.gold, 0.18)} stroke={C.gold} strokeWidth={3} />
          <text x={0} y={10} textAnchor="middle" fontSize={30} fontWeight={800} fill={C.gold}>
            the rulebook
          </text>
        </g>
      )}
    </g>
  );
};

export const WorldModelKinds: React.FC<AnimProps & WorldModelKindsProps> = (p) => {
  useArtReady();
  const s = frameState(p, p.t, p.beats, p.dur);
  const drawing = (
    <g>
      {s.tiles.map((tl, i) => {
        if (tl.frame <= 0) return null;
        const x = tileX(i);
        const cx = x + TILE.w / 2;
        const lit = i === 2 ? s.light : 0;
        const op = tl.frame * (1 - 0.62 * tl.dim);
        return (
          <g key={i} opacity={op} transform={`translate(0 ${(1 - tl.frame) * 30})`}>
            {lit > 0 && <rect x={x - 8} y={TILE.y - 8} width={TILE.w + 16} height={TILE.h + 16} rx={34} fill="none" stroke={alpha(C.accent2, 0.6 * lit)} strokeWidth={14} style={{ filter: 'blur(10px)' }} />}
            <rect
              x={x}
              y={TILE.y}
              width={TILE.w}
              height={TILE.h}
              rx={28}
              fill={alpha(C.card, 0.92)}
              stroke={lit > 0 ? C.accent2 : tl.focus > 0 ? alpha(C.accentText, 0.35 + 0.55 * tl.focus) : alpha(C.muted, 0.3)}
              strokeWidth={3 + 2 * Math.max(tl.focus, lit)}
              strokeDasharray={tl.header > 0 ? undefined : '14 12'}
            />
            {/* the number, big while the tile is empty, small in the corner once it fills */}
            <g>
              <circle cx={x + 44} cy={TILE.y + 46} r={24} fill={alpha(C.accent, 0.2 + 0.5 * tl.header)} stroke={alpha(C.accentText, 0.7)} strokeWidth={2} opacity={tl.header} />
              <text x={x + 44} y={TILE.y + 55} textAnchor="middle" fontSize={26} fontWeight={800} fill={C.text} opacity={tl.header}>
                {i + 1}
              </text>
              <text x={cx} y={TILE.y + TILE.h / 2 + 40} textAnchor="middle" fontSize={120} fontWeight={800} fill={alpha(C.muted, 0.35)} opacity={1 - tl.header}>
                {i + 1}
              </text>
            </g>
            {tl.header > 0 && (
              <g opacity={tl.header}>
                <text x={cx + 18} y={TILE.y + 56} textAnchor="middle" fontSize={i === 1 ? 29 : 32} fontWeight={700} fill={C.text}>
                  {KIND_HEADERS[i]}
                </text>
                <g transform={`translate(0 ${(1 - tl.header) * 16})`}>
                  {i === 0 && <WorldFrame cx={cx} y={TILE.y + 150} slide={s.slide} o={1} />}
                  {i === 1 && <HeadTile cx={cx} y={TILE.y + 70} s={s} o={1} />}
                  {i === 2 && <NotebookTile cx={cx} y={TILE.y + 130} s={s} o={1} />}
                </g>
              </g>
            )}
            <Chip cx={cx} y={TILE.y + TILE.h - 44} text={KIND_CHIPS[i]} o={tl.chip} />
          </g>
        );
      })}
    </g>
  );
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Canvas vertical={p.vertical}>{p.vertical ? <g transform={fitInto(stageBox(false), stageBox(true)).transform}>{drawing}</g> : drawing}</Canvas>
    </AbsoluteFill>
  );
};
