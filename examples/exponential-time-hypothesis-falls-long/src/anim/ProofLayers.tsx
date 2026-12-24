import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { ANSWER_LINES, FILE_LINES, LAYOUT, PARA_LINES, frameState, type Box, type ProofLayersProps } from './ProofLayers.state.ts';
import { LandStage } from './land.tsx';
import { gradientText } from './Stage.tsx';

export { frameState };
export type { ProofLayersProps };

const GREEN = '#34d399';
const AMBER = '#f59e0b';
const MONO = "ui-monospace, 'JetBrains Mono', monospace";
// Widths (as fractions) of the drawn text lines, so every file and paragraph looks written.
const WIDTHS = [0.82, 0.64, 0.9, 0.55, 0.77, 0.7, 0.86, 0.5, 0.74, 0.6];

const boxStyle = (b: Box): React.CSSProperties => ({ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, opacity: b.o });

const Bar: React.FC<{ w: number; color?: string; h?: number }> = ({ w, color = alpha(C.muted, 0.35), h = 14 }) => (
  <div style={{ width: `${w * 100}%`, height: h, borderRadius: h / 2, background: color }} />
);

/** A Lean file: header, written lines, a tick per checked line, and the checker running down. */
const LeanFile: React.FC<{ b: Box; lab: string; labOn: number; note: string; noteOn: number; ticks: number[]; checker: number }> = ({ b, lab, labOn, note, noteOn, ticks, checker }) => {
  const top = 74;
  const row = (b.h - top - 90) / FILE_LINES;
  const running = checker > 0 && checker < FILE_LINES;
  return (
    <div style={boxStyle(b)}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22, background: alpha(C.card, 0.96), border: `3px solid ${alpha(C.accentText, 0.45)}` }} />
      <div style={{ position: 'absolute', left: 28, top: 18, fontSize: 32, fontWeight: 800, color: C.accentText, fontFamily: MONO }}>Lean</div>
      <div style={{ position: 'absolute', right: 28, top: 20, fontSize: 30, fontWeight: 700, color: C.text, opacity: labOn }}>{lab}</div>
      {ticks.map((tk, i) => (
        <div key={i} style={{ position: 'absolute', left: 28, right: 80, top: top + i * row + row / 2 - 7, display: 'flex' }}>
          <Bar w={WIDTHS[i % WIDTHS.length]} color={tk > 0.5 ? alpha(C.text, 0.5) : alpha(C.muted, 0.3)} />
          <div style={{ position: 'absolute', right: -56, top: -18, fontSize: 36, fontWeight: 800, color: GREEN, opacity: tk, transform: `scale(${0.6 + 0.4 * tk})` }}>✓</div>
        </div>
      ))}
      {running ? <div style={{ position: 'absolute', left: 14, right: 14, top: top + checker * row, height: 4, borderRadius: 2, background: C.accentText }} /> : null}
      <div style={{ position: 'absolute', left: 28, right: 28, bottom: 22, fontSize: 30, fontWeight: 600, color: C.muted, opacity: noteOn, whiteSpace: 'nowrap' }}>{note}</div>
    </div>
  );
};

/** The paper: a stack of pages with written lines. */
const Paper: React.FC<{ b: Box; label: string }> = ({ b, label }) => (
  <div style={boxStyle(b)}>
    {[2, 1].map((k) => (
      <div key={k} style={{ position: 'absolute', left: k * 14, top: -k * 14, width: b.w - 28, height: b.h - 28, borderRadius: 14, background: alpha(C.text, 0.06 + 0.03 * (2 - k)), border: `2px solid ${alpha(C.muted, 0.3)}` }} />
    ))}
    <div style={{ position: 'absolute', left: 0, top: 0, width: b.w - 28, height: b.h - 28, borderRadius: 14, background: '#e9ecf3', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 30, top: 22, fontSize: 30, fontWeight: 800, color: '#1e1b4b' }}>{label}</div>
      {Array.from({ length: 11 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 30, right: 30, top: 80 + i * 30 }}>
          <Bar w={WIDTHS[(i + 3) % WIDTHS.length]} color={alpha('#334155', 0.35)} h={11} />
        </div>
      ))}
    </div>
  </div>
);

/** A generic reader: head and shoulders, drawn. */
/** A reviewer's magnifying glass (people check the statement; no generic silhouettes). */
const Person: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={110} height={130} viewBox="0 0 110 130" style={{ position: 'absolute', left: x - 55, top: y }}>
    <circle cx={46} cy={46} r={32} fill={alpha(C.accentText, 0.12)} stroke={C.accentText} strokeWidth={9} />
    <path d="M70 70 L100 118" stroke={C.accentText} strokeWidth={14} strokeLinecap="round" />
    <path d="M30 36 Q38 26 50 26" stroke={alpha(C.text, 0.6)} strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);

/** The paragraph for models; in the prove scene it sits in a prompt box and ends "Prove it.". */
const Paragraph: React.FC<{ b: Box; header: number; prompt: number; proveIt: number }> = ({ b, header, prompt, proveIt }) => {
  const text = 'Prove it.';
  const shown = text.slice(0, Math.round(proveIt * text.length));
  return (
    <div style={boxStyle(b)}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22, background: alpha(C.card, 0.97), border: `3px solid ${alpha(prompt > 0.5 ? C.accentText : C.muted, 0.55)}` }} />
      <div style={{ position: 'absolute', left: 30, right: 30, top: 22, fontSize: 24, fontWeight: 600, color: C.muted, opacity: header * (1 - prompt), whiteSpace: 'nowrap', overflow: 'hidden' }}>
        “The key idea, in condensed form interpretable by AI models”
      </div>
      <div style={{ position: 'absolute', left: 30, top: 22, fontSize: 26, fontWeight: 700, color: C.accentText, opacity: prompt }}>prompt</div>
      <div style={{ position: 'absolute', left: 30, right: 30, top: 70, fontSize: Math.min(34, b.w / 23), fontWeight: 800, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden' }}>The exponential time hypothesis is false!</div>
      {Array.from({ length: PARA_LINES }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 30, right: 30, top: 136 + i * Math.min(34, (b.h - 230) / PARA_LINES) }}>
          <Bar w={WIDTHS[(i + 5) % WIDTHS.length]} h={12} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 30, bottom: 26 + 60 * prompt, fontSize: 40, fontWeight: 900, color: C.text, fontFamily: MONO, whiteSpace: 'pre' }}>
        {shown}
        {proveIt > 0 && proveIt < 1 ? <span style={{ color: C.accentText }}>▌</span> : null}
      </div>
      {/* The prompt's send bar. */}
      <div style={{ position: 'absolute', left: 20, right: 20, bottom: 16, height: 48, borderRadius: 24, border: `2px solid ${alpha(C.muted, 0.35)}`, opacity: prompt }}>
        <div style={{ position: 'absolute', right: 6, top: 5, width: 34, height: 34, borderRadius: 17, background: C.accent, color: C.text, fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>↑</div>
      </div>
    </div>
  );
};

/** The model's answer streaming in. */
const Answer: React.FC<{ b: Box; model: number; lines: number[]; caveat: number }> = ({ b, model, lines, caveat }) => (
  <div style={boxStyle(b)}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 22, background: alpha(C.card, 0.97), border: `3px solid ${alpha(C.accentText, 0.45)}`, opacity: model }} />
    <div style={{ position: 'absolute', left: 30, top: 22, fontSize: 30, fontWeight: 800, color: C.text, opacity: model }}>Claude Opus 5.5</div>
    {lines.map((p, i) => (
      <div key={i} style={{ position: 'absolute', left: 30, right: 30, top: 92 + i * 36 }}>
        <Bar w={WIDTHS[(i + 1) % WIDTHS.length] * p} color={alpha(C.text, 0.4)} h={12} />
      </div>
    ))}
    <div style={{ position: 'absolute', left: 30, right: 30, top: 92 + ANSWER_LINES * 36 + 14, fontSize: 36, fontWeight: 800, color: C.text, fontFamily: MONO, opacity: lines[ANSWER_LINES - 1] }}>
      3-SAT in 2<sup style={{ fontSize: 24 }}>δn</sup>, any δ &gt; 0
    </div>
    <div style={{ position: 'absolute', left: 30, top: 92 + ANSWER_LINES * 36 + 84, padding: '6px 18px', borderRadius: 16, border: `2px solid ${AMBER}`, color: AMBER, fontSize: 25, fontWeight: 700, opacity: caveat, whiteSpace: 'nowrap' }}>
      a weaker form · from the paragraph alone
    </div>
  </div>
);

/** One slab of the stack: an icon and what the layer is for. */
const Slab: React.FC<{ y: number; h: number; w: number; on: number; title: string; who: string; icon: React.ReactNode; color: string }> = ({ y, h, w, on, title, who, icon, color }) => (
  <div style={{ position: 'absolute', left: 0, top: y - (1 - on) * 120, width: w, height: h, opacity: on, borderRadius: 20, background: alpha(C.card, 0.97), border: `3px solid ${color}`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', boxSizing: 'border-box' }}>
    <div style={{ width: 70, display: 'flex', justifyContent: 'center' }}>{icon}</div>
    <div style={{ fontSize: 40, fontWeight: 800, color: C.text, whiteSpace: 'nowrap' }}>{title}</div>
    <div style={{ marginLeft: 'auto', fontSize: 30, fontWeight: 600, color: C.muted, whiteSpace: 'nowrap' }}>{who}</div>
  </div>
);

const PagesIcon = () => (
  <svg width={56} height={62} viewBox="0 0 56 62">
    <rect x={10} y={2} width={42} height={54} rx={5} fill={alpha(C.text, 0.25)} />
    <rect x={2} y={8} width={42} height={54} rx={5} fill="#e9ecf3" />
    {[20, 30, 40].map((yy) => <rect key={yy} x={9} y={yy} width={28} height={4} rx={2} fill="#94a3b8" />)}
  </svg>
);
const FileIcon = () => (
  <svg width={56} height={62} viewBox="0 0 56 62">
    <rect x={4} y={2} width={48} height={58} rx={6} fill="none" stroke={C.accentText} strokeWidth={4} />
    <path d="M14 33 L24 43 L42 21" fill="none" stroke={GREEN} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const LineIcon = () => (
  <svg width={56} height={40} viewBox="0 0 56 40">
    <rect x={2} y={4} width={52} height={32} rx={8} fill="none" stroke={C.accent2} strokeWidth={4} />
    <rect x={10} y={17} width={36} height={5} rx={2.5} fill={C.accent2} />
  </svg>
);

/** Chapter 9: what Lean checks, what people check, and the paragraph written for a model. */
export const ProofLayers: React.FC<AnimProps & ProofLayersProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const P = s.pieces;
  const lean = s.mode === 'lean';
  // The gap overlay keeps the review layout while it fades out in the paragraph scene.
  const gapL = LAYOUT.review.fileB.x + LAYOUT.review.fileB.w;
  const gapR = LAYOUT.review.paper.x;
  const gapC = (gapL + gapR) / 2;
  const slabW = P.stack.w;
  const st = P.stack;
  return (
    <LandStage vertical={p.vertical}>
      <LeanFile b={P.fileA} lab="OpenAI" labOn={1} note="a slightly weaker bound" noteOn={s.notes} ticks={s.ticks} checker={s.checker} />
      <LeanFile b={P.fileB} lab="Anthropic" labOn={lean ? 1 : 0} note="the main theorem" noteOn={lean ? s.notes : 0} ticks={s.ticks} checker={s.checker} />
      <Paper b={P.paper} label="paper" />
      {s.mode === 'review' || (s.mode === 'paragraph' && s.gap > 0) ? (
        <div style={{ opacity: s.mode === 'paragraph' ? s.gap : 1 }}>
          {/* The gap between file and paper that no machine checks. */}
          <svg width={1600} height={690} viewBox="0 0 1600 690" style={{ position: 'absolute', inset: 0, opacity: s.gap }}>
            <line x1={gapL + 16} y1={200} x2={gapR - 16} y2={200} stroke={C.muted} strokeWidth={4} strokeDasharray="14 12" />
          </svg>
          <div style={{ position: 'absolute', left: gapC - 38, top: 162, width: 76, height: 76, borderRadius: 38, border: `4px solid ${C.muted}`, background: C.bg0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.text, opacity: s.gap }}>?</div>
          <div style={{ position: 'absolute', left: gapL + 10, width: gapR - gapL - 20, top: 30, textAlign: 'center', fontSize: 30, fontWeight: 700, color: AMBER, opacity: s.noMachine, lineHeight: 1.2 }}>
            no machine checks this
          </div>
          {[0, 1].map((i) => {
            const walk = Math.min(1, Math.max(0, s.people * 1.25 - i * 0.25));
            return walk > 0 ? (
              <div key={i} style={{ opacity: walk }}>
                <Person x={gapC + (i === 0 ? -60 : 60) + (1 - walk) * (i === 0 ? -80 : 80)} y={290 + (1 - walk) * 60} />
              </div>
            ) : null;
          })}
          <div style={{ position: 'absolute', left: gapL + 10, width: gapR - gapL - 20, top: 440, textAlign: 'center', opacity: s.names, lineHeight: 1.25 }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: C.text }}>Impagliazzo &amp; Paturi</div>
            <div style={{ fontSize: 26, fontWeight: 600, color: C.muted }}>made the bet in 1999</div>
          </div>
        </div>
      ) : null}
      <Paragraph b={P.card} header={s.forModels} prompt={s.prompt} proveIt={s.proveIt} />
      <Answer b={P.answer} model={s.model} lines={s.answerLines} caveat={s.caveat} />
      {st.o > 0 ? (
        <div style={{ position: 'absolute', left: st.x, top: st.y, width: slabW, height: st.h, opacity: st.o }}>
          <Slab y={st.h - 170} h={170} w={slabW} on={s.slabs[0]} title="49 pages" who="for people" icon={<PagesIcon />} color={alpha(C.muted, 0.6)} />
          <Slab y={st.h - 170 - 24 - 140} h={140} w={slabW} on={s.slabs[1]} title="a Lean file" who="for the checker" icon={<FileIcon />} color={alpha(C.accentText, 0.7)} />
          <Slab y={st.h - 170 - 24 - 140 - 24 - 110} h={110} w={slabW} on={s.slabs[2]} title="1 paragraph" who="for a model" icon={<LineIcon />} color={C.accent2} />
        </div>
      ) : null}
      {s.mode === 'verdict' ? (
        <div style={{ position: 'absolute', left: 820, top: 170, width: 720 }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.text, lineHeight: 1.15, opacity: s.quote, transform: `translateY(${(1 - s.quote) * 16}px)` }}>
            Two labs, the same week, <span style={gradientText}>the same bound.</span>
          </div>
          <div style={{ marginTop: 30, fontSize: 32, fontWeight: 600, color: C.muted, opacity: s.pending }}>The bet is false, pending the human review now under way.</div>
        </div>
      ) : null}
    </LandStage>
  );
};
