// Prompts: the two prompts (hook, stakes, verdict) and the closing rule. State in Prompts.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { BURST_FLY, BURST_GAP, BURST_LEN, BURST_N, frameState, type PromptsFrame, type PromptsProps } from './Prompts.state.ts';
import { AMBER, Block, Check, Chip, Coin, Cross, DocCard, GREEN, H, INK, Ink, PAPER, RED, W } from './draw.tsx';

/** Columns 380 wide with a 150 px gap between them, so the pulsing "?" fits in the gap without
 * touching either prompt's blocks. */
const COL_W = 380;
const LEFT = 25;
const RIGHT = 555;
const SLOT_H = 118;
/** Grid and column labels sit 30 lower than the chips above them ("the obvious fix?", "same notes ✓
 * exact") so there are >= 24 px of air between those chips and "prompt 1 / prompt 2". */
const SLOT_TOP = 160;
const LABEL_Y = 124;
const slotY = (i: number) => SLOT_TOP + i * (SLOT_H + 18);
/** Centre of a tag under a block: left of the number badge (which sits at x + COL_W - 34). */
const TAG_X = (x: number) => x + 150;
/** The gap between the two prompts, where the dashed "reuse" path runs. */
const GAP_X = (LEFT + COL_W + RIGHT) / 2;

const Num: React.FC<{ x: number; y: number; n: number; on?: number }> = ({ x, y, n, on = 0 }) => (
  <g>
    <circle cx={x} cy={y} r={24} fill={on > 0.01 ? alpha(C.accent, 0.9) : C.card} stroke={on > 0.01 ? C.accentText : alpha(C.muted, 0.6)} strokeWidth={4} />
    <text x={x} y={y + 10} textAnchor="middle" fontSize={28} fontWeight={800} fill={C.text}>
      {n}
    </text>
  </g>
);

/** What the four changing blocks say once the hook names them: real per-call content. */
const pad = (n: number) => String(n % 60).padStart(2, '0');
const NEWS = ['rain in Leeds', 'markets up', 'new phone out', 'match tonight'];
const changingLabel = (i: number, tick: number): string => {
  const k = tick + i * 2;
  if (i === 0) return `time 09:14:${pad(7 + k)}`;
  if (i === 1) return `user #${4821 + ((k * 337) % 5000)}`;
  if (i === 2) return `session ${((k * 2654435761) >>> 0).toString(16).slice(0, 6)}`;
  return `news: ${NEWS[k % NEWS.length]}`;
};

const Answer: React.FC<{ x: number; y: number; p: number; bad: number; wobble: number; label: string; tail?: number }> = ({ x, y, p, bad, wobble, label, tail = 85 }) => {
  if (p <= 0.01) return null;
  return (
    <g opacity={p} transform={`translate(${x} ${y}) rotate(${wobble}) scale(${0.8 + 0.2 * p})`}>
      <path d={`M -150 -50 L 150 -50 Q 170 -50 170 -30 L 170 30 Q 170 50 150 50 L -60 50 L -100 ${tail} L -95 50 L -150 50 Q -170 50 -170 30 L -170 -30 Q -170 -50 -150 -50 Z`} fill={C.card} stroke={bad > 0.5 ? RED : alpha(C.muted, 0.8)} strokeWidth={5} />
      <text x={-140} y={-8} fontSize={32} fontWeight={800} fill={C.text}>
        {label}
      </text>
      <rect x={-140} y={12} width={230} height={12} rx={6} fill={alpha(C.muted, 0.5)} />
      <Cross x={130} y={36} p={bad} size={90} />
    </g>
  );
};

const TwoPrompts: React.FC<{ f: PromptsFrame; mode: PromptsProps['mode'] }> = ({ f, mode }) => {
  const docGhostFrom = { x: LEFT, y: slotY(0) };
  const docGhostTo = { x: RIGHT, y: slotY(4) };
  const gx = docGhostFrom.x + (docGhostTo.x - docGhostFrom.x) * f.ghost;
  const gy = docGhostFrom.y + (docGhostTo.y - docGhostFrom.y) * f.ghost - Math.sin(Math.PI * f.ghost) * 120;
  const hiScale = (h: number) => 1 + 0.06 * h;
  // hook camera (identity in the other modes), clipped to the stage so a zoom never spills out
  const zoomed = mode === 'hook';
  const cam = `translate(${W / 2} ${H / 2}) scale(${f.camS}) translate(${-f.camX} ${-f.camY})`;
  return (
    <g>
      {zoomed && (
        <defs>
          <clipPath id="hook-cam">
            {/* top at stage y -14 = frame y 222: nothing enters the ~220 px the app covers */}
            <rect x={-60} y={-14} width={W + 120} height={H + 14} />
          </clipPath>
        </defs>
      )}
      {/* the hook's label stays in screen space, outside the camera */}
      {f.frontLabel > 0.01 && <Chip x={RIGHT + COL_W / 2 - 40} y={36} text="changes every call" color={AMBER} p={f.frontLabel} font={32} />}
      <g clipPath={zoomed ? 'url(#hook-cam)' : undefined}>
      <g transform={zoomed ? cam : undefined}>
      {/* left prompt: the document first */}
      <g opacity={f.leftOn}>
        <text x={LEFT + COL_W / 2} y={LABEL_Y} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>
          prompt 1
        </text>
        <g transform={`translate(${LEFT + COL_W / 2} ${slotY(0) + SLOT_H / 2}) scale(${hiScale(f.leftHi)}) translate(${-(LEFT + COL_W / 2)} ${-(slotY(0) + SLOT_H / 2)})`}>
          <DocCard x={LEFT} y={slotY(0)} w={COL_W} h={SLOT_H} glow={GREEN} glowOn={Math.max(0.55, f.leftHi)} />
        </g>
        {[1, 2, 3, 4].map((i) => (
          <Block key={i} x={LEFT} y={slotY(i)} w={COL_W} h={SLOT_H} seed={i * 2} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <Num key={i} x={LEFT + COL_W - 34} y={slotY(i) + SLOT_H - 30} n={i + 1} on={i === 0 ? f.leftHi : 0} />
        ))}
      </g>
      {/* right prompt: four blocks that change every call, then the same document fifth */}
      <g opacity={f.rightOn}>
        <text x={RIGHT + COL_W / 2} y={LABEL_Y} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>
          prompt 2
        </text>
        {[0, 1, 2, 3].map((i) => (
          <Block
            key={i}
            x={RIGHT}
            y={slotY(i)}
            w={COL_W}
            h={SLOT_H}
            seed={f.tick + i * 3}
            changing={f.changing > 1.05 ? 1 : (f.tick + i) % 4 === 0 ? 1 : 0}
            label={f.rewrite > 0.5 ? changingLabel(i, f.tick) : undefined}
            labelColor={f.rewrite > 0.5 ? AMBER : undefined}
          />
        ))}
        <g transform={`translate(${RIGHT + COL_W / 2} ${slotY(4) + SLOT_H / 2}) scale(${hiScale(f.rightHi)}) translate(${-(RIGHT + COL_W / 2)} ${-(slotY(4) + SLOT_H / 2)})`}>
          <DocCard x={RIGHT} y={slotY(4)} w={COL_W} h={SLOT_H} glow={mode === 'verdict' ? '#64748b' : RED} glowOn={Math.max(mode === 'verdict' ? f.rightGrey : 0.55, f.rightHi)} grey={f.rightGrey} />
        </g>
        {[0, 1, 2, 3, 4].map((i) => (
          <Num key={i} x={RIGHT + COL_W - 34} y={slotY(i) + SLOT_H - 30} n={i + 1} on={i === 4 ? f.rightHi : 0} />
        ))}
      </g>

      {/* hook: "FULL PRICE" slammed where the "full price" tag hangs, under the fifth document; the
          tag fades as it lands, so there is one mark and nothing over the card's lines */}
      <g opacity={f.rightOn}>
        <Ink x={TAG_X(RIGHT)} y={slotY(4) + SLOT_H + 34} text="FULL PRICE" p={f.fullStamp} color={RED} font={40} rot={-6} />
      </g>

      {/* price tags */}
      {/* price tags hang under their block, left of the number badge so the badge stays readable */}
      {/* except the green one: it is stuck on the document card itself, over its text lines and
          left of the badge, so it never covers block 2 below; on "a tenth" it bobs a few px */}
      <g transform={`translate(0 ${16 * Math.max(0, f.tag10 - 1)})`} opacity={f.leftOn}>
        <Chip x={LEFT + 16 + 144} y={slotY(0) + 86} text="10 % of the price" color={GREEN} p={Math.min(1, f.tag10)} font={25} rot={-2} fill={alpha('#14532d', 0.95)} />
      </g>
      <g transform={`rotate(${f.shake} ${TAG_X(RIGHT)} ${slotY(4) + SLOT_H + 14})`} opacity={f.rightOn}>
        <Chip x={TAG_X(RIGHT)} y={slotY(4) + SLOT_H + 14} text="full price" color={RED} p={f.tagFull} font={36} rot={-4} fill={alpha('#7f1d1d', 0.95)} />
      </g>
      {/* hook: on "a tenth" a coin pops out of the green tag and shrinks away */}
      {f.coinFly > 0.001 && f.coinFly < 0.999 && (
        <Coin opacity={(1 - f.coinFly * f.coinFly) * f.leftOn} x={LEFT + 300 + 60 * f.coinFly} y={slotY(0) + 80 - 150 * f.coinFly + 90 * f.coinFly * f.coinFly} r={34 * (1 - 0.75 * f.coinFly)} />
      )}
      {f.coinOn > 0.01 &&
        [0, 1, 2].map((i) => {
          const ph = (f.coinPhase + i / 3) % 1;
          return <Coin key={i} x={RIGHT + COL_W / 2 + 150 + (i - 1) * 20} y={slotY(4) + SLOT_H + 20 + ph * 110} r={20} opacity={f.coinOn * (1 - ph)} />;
        })}

      {/* hook: the four blocks in front of the fifth document, which change on every call */}
      {f.front > 0.01 && (
        <g opacity={f.front * f.rightOn}>
          <path
            d={`M ${RIGHT + COL_W + 22} ${slotY(0) + 4} L ${RIGHT + COL_W + 40} ${slotY(0) + 4} L ${RIGHT + COL_W + 40} ${slotY(3) + SLOT_H - 4} L ${RIGHT + COL_W + 22} ${slotY(3) + SLOT_H - 4}`}
            fill="none"
            stroke={AMBER}
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* the question */}
      {f.qOn > 0.01 && (
        <g opacity={f.qOn} transform={`translate(${(LEFT + COL_W + RIGHT) / 2} ${500 + 40 * f.qBig}) scale(${f.qPulse * (1 + 0.1 * f.qBig)})`}>
          {/* r 52 x 1.1 (why) x 1.12 (pulse) = 64 at most: always inside the 150 px gap, never on a card */}
          <circle cx={0} cy={-40} r={52} fill={alpha(C.accent, 0.25 + 0.5 * f.qBig)} stroke={C.accentText} strokeWidth={5} />
          <text x={0} y={-7} textAnchor="middle" fontSize={92} fontWeight={900} fill={C.text}>
            ?
          </text>
        </g>
      )}

      {/* the obvious fix: reuse the cached copy wherever the document lands */}
      {f.fixLabel > 0.01 && <Chip x={480} y={36} text="the obvious fix?" color={AMBER} p={f.fixLabel} font={34} />}
      {f.ghost > 0.01 && (
        <g>
          {/* out of the first document's right edge, down the gap between the prompts, into the fifth slot */}
          <path
            d={`M ${LEFT + COL_W + 8} ${slotY(0) + SLOT_H / 2} C ${GAP_X + 10} ${slotY(0) + SLOT_H / 2} ${GAP_X - 10} ${slotY(4) + SLOT_H / 2} ${RIGHT - 8} ${slotY(4) + SLOT_H / 2}`}
            fill="none"
            stroke={GREEN}
            strokeWidth={6}
            strokeDasharray="16 14"
            opacity={0.7 * Math.min(1, f.ghost * 3)}
          />
          <DocCard x={gx} y={gy} w={COL_W} h={SLOT_H} label="cached copy" glow={f.rightGrey > 0.5 ? '#64748b' : GREEN} glowOn={1} grey={f.rightGrey} />
          {f.ghost > 0.95 && <Num x={RIGHT + COL_W - 34} y={slotY(4) + SLOT_H - 30} n={5} />}
        </g>
      )}
      {mode === 'stakes' && <Answer x={RIGHT + COL_W / 2 - 20} y={980} p={f.answer} bad={f.answerBad} wobble={0} label="answer" />}

      {/* verdict */}
      {/* verdict chips sit in the margins: above the first prompt (its document is right below) and
          under the fifth block, never on the blocks. "same notes" at y 36 like "the obvious fix?", so its
          top edge stays below the ~220 px the app covers (≈ 236 px on the frame) */}
      {f.sameNotes > 0.01 && <Chip x={LEFT + 120} y={36} text="same notes" color={GREEN} p={f.sameNotes} font={34} rot={-3} fill={alpha('#14532d', 0.95)} />}
      <Check x={LEFT + 290} y={50} p={f.exact} size={72} />
      {f.exact > 0.01 && (
        <text x={LEFT + 326} y={44} fontSize={38} fontWeight={800} fill={GREEN} opacity={f.exact}>
          exact
        </text>
      )}
      {f.notesNe > 0.01 && <Chip x={TAG_X(RIGHT)} y={slotY(4) + SLOT_H + 64} text="notes ≠" color="#94a3b8" p={f.notesNe} font={38} rot={-3} fill={alpha('#1e293b', 0.97)} />}
      {/* raised 14 (no more: "notes ≠" sits just above) with a shorter tail, so its lowest point,
          wobble included, keeps ≥ 30 px of air above the caption band */}
      {mode === 'verdict' && <Answer x={RIGHT + COL_W / 2 - 20} y={998} tail={68} p={f.answer} bad={0} wobble={f.wobble} label="answer?" />}
      {f.gaugeOn > 0.01 && (
        <g opacity={f.gaugeOn} transform="translate(240 990)">
          <path d="M -130 0 A 130 130 0 0 1 130 0" fill="none" stroke={alpha(C.muted, 0.5)} strokeWidth={22} strokeLinecap="round" />
          <path d="M -130 0 A 130 130 0 0 1 -65 -112" fill="none" stroke={GREEN} strokeWidth={22} strokeLinecap="round" />
          <path d="M 65 -112 A 130 130 0 0 1 130 0" fill="none" stroke={RED} strokeWidth={22} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={-112} stroke={C.text} strokeWidth={9} strokeLinecap="round" transform={`rotate(${f.needle})`} />
          <circle cx={0} cy={0} r={16} fill={C.text} />
          <text x={0} y={62} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.text}>
            depends on the task
          </text>
        </g>
      )}
      </g>
      </g>
    </g>
  );
};

/** v4 cold open: the prompt (left) and the "AI API bill" (right). */
const PX = 24;
const PW = 400;
const BX = 540;
const BW = 396;
const BY = 96;
const BH = 760;
const ROW_A = 360;
const ROW_B = 560;
/** Blocks of a prompt: instructions, the date, the document, the user's question. */
const P_BLOCKS = { instr: { y: 200, h: 120 }, date: { y: 340, h: 100 }, doc: { y: 460, h: 150 }, q: { y: 630, h: 100 } };
/** The words flying into the bill: one lane, from just right of the prompt, arcing over the gap into
 * the top edge of the bill and fading out above it, so they never cross the bill's lines, the
 * prompt's blocks or each other (three, a third of the lane apart: ~120 px, more than a token's width). */
const TOKENS = [0, 1 / 3, 2 / 3].map((k) => ({ x0: PX + PW + 40, y0: 110, x1: BX + 300, k }));
/** The bill hook centred in the stage: its content (words' arc, call 1 nudged up, bill, "?") spans
 * y 35–856 (centre 445) and x 24–936. The width is already the stage's (72 px side margins), so it
 * can only grow 2 % before the bill reaches the right-hand action rail. */
const HOOK_ZOOM = 'translate(480 548) scale(1.02) translate(-480 -445)';

const PromptCard: React.FC<{ x: number; y: number; label: string; date: string; dateHi: number; frontHi: number; docHi: number; eye: number; dim?: number }> = ({
  x,
  y,
  label,
  date,
  dateHi,
  frontHi,
  docHi,
  eye,
  dim = 0,
}) => (
  <g transform={`translate(${x} ${y})`} opacity={1 - 0.65 * dim}>
    <rect x={PX} y={130} width={PW} height={630} rx={28} fill={C.card} stroke={alpha(C.muted, 0.6)} strokeWidth={4} />
    <text x={PX + 26} y={176} fontSize={32} fontWeight={800} fill={C.muted}>
      {label}
    </text>
    <Block x={PX + 20} y={P_BLOCKS.instr.y} w={PW - 40} h={P_BLOCKS.instr.h} seed={1} label="instructions" />
    <Block x={PX + 20} y={P_BLOCKS.date.y} w={PW - 40} h={P_BLOCKS.date.h} seed={4} label={date} labelColor={dateHi > 0.05 ? AMBER : undefined} changing={dateHi > 0.05 ? 1 : 0} />
    {frontHi > 0.01 && (
      <rect x={PX + 8} y={P_BLOCKS.instr.y - 12} width={PW - 16} height={P_BLOCKS.date.y + P_BLOCKS.date.h - P_BLOCKS.instr.y + 24} rx={24} fill="none" stroke={AMBER} strokeWidth={7} opacity={frontHi} />
    )}
    <DocCard x={PX + 20} y={P_BLOCKS.doc.y} w={PW - 40} h={P_BLOCKS.doc.h} glow={C.accentText} glowOn={docHi} />
    {/* the eye that has read this document before */}
    {eye > 0.01 && (
      <g opacity={eye} transform={`translate(${PX + PW - 78} ${P_BLOCKS.doc.y + 108}) scale(${0.6 + 0.4 * eye})`}>
        <ellipse cx={0} cy={0} rx={36} ry={22} fill={C.text} stroke={INK} strokeWidth={5} />
        <circle cx={5} cy={2} r={12} fill={C.accent} />
        <circle cx={7} cy={0} r={5} fill={INK} />
      </g>
    )}
    <Block x={PX + 20} y={P_BLOCKS.q.y} w={PW - 40} h={P_BLOCKS.q.h} seed={7} label="question" />
  </g>
);

const BillLine: React.FC<{ y: number; pct: string; color: string; dark: string; on: number; pop: number; shake?: number }> = ({ y, pct, color, dark, on, pop, shake = 0 }) => {
  const px = BX + BW - 96;
  return (
    <g>
      <rect x={BX + 18} y={y - 52} width={BW - 36} height={92} rx={16} fill={alpha(color, 0.06 + 0.16 * on + 0.3 * pop)} stroke={color} strokeWidth={3 + 3 * on} opacity={0.45 + 0.55 * on} />
      <text x={BX + 40} y={y + 8} fontSize={34} fontWeight={800} fill={INK} opacity={0.6 + 0.4 * on}>
        document
      </text>
      {/* the stamp punch: scale 1 -> 1.08 -> 1 with a flash ring that opens out a little; kept small
          so the pill never covers "document" nor leaves the bill */}
      <g transform={`translate(${px} ${y - 4}) rotate(${shake}) scale(${1 + 0.08 * pop})`}>
        {pop > 0.01 && <rect x={-66 - 8 * pop} y={-32 - 8 * pop} width={132 + 16 * pop} height={64 + 16 * pop} rx={32} fill="none" stroke="#ffffff" strokeWidth={8} opacity={0.9 * pop} />}
        <rect x={-66} y={-32} width={132} height={64} rx={26} fill={on > 0.5 ? dark : alpha(color, 0.2)} stroke={pop > 0.3 ? '#ffffff' : color} strokeWidth={5} opacity={0.5 + 0.5 * on} />
        <text x={0} y={13} textAnchor="middle" fontSize={36} fontWeight={900} fill={on > 0.5 ? C.text : color} opacity={0.6 + 0.4 * on}>
          {pct}
        </text>
      </g>
    </g>
  );
};

/** "a tenth": call 2's document (its card, x 44-404, y 474-624 once slid in) to the green pill. */
const BURST_FROM = { x: 360, y: 530 };
const BURST_TO = { x: BX + BW - 96, y: ROW_A - 4 };
/** "full price": the date block's right edge (call 2: y 354-454) to the red line's left edge. */
const ARROW = `M 412 404 C 486 404 476 ${ROW_B - 4} 548 ${ROW_B - 4}`;

const BillHook: React.FC<{ f: PromptsFrame }> = ({ f }) => {
  // zigzag torn bottom of the receipt
  const teeth = 11;
  const tw = BW / teeth;
  let zig = `M ${BX} ${BY + 18} Q ${BX} ${BY} ${BX + 18} ${BY} L ${BX + BW - 18} ${BY} Q ${BX + BW} ${BY} ${BX + BW} ${BY + 18} L ${BX + BW} ${BY + BH}`;
  for (let i = teeth - 1; i >= 0; i--) zig += ` L ${BX + i * tw + tw / 2} ${BY + BH - 18} L ${BX + i * tw} ${BY + BH}`;
  zig += ' Z';
  const slide = f.call2;
  return (
    <g transform={HOOK_ZOOM}>
      {/* call 1 stays behind, nudged up and dimmed, once call 2 slides in over it */}
      <PromptCard x={-12 * slide} y={-46 * slide} label="call 1" date="date: 2 Dec, 09:14" dateHi={0} frontHi={0} docHi={0} eye={f.readEye * (1 - slide)} dim={slide} />
      {slide > 0.01 && (
        <g opacity={Math.min(1, slide * 2)}>
          <PromptCard
            x={-460 * (1 - slide)}
            y={14 * slide}
            label="call 2"
            date={f.dateTick ? 'date: 2 Dec, 09:15' : 'date: 2 Dec, 09:14'}
            dateHi={f.dateFlash}
            frontHi={f.frontHi}
            docHi={Math.max(0.35, f.burstA > 0 && f.burstA < 1 ? 1 : 0, f.popA)}
            eye={f.readEye}
          />
        </g>
      )}

      {/* the bill */}
      <g>
        <path d={zig} fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <text x={BX + BW / 2} y={BY + 62} textAnchor="middle" fontSize={40} fontWeight={900} fill={INK}>
          AI API bill
        </text>
        <line x1={BX + 24} x2={BX + BW - 24} y1={BY + 92} y2={BY + 92} stroke={alpha(INK, 0.5)} strokeWidth={3} strokeDasharray="10 8" />
        <text x={BX + 30} y={BY + 146} fontSize={28} fontWeight={700} fill={alpha(INK, 0.75)}>
          words billed
        </text>
        <text x={BX + BW - 30} y={BY + 146} textAnchor="end" fontSize={30} fontWeight={900} fill={INK}>
          {f.words.toLocaleString('en-US')}
        </text>
        <BillLine y={ROW_A} pct="10 %" color="#16a34a" dark="#14532d" on={f.rowA} pop={f.popA} />
        <BillLine y={ROW_B} pct="100 %" color="#dc2626" dark="#7f1d1d" on={f.rowB} pop={f.popB} shake={f.shake} />
        {f.changedNote > 0.01 && (
          <text x={BX + BW / 2} y={ROW_B + 86} textAnchor="middle" fontSize={26} fontWeight={800} fill="#b91c1c" opacity={f.changedNote}>
            1 word changed before it
          </text>
        )}
        <line x1={BX + 24} x2={BX + BW - 24} y1={BY + BH - 92} y2={BY + BH - 92} stroke={alpha(INK, 0.5)} strokeWidth={3} strokeDasharray="10 8" />
      </g>
      {/* "full price": the arrow from the changed date to the red line; it stays drawn */}
      {f.arrowB > 0.01 && (
        <g>
          <path d={ARROW} pathLength={1} fill="none" stroke="#ef4444" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${f.arrowB} 1`} />
          {f.arrowB > 0.9 && <path d={`M 528 ${ROW_B - 22} L 554 ${ROW_B - 4} L 528 ${ROW_B + 14} Z`} fill="#ef4444" opacity={(f.arrowB - 0.9) * 10} />}
        </g>
      )}
      {/* "a tenth": a burst of "word" chips from call 2's document into the green line */}
      {f.burstA > 0 && f.burstA < 1 &&
        Array.from({ length: BURST_N }, (_, i) => {
          const p = Math.max(0, Math.min(1, (f.burstA * BURST_LEN - BURST_GAP * i) / BURST_FLY));
          if (p <= 0 || p >= 1) return null;
          const e = 1 - Math.pow(1 - p, 2);
          const x = BURST_FROM.x + (BURST_TO.x - BURST_FROM.x) * e;
          const y = BURST_FROM.y + (BURST_TO.y - BURST_FROM.y) * e - Math.sin(Math.PI * p) * (30 + 12 * i) + (i - 1.5) * 22 * (1 - p);
          // a flat path through the gap between the two bill lines, so the chips stay big and never
          // cross the bill's header; they shrink only as they enter the pill
          const sc = 1.3 - 0.5 * p;
          return (
            <g key={`b${i}`} opacity={Math.min(1, (1 - p) * 6)} transform={`translate(${x} ${y}) scale(${sc})`}>
              <rect x={-38} y={-18} width={76} height={36} rx={10} fill="#4ade80" stroke={INK} strokeWidth={3} />
              <text x={0} y={8} textAnchor="middle" fontSize={20} fontWeight={800} fill={INK}>
                word
              </text>
            </g>
          );
        })}
      <Chip x={BX + BW / 2} y={ROW_A + 92} text="prompt caching" color={GREEN} p={f.caching} font={30} rot={-2} fill={alpha('#14532d', 0.95)} />

      {/* the words you send, flying from the prompt into the bill */}
      {TOKENS.map((tk, i) => {
        const ph = (f.tokPhase + tk.k) % 1;
        const x = tk.x0 + (tk.x1 - tk.x0) * ph;
        // rises early (ph^0.6) so it is above the bill's top edge before it reaches the bill's x
        const y = tk.y0 + (40 - tk.y0) * Math.pow(ph, 0.6) - Math.sin(Math.PI * ph) * 40;
        const op = f.tokOn * Math.min(1, ph * 6) * Math.min(1, (1 - ph) * 4);
        return (
          <g key={i} opacity={op} transform={`translate(${x} ${y})`}>
            <rect x={-38} y={-18} width={76} height={36} rx={10} fill={AMBER} stroke={INK} strokeWidth={3} />
            <text x={0} y={8} textAnchor="middle" fontSize={20} fontWeight={800} fill={INK}>
              word
            </text>
          </g>
        );
      })}

      {/* the question, in the gap between the prompt and the bill */}
      <g transform={`translate(${(PX + PW + BX) / 2 - 6} ${850 - 10 * f.qBig}) scale(${f.qPulse * (1 + 0.03 * f.qBig)})`}>
        <circle cx={0} cy={0} r={44} fill={alpha(C.accent, 0.3 + 0.5 * f.qBig)} stroke={C.accentText} strokeWidth={5} />
        <text x={0} y={28} textAnchor="middle" fontSize={78} fontWeight={900} fill={C.text}>
          ?
        </text>
      </g>
    </g>
  );
};

const QUESTIONS = [0.7, 0.5, 0.85, 0.6];

const Rule: React.FC<{ f: PromptsFrame }> = ({ f }) => {
  const X = 250;
  const CW = 600;
  // the frame runs 270..905; the "cached" tab sits inside it, above the first block
  const ys = [370, 510];
  const qy = 745;
  const drop = (p: number) => (1 - p) * -60;
  const qShift = (1 - f.swap) * 40;
  return (
    <g>
      {f.card > 0.01 && (
        <g opacity={f.card} transform={`translate(480 ${110 + (1 - f.card) * 30})`}>
          <rect x={-430} y={-90} width={860} height={180} rx={30} fill={C.card} stroke={C.accentText} strokeWidth={6} />
          <text x={0} y={-6} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.text}>
            Same notes
          </text>
          <text x={0} y={60} textAnchor="middle" fontSize={50} fontWeight={800} fill={C.accentText}>
            or no discount.
          </text>
        </g>
      )}
      {f.column > 0.01 && (
        <g opacity={f.column}>
          <rect x={X - 30} y={270} width={CW + 60} height={635} rx={30} fill={alpha(C.card, 0.6)} stroke={alpha(C.muted, 0.5)} strokeWidth={4} strokeDasharray="14 12" />
          {/* empty slots until each part is named */}
          {[ys[0], ys[1]].map((y, i) => (
            <rect key={i} x={X} y={y} width={CW} height={120} rx={18} fill="none" stroke={alpha(C.muted, 0.35)} strokeWidth={4} strokeDasharray="10 10" opacity={i === 0 ? 1 - f.instr : 1 - f.manual} />
          ))}
          <rect x={X} y={qy} width={CW} height={130} rx={22} fill="none" stroke={alpha(C.muted, 0.35)} strokeWidth={4} strokeDasharray="10 10" opacity={1 - f.question} />
        </g>
      )}
      {f.bracket > 0.01 && (
        <g opacity={f.bracket}>
          <path d={`M ${X - 50} 360 L ${X - 80} 360 L ${X - 80} 640 L ${X - 50} 640`} fill="none" stroke={GREEN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <text x={X - 108} y={500} textAnchor="middle" fontSize={34} fontWeight={800} fill={GREEN} transform={`rotate(-90 ${X - 108} 500)`}>
            identical
          </text>
        </g>
      )}
      {f.instr > 0.01 && (
        <g opacity={f.instr} transform={`translate(0 ${drop(f.instr)})`}>
          <Block x={X} y={ys[0]} w={CW} h={120} seed={1} label="instructions" />
          <rect x={X} y={ys[0]} width={CW} height={120} rx={18} fill="none" stroke={GREEN} strokeWidth={6} />
        </g>
      )}
      {f.manual > 0.01 && (
        <g opacity={f.manual} transform={`translate(0 ${drop(f.manual)})`}>
          <DocCard x={X} y={ys[1]} w={CW} h={120} label="reference documents" glow={GREEN} glowOn={0.9} />
        </g>
      )}
      {f.manual > 0.5 && (
        <text x={X + CW / 2} y={690} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted} opacity={f.manual}>
          · · ·
        </text>
      )}
      {f.question > 0.01 && (
        <g opacity={f.question * Math.min(1, 0.3 + f.swap)} transform={`translate(0 ${drop(f.question) + qShift})`}>
          <rect x={X} y={qy} width={CW} height={130} rx={22} fill={alpha(RED, 0.14)} stroke={RED} strokeWidth={6} />
          <text x={X + 26} y={qy + 50} fontSize={34} fontWeight={800} fill={C.text}>
            the user's question
          </text>
          <rect x={X + 26} y={qy + 76} width={(CW - 120) * QUESTIONS[f.qIndex % QUESTIONS.length]} height={14} rx={7} fill={alpha(C.text, 0.45)} />
          <circle cx={X + CW - 50} cy={qy + 65} r={34} fill={RED} stroke={INK} strokeWidth={4} />
          <text x={X + CW - 50} y={qy + 80} textAnchor="middle" fontSize={44} fontWeight={900} fill={PAPER}>
            ?
          </text>
        </g>
      )}
      {f.question > 0.5 && (
        <text x={X + CW / 2} y={960} textAnchor="middle" fontSize={40} fontWeight={800} fill={RED} opacity={f.question}>
          last
        </text>
      )}
      <Chip x={X + CW - 90} y={318} text="cached" color={GREEN} p={f.cached} font={32} rot={2} fill={alpha('#14532d', 0.95)} />
    </g>
  );
};

export const Prompts: React.FC<AnimProps & PromptsProps> = ({ t, beats, dur, vertical, mode, marksAt }) => {
  const f = frameState({ mode, marksAt }, t, beats, dur);
  const st = stageOf(vertical);
  const scale = Math.min(st.w / W, st.h / H);
  return (
    <Stage vertical={vertical} fill>
      <svg
        width={W * scale}
        height={H * scale}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', left: (st.w - W * scale) / 2, top: (st.h - H * scale) / 2, overflow: 'visible', fontFamily }}
      >
        {mode === 'rule' ? <Rule f={f} /> : mode === 'hook' ? <BillHook f={f} /> : <TwoPrompts f={f} mode={mode} />}
      </svg>
    </Stage>
  );
};
