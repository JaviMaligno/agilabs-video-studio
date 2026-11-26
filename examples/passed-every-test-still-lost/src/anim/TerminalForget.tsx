import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { tx, type Lang } from '../types.ts';
import type { AnimProps } from './types.ts';
import { FPS } from '../timing.ts';
import { designOf, fitInto, stageBox } from './canvas.ts';
import { ORDINARY_INDEX, frameState, type TerminalForgetProps, type TerminalForgetState } from './TerminalForget.state.ts';

export { frameState };
export type { TerminalForgetProps };

// Laid out for the landscape stage (x 160-1760, y 140-830). The long format renders only
// landscape; in vertical the same drawing is fitted, scaled down, into the vertical stage.

const LABELS = {
  chip: { en: 'full fine-tuning', es: 'ajuste fino completo' },
  task: { en: 'the terminal job', es: 'la tarea del terminal' },
  general: { en: 'what it already knew', es: 'lo que ya sabía' },
  slider: { en: '10% ordinary text', es: '10% de texto normal' },
  recovered: { en: '~73% recovered', es: '~73% recuperado' },
  card1: { en: 'Teaching it has a price.', es: 'Metérselo dentro tiene un precio.' },
  card2: { en: 'Measure it.', es: 'Mídelo.' },
} as const;

const num = (s: string, lang: Lang) => (lang === 'es' ? s.replace('.', ',') : s);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---- Geometry (landscape frame pixels)
const PHONE_W = 270;
const PHONE_H = 500;
const phonePose = (dock: number) => ({ x: lerp(960, 400, dock), y: lerp(470, 400, dock), s: lerp(1, 0.72, dock) });
/** Slot of training page i inside the bubble, in phone-local coordinates. */
const slot = (i: number) => ({ x: 0, y: 118 - i * 34 });
const PILE = { x: 1470, y: 520 };
const TERM = { x: 720, y: 180, w: 980, h: 590 };
const BAR = { x: 880, w: 640, h: 30 };
const ROW_TASK = 330;
const ROW_GEN = 545;
const STRIP = { x: 190, y: 640, w: 34, h: 44, gap: 8 };
const TRACK = { x: 190, y: 724, w: 412 };

const Chevron: React.FC<{ x: number; y: number; s: number; color: string; width?: number }> = ({ x, y, s, color, width = 3 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
    <path d="M -8 -7 L 0 0 L -8 7" />
    <path d="M 3 8 L 12 8" />
  </g>
);

/** A training page: a sheet with a prompt chevron and output bars (terminal), or paragraph bars (ordinary). */
const Sheet: React.FC<{ w: number; h: number; ordinary?: boolean; glow?: number }> = ({ w, h, ordinary, glow = 0 }) => {
  const rows = Math.max(1, Math.floor((h - 10) / 14));
  return (
    <g>
      {glow > 0 && <rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} rx={8} fill={alpha(C.text, 0.25 * glow)} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(6, h / 4)} fill={ordinary ? C.text : alpha(C.text, 0.92)} stroke={alpha(C.bg0, 0.4)} strokeWidth={1.5} />
      {h > 30 &&
        Array.from({ length: Math.min(rows, 8) }, (_, r) => {
          const yy = -h / 2 + 12 + r * 14;
          if (yy > h / 2 - 8) return null;
          if (ordinary) return <rect key={r} x={-w / 2 + 8} y={yy} width={(w - 16) * (r % 3 === 2 ? 0.6 : 1)} height={5} rx={2.5} fill={alpha(C.bg1, 0.45)} />;
          return r % 2 === 0 ? (
            <g key={r}>
              <Chevron x={-w / 2 + 14} y={yy + 2} s={0.45} color={C.accent} width={4} />
              <rect x={-w / 2 + 24} y={yy} width={(w - 36) * 0.4} height={5} rx={2.5} fill={C.accent} />
            </g>
          ) : (
            <rect key={r} x={-w / 2 + 10} y={yy} width={(w - 20) * (0.5 + 0.4 * ((r * 7) % 3) / 2)} height={5} rx={2.5} fill={alpha(C.accent2, 0.7)} />
          );
        })}
      {h <= 30 && <rect x={-w / 2 + 10} y={-2} width={w * 0.55} height={4} rx={2} fill={ordinary ? alpha(C.bg1, 0.5) : C.accent} />}
    </g>
  );
};

const Phone: React.FC<{ s: TerminalForgetState }> = ({ s }) => {
  const pose = phonePose(s.phone.dock);
  const landed = s.pages.filter((p) => p.fly >= 1).length;
  return (
    <g transform={`translate(${pose.x} ${pose.y}) scale(${pose.s})`} opacity={s.phone.appear}>
      {/* Fruit behind the phone */}
      <circle cx={-170} cy={PHONE_H / 2 - 62} r={42} fill={alpha(C.accent2, 0.55)} />
      <circle cx={175} cy={PHONE_H / 2 - 58} r={38} fill={alpha(C.accentText, 0.45)} />
      {/* Body and screen */}
      <rect x={-PHONE_W / 2} y={-PHONE_H / 2} width={PHONE_W} height={PHONE_H} rx={38} fill={C.card} stroke={alpha(C.muted, 0.7)} strokeWidth={4} />
      <rect x={-PHONE_W / 2 + 14} y={-PHONE_H / 2 + 14} width={PHONE_W - 28} height={PHONE_H - 28} rx={28} fill={C.bg0} />
      <rect x={-28} y={-PHONE_H / 2 + 24} width={56} height={10} rx={5} fill={alpha(C.muted, 0.4)} />
      {/* Chatbot bubble with the stack of training pages */}
      <path
        d={`M -88 -168 h 176 a 22 22 0 0 1 22 22 v 270 a 22 22 0 0 1 -22 22 h -130 l -30 26 l 4 -26 h -20 a 22 22 0 0 1 -22 -22 v -270 a 22 22 0 0 1 22 -22 z`}
        fill={alpha(C.accent, 0.16 + 0.12 * s.phone.fill)}
        stroke={alpha(C.accentText, 0.6)}
        strokeWidth={3}
      />
      {Array.from({ length: landed }, (_, i) => (
        <g key={i} transform={`translate(${slot(i).x} ${slot(i).y})`} opacity={s.pages[i].opacity}>
          <Sheet w={160} h={26} />
        </g>
      ))}
      {/* Fruit bowl in front of the phone's foot */}
      <path d={`M -230 ${PHONE_H / 2 - 40} Q 0 ${PHONE_H / 2 + 120} 230 ${PHONE_H / 2 - 40} Z`} fill={C.card} stroke={alpha(C.muted, 0.5)} strokeWidth={3} />
      {/* Thinking bubble while it predicts the terminal */}
      {s.phone.thinking > 0 && (
        <g opacity={s.phone.thinking} transform={`translate(${PHONE_W / 2 + 40} ${-PHONE_H / 2 + 20})`}>
          <rect x={-60} y={-34} width={120} height={68} rx={34} fill={C.card} stroke={alpha(C.accentText, 0.7)} strokeWidth={3} />
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={-30 + k * 30} cy={0} r={9} fill={C.accentText} opacity={0.4 + 0.6 * ((s.phone.pulse + k / 3) % 1)} />
          ))}
        </g>
      )}
    </g>
  );
};

/** Pages flying from the pile into the bubble (train). */
const Flying: React.FC<{ s: TerminalForgetState }> = ({ s }) => {
  const pose = phonePose(s.phone.dock);
  return (
    <>
      {s.pile.appear > 0 && (
        <g opacity={s.pile.appear} transform={`translate(${PILE.x} ${PILE.y})`}>
          {[5, 4, 3, 2, 1, 0].map((k) => (
            <g key={k} transform={`translate(${k * 6 - 15} ${k * -9 + 30}) rotate(${(k % 2 ? 1 : -1) * 3})`}>
              <Sheet w={180} h={230} />
            </g>
          ))}
        </g>
      )}
      {s.pages.map((pg, i) => {
        if (pg.fly <= 0 || pg.fly >= 1) return null;
        const to = { x: pose.x + slot(i).x * pose.s, y: pose.y + slot(i).y * pose.s };
        const x = lerp(PILE.x, to.x, pg.fly);
        const y = lerp(PILE.y - 30, to.y, pg.fly) - Math.sin(Math.PI * pg.fly) * 170;
        const h = lerp(230, 26, pg.fly);
        const w = lerp(180, 160, pg.fly);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(1 - pg.fly) * -14})`} opacity={pg.opacity}>
            <Sheet w={w} h={h} />
          </g>
        );
      })}
    </>
  );
};

const Tick: React.FC<{ x: number; y: number; pop: number }> = ({ x, y, pop }) =>
  pop <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * pop})`} opacity={pop}>
      <circle r={26} fill={alpha(C.accent, 0.25)} stroke={C.accentText} strokeWidth={3} />
      <path d="M -11 1 L -3 9 L 12 -8" fill="none" stroke={C.text} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Terminal: React.FC<{ s: TerminalForgetState; frame: number }> = ({ s, frame }) => {
  const a = s.terminal.appear;
  if (a <= 0) return null;
  const LH = 60;
  const FS = 40;
  let row = 0;
  const pose = phonePose(s.phone.dock);
  const blocks = s.terminal.commands.map((c) => {
    const cmdRow = row++;
    const outRows = c.out.map(() => row++);
    return { c, cmdRow, outRows };
  });
  const rowY = (r: number) => TERM.y + 120 + r * LH;
  const live = blocks.findIndex((b) => b.c.typed < 1 || b.c.outLines.some((o) => o.appear < 1));
  const beamTo = blocks[Math.max(0, live === -1 ? blocks.length - 1 : live)];
  return (
    <g opacity={a} transform={`translate(${(1 - a) * 60} 0)`}>
      <rect x={TERM.x} y={TERM.y} width={TERM.w} height={TERM.h} rx={22} fill={C.bg1} stroke={alpha(C.muted, 0.45)} strokeWidth={3} />
      <path d={`M ${TERM.x} ${TERM.y + 58} h ${TERM.w}`} stroke={alpha(C.muted, 0.3)} strokeWidth={2} />
      {[C.muted, C.accentText, C.accent2].map((col, k) => (
        <circle key={k} cx={TERM.x + 36 + k * 32} cy={TERM.y + 29} r={10} fill={alpha(col, 0.7)} />
      ))}
      {blocks.map(({ c, cmdRow, outRows }, bi) => {
        if (c.typed <= 0) return null;
        const caret = c.typed < 1 || (bi === blocks.length - 1 && c.tick >= 1) ? Math.floor(frame / 15) % 2 : 0;
        return (
          <g key={bi}>
            <text x={TERM.x + 44} y={rowY(cmdRow)} fontSize={FS} fontWeight={700} fill={C.accent}>
              $
            </text>
            <text x={TERM.x + 84} y={rowY(cmdRow)} fontSize={FS} fontWeight={600} fill={C.text} letterSpacing="0.04em">
              {c.cmd.slice(0, c.chars)}
              {caret ? <tspan fill={C.muted}>▍</tspan> : null}
            </text>
            {c.out.map((line, j) => (
              <text
                key={j}
                x={TERM.x + 84 + (1 - c.outLines[j].appear) * 20}
                y={rowY(outRows[j])}
                fontSize={FS}
                fontWeight={500}
                fill={C.accentText}
                opacity={c.outLines[j].appear}
                letterSpacing="0.03em"
              >
                {line}
              </text>
            ))}
            <Tick x={TERM.x + TERM.w - 70} y={(rowY(outRows[0]) + rowY(outRows[outRows.length - 1])) / 2 - FS * 0.35} pop={c.tick} />
          </g>
        );
      })}
      {s.terminal.beam > 0 && beamTo && (
        <path
          d={`M ${pose.x + 120 * pose.s} ${pose.y - 40 * pose.s} C ${TERM.x - 40} ${pose.y - 40}, ${TERM.x - 40} ${rowY(beamTo.outRows[0]) - 14}, ${TERM.x + 66} ${rowY(beamTo.outRows[0]) - 14}`}
          fill="none"
          stroke={C.accentText}
          strokeWidth={4}
          strokeDasharray="10 12"
          strokeDashoffset={-frame * 2}
          opacity={s.terminal.beam}
        />
      )}
    </g>
  );
};

const BookIcon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={C.text} strokeWidth={3.5} strokeLinejoin="round">
    <path d="M 0 -22 Q -20 -30 -38 -22 V 24 Q -20 16 0 24 Z" fill={alpha(C.accent2, 0.35)} />
    <path d="M 0 -22 Q 20 -30 38 -22 V 24 Q 20 16 0 24 Z" fill={alpha(C.accent2, 0.35)} />
  </g>
);

const TermIcon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-38} y={-28} width={76} height={56} rx={10} fill={C.bg1} stroke={C.text} strokeWidth={3.5} />
    <Chevron x={-12} y={0} s={1.1} color={C.accentText} width={3.5} />
  </g>
);

const Meters: React.FC<{ s: TerminalForgetState; lang: Lang }> = ({ s, lang }) => {
  const m = s.meters;
  const x = s.mix;
  if (m.appear <= 0 && m.chip <= 0) return null;
  const bx = (v: number) => BAR.x + v * BAR.w;
  const lost0 = m.generalFrom - (m.generalFrom - m.generalLow) * m.drop;
  const refillEnd = m.general;
  return (
    <g>
      {m.chip > 0 && (
        <g opacity={m.chip}>
          <rect x={760} y={176} width={330} height={56} rx={28} fill={alpha(C.accent, 0.18)} stroke={alpha(C.accentText, 0.7)} strokeWidth={2.5} />
          <text x={925} y={214} textAnchor="middle" fontSize={30} fontWeight={600} fill={C.accentText}>
            {tx(LABELS.chip, lang)}
          </text>
        </g>
      )}
      <g opacity={m.appear}>
        {/* Task meter */}
        <TermIcon x={800} y={ROW_TASK + 15} />
        <text x={BAR.x} y={ROW_TASK - 22} fontSize={34} fontWeight={600} fill={C.muted}>
          {tx(LABELS.task, lang)}
        </text>
        <rect x={BAR.x} y={ROW_TASK} width={BAR.w} height={BAR.h} rx={15} fill={alpha(C.muted, 0.2)} />
        <rect x={BAR.x} y={ROW_TASK} width={Math.max(BAR.h, m.task * BAR.w)} height={BAR.h} rx={15} fill="url(#tf-grad)" />
        <path d={`M ${bx(0.36)} ${ROW_TASK - 8} V ${ROW_TASK + BAR.h + 8}`} stroke={C.text} strokeWidth={3} opacity={m.grow > 0 ? 0.8 : 0} />
        <text x={bx(0.36)} y={ROW_TASK + BAR.h + 42} textAnchor="middle" fontSize={28} fontWeight={600} fill={C.muted} opacity={m.grow > 0 ? 1 : 0}>
          {num(m.taskFromText, lang)}
        </text>
        <text x={BAR.x + BAR.w + 30} y={ROW_TASK + 27} fontSize={58} fontWeight={800} fill={C.text} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {num(m.taskText, lang)}
        </text>
        {/* General-knowledge meter: schematic level, no scale */}
        <BookIcon x={800} y={ROW_GEN + 15} />
        <text x={BAR.x} y={ROW_GEN - 22} fontSize={34} fontWeight={600} fill={C.muted}>
          {tx(LABELS.general, lang)}
        </text>
        <rect x={BAR.x} y={ROW_GEN} width={BAR.w} height={BAR.h} rx={15} fill={alpha(C.muted, 0.2)} />
        <rect x={BAR.x} y={ROW_GEN} width={Math.max(BAR.h, lost0 * BAR.w)} height={BAR.h} rx={15} fill="url(#tf-grad)" />
        {x.refill > 0 && (
          <rect x={bx(m.generalLow) - 4} y={ROW_GEN} width={Math.max(0, (refillEnd - m.generalLow) * BAR.w) + 4} height={BAR.h} rx={6} fill={C.accentText} />
        )}
        {m.ghost > 0 && (
          <g opacity={m.ghost}>
            <rect
              x={bx(m.generalLow)}
              y={ROW_GEN - 6}
              width={(m.generalFrom - m.generalLow) * BAR.w}
              height={BAR.h + 12}
              rx={10}
              fill="none"
              stroke={C.text}
              strokeWidth={3}
              strokeDasharray="10 8"
            />
            <path
              d={`M ${bx((m.generalFrom + m.generalLow) / 2)} ${ROW_GEN - 52} v 30 m -12 -12 l 12 12 l 12 -12`}
              fill="none"
              stroke={C.text}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={1 - x.refill}
            />
          </g>
        )}
        {x.recovered > 0 && (
          <text x={bx(m.generalFrom)} y={ROW_GEN + BAR.h + 56} textAnchor="end" fontSize={38} fontWeight={700} fill={C.accentText} opacity={x.recovered}>
            {tx(LABELS.recovered, lang)}
          </text>
        )}
      </g>
    </g>
  );
};

const Slider: React.FC<{ s: TerminalForgetState; lang: Lang }> = ({ s, lang }) => {
  const x = s.mix;
  if (x.appear <= 0) return null;
  const kx = TRACK.x + x.value * TRACK.w;
  return (
    <g opacity={x.appear}>
      {x.strip.map((pg, i) => (
        <g key={i} transform={`translate(${STRIP.x + STRIP.w / 2 + i * (STRIP.w + STRIP.gap)} ${STRIP.y + STRIP.h / 2 + (1 - pg.appear) * -30})`} opacity={pg.appear}>
          <Sheet w={STRIP.w} h={STRIP.h} ordinary={i === ORDINARY_INDEX} glow={i === ORDINARY_INDEX ? x.ordinaryGlow : 0} />
        </g>
      ))}
      <rect x={TRACK.x} y={TRACK.y - 5} width={TRACK.w} height={10} rx={5} fill={alpha(C.muted, 0.3)} />
      <rect x={TRACK.x} y={TRACK.y - 5} width={Math.max(10, kx - TRACK.x)} height={10} rx={5} fill={C.accentText} />
      <circle cx={kx} cy={TRACK.y} r={17} fill={C.text} stroke={C.accent} strokeWidth={4} />
      <text x={TRACK.x} y={TRACK.y + 62} fontSize={36} fontWeight={700} fill={C.text}>
        {tx(LABELS.slider, lang)}
      </text>
    </g>
  );
};

const PriceCard: React.FC<{ s: TerminalForgetState; lang: Lang }> = ({ s, lang }) => {
  const c = s.price.card;
  if (c <= 0) return null;
  return (
    <g opacity={c} transform={`translate(960 485) scale(${0.94 + 0.06 * c}) translate(-960 -485)`}>
      <rect x={360} y={315} width={1200} height={340} rx={32} fill={C.card} stroke={alpha(C.accent, 0.6)} strokeWidth={3} />
      <text x={960} y={455} textAnchor="middle" fontSize={68} fontWeight={800} fill={C.text}>
        {tx(LABELS.card1, lang)}
      </text>
      <text x={960} y={575} textAnchor="middle" fontSize={88} fontWeight={800} fill="url(#tf-grad-text)" opacity={s.price.line2} transform={`translate(0 ${(1 - s.price.line2) * 20})`}>
        {tx(LABELS.card2, lang)}
      </text>
    </g>
  );
};

/**
 * Chapter 6 (cut B): teach the game into the AI. One picture across the modes
 * train → terminal → meters → mix → price (blend between them).
 */
export const TerminalForget: React.FC<AnimProps & TerminalForgetProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const frame = Math.max(0, Math.round(p.t * FPS));
  const { w, h } = designOf(p.vertical);
  const inner = (
    <g>
      <g opacity={s.price.dim}>
        <Phone s={s} />
        <Flying s={s} />
        <Terminal s={s} frame={frame} />
      </g>
      <Slider s={s} lang={p.lang} />
      <Meters s={s} lang={p.lang} />
      <PriceCard s={s} lang={p.lang} />
    </g>
  );
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, fontFamily }}>
      <defs>
        <linearGradient id="tf-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.accent} />
          <stop offset="1" stopColor={C.accent2} />
        </linearGradient>
        <linearGradient id="tf-grad-text" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.accentText} />
          <stop offset="1" stopColor={C.accent2} />
        </linearGradient>
      </defs>
      {p.vertical ? <g transform={fitInto(stageBox(false), stageBox(true)).transform}>{inner}</g> : inner}
    </svg>
  );
};
