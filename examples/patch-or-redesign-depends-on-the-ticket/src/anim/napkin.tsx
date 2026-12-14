// The napkin's fixed vocabulary, drawn the same way in every scene (stage units, 960 x 1090):
// the box (where you type how long a task takes), the list (accepted answers, one row each; a
// taped row is a patch), the complaint (a yellow sticky note), the rule (a teal sticky note), the
// machine (reads a number, then a unit, again), the green ✓ column (the checks), the two agents.
// Sticky notes, tape, machine and robots are generated drawings under public/draw/ (Codex, in the
// cast style of the earlier reels); everything that moves with the timing is laid out here.
import React from 'react';
import { GEAR_RPS, VideoClock } from './clock.ts';
import { staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { GREEN, INK, PAPER, RED, mix } from './draw.tsx';

export { GREEN, INK, PAPER, RED };
export const W = 960;
export const H = 1090;
export const TEAL = '#5eead4';
export const YELLOW = '#fde047';
export const CLAUDE = '#fb923c';
export const CODEX = '#86efac';

const IMG = {
  claude: { src: 'draw/robot-claude.png', w: 482, h: 819 },
  codex: { src: 'draw/robot-codex.png', w: 494, h: 827 },
  yellow: { src: 'draw/sticky-yellow.png', w: 821, h: 821 },
  teal: { src: 'draw/sticky-teal.png', w: 826, h: 817 },
  tape: { src: 'draw/tape.png', w: 1228, h: 204 },
  machine: { src: 'draw/machine.png', w: 1210, h: 880 },
} as const;

/** Approximate width of a run of Inter 700-800 text. */
export const textW = (s: string, font: number) => s.length * font * 0.56;

/** Linear blend of two numbers. */
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------------------------------------
// The box

/** "How long? [value] ✓": the field of a task app. `status` > 0 shows ✓ (ok) or ✗ (bad). */
export const TimeBox: React.FC<{
  x: number;
  y: number;
  w: number;
  value: string;
  ok?: number;
  bad?: number;
  glow?: number;
  font?: number;
  caret?: boolean;
}> = ({ x, y, w, value, ok = 0, bad = 0, glow = 0, font = 44, caret = false }) => {
  const h = font * 3;
  const labelW = textW('How long?', font * 0.8) + 30;
  const fx = x + labelW + 20;
  const fw = w - labelW - 40 - h * 0.62;
  const fy = y + h * 0.2;
  const fh = h * 0.6;
  // the value shrinks to fit the field (a long input like "an hour and 15 minutes")
  const vf = Math.min(font, (fw - 40) / Math.max(1, (value.length + (caret ? 1 : 0)) * 0.56));
  const sx = x + w - h * 0.38;
  const sy = y + h / 2;
  return (
    <g>
      {glow > 0.01 && <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={30} fill="none" stroke={C.accentText} strokeWidth={8} opacity={glow} />}
      <rect x={x} y={y} width={w} height={h} rx={22} fill={PAPER} stroke={INK} strokeWidth={6} transform={`rotate(-0.6 ${x + w / 2} ${y + h / 2})`} />
      <text x={x + 24} y={y + h / 2 + font * 0.3} fontSize={font * 0.8} fontWeight={800} fill={INK}>
        How long?
      </text>
      <rect x={fx} y={fy} width={fw} height={fh} rx={12} fill="#ffffff" stroke={bad > 0.5 ? RED : mix(INK, '#94a3b8', 0.4)} strokeWidth={bad > 0.5 ? 6 : 4} />
      <text x={fx + 18} y={fy + fh / 2 + vf * 0.34} fontSize={vf} fontWeight={800} fill={INK}>
        {value}
        {caret ? '|' : ''}
      </text>
      {ok > 0.01 && (
        <g opacity={Math.min(1, ok * 2)} transform={`translate(${sx} ${sy}) scale(${0.6 + 0.4 * ok})`}>
          <circle r={h * 0.27} fill={GREEN} stroke={INK} strokeWidth={5} />
          <text y={h * 0.11} textAnchor="middle" fontSize={h * 0.32} fontWeight={900} fill={INK}>
            ✓
          </text>
        </g>
      )}
      {bad > 0.01 && (
        <g opacity={Math.min(1, bad * 2)} transform={`translate(${sx} ${sy}) scale(${0.6 + 0.4 * bad})`}>
          <circle r={h * 0.27} fill={RED} stroke={INK} strokeWidth={5} />
          <text y={h * 0.11} textAnchor="middle" fontSize={h * 0.32} fontWeight={900} fill={INK}>
            ✗
          </text>
        </g>
      )}
    </g>
  );
};
export const boxH = (font = 44) => font * 3;

// ---------------------------------------------------------------------------------------------
// The list

export type Row = { text: string; p: number; tape?: boolean; check?: number; flash?: number };

export const ROW_H = 66;
/** A new row first makes room (p 0 → 0.5), then its text comes in (p 0.5 → 0.8) and its tape goes on. */
export const rowGrow = (p: number) => Math.min(1, Math.max(0, p) * 2);
export const rowText = (p: number) => Math.min(1, Math.max(0, (p - 0.5) / 0.3));
export const listH = (rows: Row[], rowH = ROW_H) => 74 + rows.filter((r) => r.p > 0.001).reduce((a, r) => a + rowH * rowGrow(r.p), 0) + 18;

/** A strip of masking tape centred on (cx, cy), `w` long. */
export const Tape: React.FC<{ cx: number; cy: number; w: number; h?: number; rot?: number; p?: number }> = ({ cx, cy, w, h: hProp, rot = -3, p = 1 }) => {
  if (p <= 0.001) return null;
  const h = hProp ?? (w * IMG.tape.h) / IMG.tape.w;
  const s = 1 + 0.5 * (1 - Math.min(1, p));
  return (
    <g opacity={Math.min(1, p * 2)} transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`}>
      <image href={staticFile(IMG.tape.src)} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="none" />
    </g>
  );
};

/**
 * The list of accepted answers: a sheet of paper, a title, one row per shape. A taped row is a
 * patch: its strip of tape lands across it. `checks`: a green ✓ column right of the sheet.
 * `crumple` (0..1) screws the sheet up and drops it.
 */
export const ListSheet: React.FC<{
  x: number;
  y: number;
  w: number;
  rows: Row[];
  font?: number;
  rowH?: number;
  crumple?: number;
  opacity?: number;
  title?: string;
  checkX?: number;
}> = ({ x, y, w, rows, font = 40, rowH = ROW_H, crumple = 0, opacity = 1, title = 'accepted answers', checkX }) => {
  const clipId = React.useId().replace(/:/g, '');
  if (opacity <= 0.001 || crumple >= 0.999) return null;
  const h = listH(rows, rowH);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const c = Math.min(1, crumple);
  let yy = y + 74;
  const drawn = rows.map((r, i) => {
    if (r.p <= 0.001) return null;
    const grow = rowGrow(r.p);
    const rowY = yy;
    yy += rowH * grow;
    const q = rowText(r.p);
    const slide = (1 - q) * 60;
    const tapeP = r.tape ? Math.max(0, Math.min(1, (r.p - 0.5) / 0.5)) : 0;
    const flash = r.flash ?? 0;
    return (
      <g key={i} opacity={q}>
        {flash > 0.01 && <rect x={x + 10} y={rowY + 4} width={w - 20} height={rowH - 8} rx={10} fill={alpha(RED, 0.35 * flash)} />}
        {r.tape && <Tape cx={x + 24 + Math.min(w - 40, textW(r.text, font) + 40) / 2} cy={rowY + rowH / 2} w={Math.min(w - 30, textW(r.text, font) + 46)} h={rowH * 0.86} rot={i % 2 ? 1.5 : -1.8} p={tapeP} />}
        <text x={x + 34 + slide} y={rowY + rowH / 2 + font * 0.36} fontSize={font} fontWeight={800} fill={INK}>
          {r.text}
        </text>
        {i < rows.length - 1 && <line x1={x + 22} x2={x + w - 22} y1={rowY + rowH} y2={rowY + rowH} stroke={alpha('#64748b', 0.35)} strokeWidth={2} />}
        {checkX !== undefined && (r.check ?? 0) > 0.01 && (
          <text
            x={checkX}
            y={rowY + rowH / 2 + font * 0.38}
            textAnchor="middle"
            fontSize={font * 1.1}
            fontWeight={900}
            fill={GREEN}
            opacity={Math.min(1, (r.check ?? 0) * 2)}
            transform={`translate(${checkX} ${rowY + rowH / 2}) scale(${0.6 + 0.4 * (r.check ?? 0)}) translate(${-checkX} ${-(rowY + rowH / 2)})`}
          >
            ✓
          </text>
        )}
      </g>
    );
  });
  const crumpleT = `translate(${cx} ${cy + c * 260}) rotate(${-28 * c}) scale(${1 - 0.75 * c} ${1 - 0.85 * c}) translate(${-cx} ${-cy})`;
  return (
    <g opacity={opacity * (1 - Math.max(0, c - 0.6) / 0.4)} transform={crumpleT}>
      <path
        d={`M ${x + 8} ${y} L ${x + w - 4} ${y + 6} L ${x + w} ${y + h - 6} L ${x + 4} ${y + h} Z`}
        fill={PAPER}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {c > 0.02 &&
        [0.25, 0.5, 0.75].map((k) => (
          <path key={k} d={`M ${x + 10} ${y + h * k} l ${w * 0.3} ${-20 * c} l ${w * 0.3} ${30 * c} l ${w * 0.38} ${-18 * c}`} stroke={alpha(INK, 0.5 * c)} strokeWidth={4} fill="none" />
        ))}
      <text x={x + 26} y={y + 48} fontSize={font * 0.72} fontWeight={700} fill={mix(INK, '#94a3b8', 0.45)}>
        {title}
      </text>
      <line x1={x + 22} x2={x + w - 22} y1={y + 66} y2={y + 66} stroke={alpha(INK, 0.5)} strokeWidth={3} />
      {/* rows still growing stay inside the card (text and divider never spill past its edge) */}
      <clipPath id={clipId}>
        <rect x={x - 400} y={y} width={w + 2000} height={h - 3} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>{drawn}</g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Sticky notes

/**
 * A sticky note slapping on: `p` 0 → 1 flies from `from` (offset) and lands with a little squash.
 * Text lines are written in ink on it.
 */
export const Note: React.FC<{
  x: number;
  y: number;
  size: number;
  color: 'yellow' | 'teal';
  lines: string[];
  p: number;
  rot?: number;
  from?: { dx: number; dy: number };
  font?: number;
  opacity?: number;
  glow?: number;
}> = ({ x, y, size, color, lines, p, rot = 4, from = { dx: 420, dy: -260 }, font, opacity = 1, glow = 0 }) => {
  if (p <= 0.001 || opacity <= 0.001) return null;
  const img = color === 'yellow' ? IMG.yellow : IMG.teal;
  const k = Math.min(1, p);
  const fly = 1 - (1 - k) ** 2;
  const dx = from.dx * (1 - fly);
  const dy = from.dy * (1 - fly);
  // squash on landing (k 0.85..1)
  const land = k > 0.85 ? Math.sin(((k - 0.85) / 0.15) * Math.PI) : 0;
  const s = (k < 0.85 ? 1.25 - 0.25 * (k / 0.85) : 1) * (1 + 0.06 * land);
  const f = font ?? Math.min(size * 0.17, (size * 0.84) / Math.max(...lines.map((l) => l.length * 0.56), 1));
  const cx = x + size / 2;
  const cy = y + size / 2;
  return (
    <g opacity={opacity * Math.min(1, k * 3)} transform={`translate(${cx + dx} ${cy + dy}) rotate(${rot + (1 - fly) * 18}) scale(${s})`}>
      {glow > 0.01 && <rect x={-size / 2 - 12} y={-size / 2 - 12} width={size + 24} height={size + 24} rx={18} fill="none" stroke={color === 'teal' ? TEAL : YELLOW} strokeWidth={10} opacity={glow} />}
      <image href={staticFile(img.src)} x={-size / 2} y={-size / 2} width={size} height={size} />
      {lines.map((l, i) => (
        <text key={i} x={0} y={(i - (lines.length - 1) / 2) * f * 1.2 + f * 0.34 - size * 0.03} textAnchor="middle" fontSize={f} fontWeight={800} fill={INK}>
          {l}
        </text>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Input tokens and verdict marks

/** An input as typed, in a pill: `bad` turns it red with a ✗, `good` green with a ✓. */
export const Token: React.FC<{ x: number; y: number; text: string; p: number; font?: number; bad?: number; good?: number; rot?: number }> = ({
  x,
  y,
  text,
  p,
  font = 34,
  bad = 0,
  good = 0,
  rot = 0,
}) => {
  if (p <= 0.001) return null;
  const w = textW(text, font) + 44;
  const h = font * 1.7;
  const stroke = bad > 0.5 ? RED : good > 0.5 ? GREEN : INK;
  return (
    <g opacity={Math.min(1, p * 2)} transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.2} fill="#ffffff" stroke={stroke} strokeWidth={5} />
      <text x={0} y={font * 0.36} textAnchor="middle" fontSize={font} fontWeight={800} fill={INK}>
        {text}
      </text>
      <Mark x={w / 2 + 6} y={-h / 2 + 4} kind="bad" p={bad} size={font * 1.5} />
      <Mark x={w / 2 + 6} y={-h / 2 + 4} kind="good" p={good} size={font * 1.5} />
    </g>
  );
};

/** A round ✓ or ✗ badge. */
export const Mark: React.FC<{ x: number; y: number; kind: 'good' | 'bad'; p: number; size?: number }> = ({ x, y, kind, p, size = 60 }) => {
  if (p <= 0.01) return null;
  const s = 0.5 + 0.5 * Math.min(1, p) + 0.25 * Math.sin(Math.min(1, p) * Math.PI);
  return (
    <g opacity={Math.min(1, p * 2)} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={size / 2} fill={kind === 'good' ? GREEN : RED} stroke={INK} strokeWidth={4} />
      <text y={size * 0.2} textAnchor="middle" fontSize={size * 0.6} fontWeight={900} fill={INK}>
        {kind === 'good' ? '✓' : '✗'}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// The machine (the rebuild): number → unit → again

export type Piece = { text: string; kind: 'num' | 'unit' | 'skip' };

/** Splits an input into the pieces the machine reads (number, unit, or a skipped connective). */
export const PIECES: Record<string, Piece[]> = {
  'an hour and 15 minutes': [
    { text: 'an', kind: 'num' },
    { text: 'hour', kind: 'unit' },
    { text: 'and', kind: 'skip' },
    { text: '15', kind: 'num' },
    { text: 'minutes', kind: 'unit' },
  ],
  '1 hour 30m': [
    { text: '1', kind: 'num' },
    { text: 'hour', kind: 'unit' },
    { text: '30', kind: 'num' },
    { text: 'm', kind: 'unit' },
  ],
  '1.5h': [
    { text: '1.5', kind: 'num' },
    { text: 'h', kind: 'unit' },
  ],
};

const NUM = C.accentText;
const UNIT = '#f0abfc';

/**
 * The machine, `w` wide, top-left at (x, y). `on` pops it in; `spin` turns its gears (any real);
 * `steps` (0..3) lights "number", "unit" and the loop arrow in turn; `input` is fed in piece by
 * piece (`read` pieces lit, fractional = the one being read), then `ok` shows the ✓.
 */
export const Machine: React.FC<{
  x: number;
  y: number;
  w: number;
  on: number;
  spin?: number;
  steps?: number;
  loop?: number;
  input?: string;
  read?: number;
  feed?: number;
  ok?: number;
  font?: number;
  labels?: boolean;
  opacity?: number;
  /** font of the input pieces read above the machine (default font × 1.15) */
  inputFont?: number;
  /** horizontal shift of the input row from the machine's centre, to keep it clear of neighbours */
  inputDx?: number;
}> = ({ x, y, w, on, spin = 0, steps = 3, loop = 0, input, read = 0, feed = 0, ok = 0, font = 30, labels = true, opacity = 1, inputFont, inputDx = 0 }) => {
  // a turning machine follows the video clock, so both sides of a cross-fade agree
  const clock = React.useContext(VideoClock);
  if (on <= 0.001 || opacity <= 0.001) return null;
  const sc = w / IMG.machine.w;
  const h = IMG.machine.h * sc;
  const win = { x: x + 583 * sc, y: y + 531 * sc, r: 172 * sc };
  const pop = Math.min(1, on);
  const s = 0.6 + 0.4 * pop + 0.12 * Math.sin(pop * Math.PI);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const id = `win-${Math.round(x)}-${Math.round(y)}-${Math.round(w)}`;
  const pieces = input ? (PIECES[input] ?? [{ text: input, kind: 'num' as const }]) : [];
  // chips under the machine: number → unit → (back)
  const chipY = y + h + font * 1.3;
  const chip = (label: string, cxx: number, lit: number, color: string) => {
    const wd = cw(label);
    return (
      <g key={label} opacity={0.35 + 0.65 * Math.min(1, lit)}>
        <rect x={cxx - wd / 2} y={chipY - font} width={wd} height={font * 1.6} rx={font * 0.7} fill={alpha(color, 0.25 + 0.4 * Math.min(1, lit))} stroke={color} strokeWidth={4} />
        <text x={cxx} y={chipY + font * 0.12} textAnchor="middle" fontSize={font} fontWeight={800} fill={C.text}>
          {label}
        </text>
      </g>
    );
  };
  // chip row: [number] → [unit] → [↺ again], laid out by width so the arrows sit in the gaps
  const cw = (label: string) => textW(label, font) + 34;
  const gap = font * 1.5;
  const rowW = cw('number') + cw('unit') + cw('↺ again') + 2 * gap;
  const nX = cx - rowW / 2 + cw('number') / 2;
  const uX = nX + cw('number') / 2 + gap + cw('unit') / 2;
  const aX = uX + cw('unit') / 2 + gap + cw('↺ again') / 2;
  const arrow1 = nX + cw('number') / 2 + gap / 2;
  const arrow2 = uX + cw('unit') / 2 + gap / 2;
  // which kind is being read right now (for lighting the chips while input runs)
  const cur = pieces[Math.min(pieces.length - 1, Math.floor(read))];
  const reading = input && read > 0 && read < pieces.length ? cur?.kind : undefined;
  const numLit = reading ? (reading === 'num' ? 1 : 0.2) : Math.min(1, steps);
  const unitLit = reading ? (reading === 'unit' ? 1 : 0.2) : Math.min(1, Math.max(0, steps - 1));
  const loopLit = Math.min(1, Math.max(0, steps - 2)) * (0.6 + 0.4 * loop);
  const readLoop = reading ? 0.35 : loopLit;
  // the input line above the machine, its pieces lit as they are read
  const inFont = inputFont ?? font * 1.15;
  // each piece sits in a chip measured from its text with room to spare (bold glyphs like "m" run
  // wider than textW's average), the text centred in it
  const chipW = (t: string) => textW(t, inFont) * 1.18 + inFont * 0.7;
  const chipGap = inFont * 0.22;
  const total = pieces.reduce((a, p) => a + chipW(p.text) + chipGap, -chipGap);
  let px = cx + inputDx - total / 2;
  const inY = y - inFont * 0.9;
  return (
    <g opacity={opacity * Math.min(1, pop * 2)} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      {/* loop glow over the return pipe */}
      {loopLit > 0.01 && (
        <path
          d={`M ${x + 1000 * sc} ${y + 230 * sc} C ${x + 1000 * sc} ${y + 20 * sc}, ${x + 210 * sc} ${y + 20 * sc}, ${x + 210 * sc} ${y + 230 * sc}`}
          fill="none"
          stroke={alpha('#fde68a', 0.55 * loopLit)}
          strokeWidth={46 * sc + 10}
          strokeLinecap="round"
        />
      )}
      <image href={staticFile(IMG.machine.src)} x={x} y={y} width={w} height={h} />
      <defs>
        <clipPath id={id}>
          <circle cx={win.x} cy={win.y} r={win.r} />
        </clipPath>
      </defs>
      {/* the gear window turns */}
      <g clipPath={`url(#${id})`}>
        <g transform={`rotate(${(spin !== 0 && clock !== null ? (clock * GEAR_RPS) % 1 : spin) * 360} ${win.x} ${win.y})`}>
          <image href={staticFile(IMG.machine.src)} x={x} y={y} width={w} height={h} />
        </g>
      </g>
      {labels && (
        <g>
          {chip('number', nX, numLit, NUM)}
          <text x={arrow1} y={chipY + font * 0.2} textAnchor="middle" fontSize={font * 1.1} fontWeight={900} fill={C.muted}>
            →
          </text>
          {chip('unit', uX, unitLit, UNIT)}
          <text x={arrow2} y={chipY + font * 0.2} textAnchor="middle" fontSize={font * 1.1} fontWeight={900} fill={C.muted}>
            →
          </text>
          {chip('↺ again', aX, readLoop, '#fbbf24')}
        </g>
      )}
      {pieces.length > 0 && feed > 0.01 && (
        <g opacity={Math.min(1, feed * 2)}>
          {pieces.map((p, i) => {
            const cw = chipW(p.text);
            const xx = px;
            px += cw + chipGap;
            const lit = Math.max(0, Math.min(1, read - i));
            const col = p.kind === 'num' ? NUM : p.kind === 'unit' ? UNIT : C.muted;
            return (
              <g key={i}>
                {lit > 0.01 && p.kind !== 'skip' && <rect x={xx} y={inY - inFont * 0.95} width={cw} height={inFont * 1.3} rx={10} fill={alpha(col, 0.35 * lit)} stroke={col} strokeWidth={3} opacity={lit} />}
                <text x={xx + cw / 2} y={inY} textAnchor="middle" fontSize={inFont} fontWeight={800} fill={p.kind === 'skip' && lit > 0.5 ? alpha(C.muted, 0.6) : C.text}>
                  {p.text}
                </text>
              </g>
            );
          })}
        </g>
      )}
      <Mark x={x + w * 0.93} y={y + h * 0.12} kind="good" p={ok} size={w * 0.16} />
    </g>
  );
};
export const machineH = (w: number) => (IMG.machine.h * w) / IMG.machine.w;

// ---------------------------------------------------------------------------------------------
// The agents

/** The model behind each agent, shown under its name (the article's setup). */
export const MODEL = { claude: 'Sonnet 5.5', codex: 'GPT-6 Luna' } as const;

/** Claude or Codex, `h` tall, bottom-centre at (cx, bottom), with its name and model under it. */
export const Robot: React.FC<{ who: 'claude' | 'codex'; cx: number; bottom: number; h: number; on: number; bob?: number; dim?: number; name?: boolean; font?: number }> = ({
  who,
  cx,
  bottom,
  h,
  on,
  bob = 0,
  dim = 0,
  name = true,
  font = 40,
}) => {
  if (on <= 0.001) return null;
  const img = IMG[who];
  const w = (img.w * h) / img.h;
  const k = Math.min(1, on);
  const rise = (1 - k) * 80;
  const s = 0.7 + 0.3 * k + 0.08 * Math.sin(k * Math.PI);
  return (
    <g opacity={Math.min(1, k * 2) * (1 - 0.55 * dim)} transform={`translate(${cx} ${bottom + rise}) scale(${s})`}>
      <image href={staticFile(img.src)} x={-w / 2} y={-h + bob} width={w} height={h} />
      {name && (
        <text x={0} y={font * 1.15} textAnchor="middle" fontSize={font} fontWeight={900} fill={who === 'claude' ? CLAUDE : CODEX}>
          {who === 'claude' ? 'Claude' : 'Codex'}
        </text>
      )}
      {name && (
        <text x={0} y={font * 1.15 + font * 0.78} textAnchor="middle" fontSize={font * 0.6} fontWeight={700} fill={alpha(who === 'claude' ? CLAUDE : CODEX, 0.7)}>
          {MODEL[who]}
        </text>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// The cited post (captured from the public page; public/post/ is gitignored)

/**
 * The cited post, captured from the public page (not retyped): 340 CSS px wide at 3x, sign-in modal
 * and banners removed in the DOM only, cropped to the header and both paragraphs. Gitignored; the
 * capture writes public/post/tokarev-narrow.json with the source URL and the boxes below.
 */
export const POST = { src: 'post/tokarev-narrow.png', w: 822, h: 879 } as const;
/**
 * Line boxes of the two marked sentences (Range.getClientRects at capture time), as fractions of
 * the image (x0, y0, x1, y1), one per line in reading order.
 */
export const POST_HI = {
  step: [
    [0.6332, 0.2491, 0.8545, 0.3072],
    [0.0292, 0.3208, 0.8912, 0.3788],
    [0.0292, 0.3925, 0.1576, 0.4505],
  ],
  patch: [
    [0.7816, 0.8225, 0.9463, 0.8805],
    [0.0292, 0.8942, 0.7305, 0.9522],
  ],
} as const;

export const PostCard: React.FC<{ x: number; y: number; w: number; p: number; hiStep: number; hiPatch: number }> = ({ x, y, w, p, hiStep, hiPatch }) => {
  if (p <= 0.001) return null;
  const h = (POST.h * w) / POST.w;
  const k = Math.min(1, p);
  const dx = (1 - (1 - (1 - k) ** 3)) * 900;
  const marker = (boxes: readonly (readonly number[])[], q: number) =>
    boxes.map(([x0, y0, x1, y1], i) => {
      // each line follows the one before, at the same pace
      const qq = Math.max(0, Math.min(1, q * boxes.length - i));
      if (qq <= 0.001) return null;
      return <rect key={i} x={x + x0 * w} y={y + y0 * h} width={(x1 - x0) * w * qq} height={(y1 - y0) * h} fill={alpha(YELLOW, 0.45)} rx={6} />;
    });
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${dx} 0) rotate(${1.2 * (1 - k)} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={22} fill="#ffffff" stroke={INK} strokeWidth={6} />
      <image href={staticFile(POST.src)} x={x} y={y} width={w} height={h} />
      {marker(POST_HI.step, hiStep)}
      {marker(POST_HI.patch, hiPatch)}
      <text x={x + w - 16} y={y + h - 14} textAnchor="end" fontSize={26} fontWeight={800} fill="#0a66c2">
        LinkedIn
      </text>
    </g>
  );
};
