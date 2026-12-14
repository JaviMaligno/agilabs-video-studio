// Argue once: the note "your rules", the settings path, the instruction to copy, the new chat with
// your rules in it, and the loop of going round again. See SaveRules.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { ChatWindow } from './chat.tsx';
import { Card, Chip, LFrame, Note, Para, cl, glow } from './draw.tsx';
import { lerp } from './usual.ts';
import { CRUMBS, RULES, frameState, type SaveRulesProps } from './SaveRules.state.ts';

export { frameState };
export type { SaveRulesProps };

/** The note card "your rules" with scribbled lines, at (x, y) scaled by k. */
const NoteCard: React.FC<{ x: number; y: number; k: number; write: number; opacity: number }> = ({ x, y, k, write, opacity }) =>
  opacity <= 0.001 ? null : (
    <g opacity={cl(opacity)} transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={0} y={0} width={520} height={480} rx={20} fill="#fef3c7" stroke={C.warm} strokeWidth={5} />
      <text x={40} y={84} fontSize={54} fontWeight={900} fill="#92400e">
        your rules
      </text>
      {[0, 1, 2, 3, 4].map((i) => {
        const w = [400, 360, 420, 300, 380][i];
        const p = cl(write * 5 - i);
        return p > 0 ? <path key={i} d={`M 44 ${160 + i * 62} q ${w * 0.25} -14 ${w * 0.5 * p} 0 t ${w * 0.5 * p} 0`} fill="none" stroke="#78350f" strokeWidth={7} strokeLinecap="round" /> : null;
      })}
      {write > 0 && write < 1 && (
        <g transform={`translate(${44 + 400 * ((write * 5) % 1)} ${150 + Math.min(4, Math.floor(write * 5)) * 62}) rotate(35)`}>
          <rect x={-8} y={-90} width={16} height={90} rx={4} fill={C.accent} />
          <path d="M -8 0 L 0 18 L 8 0 Z" fill="#1f2937" />
        </g>
      )}
    </g>
  );

/** The instruction card, full size at (260, 170). */
const RulesCard: React.FC<{ typed: number; opacity: number }> = ({ typed, opacity }) => (
  <g opacity={cl(opacity)}>
    <rect x={240} y={165} width={1440} height={560} rx={26} fill="#fef3c7" stroke={C.warm} strokeWidth={5} />
    <text x={290} y={235} fontSize={40} fontWeight={900} fill="#92400e">
      your rules
    </text>
    <Para x={290} y={262} text={RULES} size={40} maxChars={66} weight={600} color="#1f2937" lineH={1.38} typed={typed} />
  </g>
);

export const SaveRules: React.FC<AnimProps & SaveRulesProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const mode = p.mode ?? 'write';

  if (mode === 'write' || mode === 'path') {
    const k = lerp(1, 0.55, s.note.small);
    const x = lerp(700, 200, s.note.small);
    const y = lerp(230, 380, s.note.small);
    let cx = 620;
    return (
      <LFrame vertical={p.vertical}>
        <NoteCard x={x} y={y} k={k} write={s.note.write} opacity={s.note.opacity} />
        {mode === 'path' && (
          <>
            <text x={620} y={300} fontSize={38} fontWeight={800} fill={C.muted} opacity={s.crumbs[0]}>
              In ChatGPT:
            </text>
            {CRUMBS.map((c, i) => {
              const at = cx;
              const w = c.length * 46 * 0.56 + 46 * 1.4;
              cx += w + 50;
              return (
                <g key={c} opacity={s.crumbs[i]}>
                  {i > 0 && (
                    <text x={at - 36} y={396} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.muted}>
                      ›
                    </text>
                  )}
                  <Chip x={at} y={380} text={c} size={i === 2 ? 46 : 40} lit={i === 2 ? s.crumbs[2] : 0} color={i === 2 ? C.warm : C.accentText} />
                </g>
              );
            })}
            <text x={620} y={520} fontSize={40} fontWeight={800} fill={C.text} opacity={s.others}>
              Claude · Gemini: same kind of thing
            </text>
            <Chip x={620} y={640} text="no engineering needed" size={40} color={C.ok} opacity={s.noEng} lit={s.noEng * 0.6} />
          </>
        )}
      </LFrame>
    );
  }

  if (mode === 'text') {
    return (
      <LFrame vertical={p.vertical}>
        <RulesCard typed={s.text.typed} opacity={s.text.opacity} />
        <g opacity={s.text.desc}>
          <Note x={1680} y={775} text="Also in the description." size={32} anchor="end" color={C.text} weight={700} />
        </g>
        <g opacity={s.text.pause} style={glow(C.accentText, s.text.pause)}>
          <rect x={250} y={745} width={22} height={60} rx={4} fill={C.text} />
          <rect x={286} y={745} width={22} height={60} rx={4} fill={C.text} />
        </g>
      </LFrame>
    );
  }

  if (mode === 'lock') {
    const d = s.lock.drop;
    const k = lerp(1, 0.36, d);
    const tx = lerp(0, 230 - 240 * 0.36, d);
    const ty = lerp(0, 330 - 165 * 0.36, d);
    return (
      <LFrame vertical={p.vertical}>
        <g opacity={d}>
          <Card x={180} y={230} w={600} h={420} color={C.warm} lit={0.4 * d} />
          <text x={210} y={290} fontSize={36} fontWeight={800} fill={C.warm}>
            Custom instructions
          </text>
        </g>
        <g transform={`translate(${tx} ${ty}) scale(${k})`}>
          <RulesCard typed={1} opacity={1} />
        </g>
        <g opacity={s.lock.chat}>
          <ChatWindow x={900} y={200} w={820} h={560} title="New chat" />
          <g opacity={s.lock.badge} style={glow(C.warm, s.lock.badge)}>
            <Chip x={1440} y={235} text="your rules" size={28} color={C.warm} />
          </g>
          <path d={`M 790 440 C 840 440, 850 420, 900 420`} stroke={alpha(C.warm, 0.8)} strokeWidth={5} strokeDasharray="10 8" fill="none" opacity={s.lock.badge} />
        </g>
      </LFrame>
    );
  }

  // loop
  const L = s.loop;
  const r = 430;
  const cxl = 960;
  const cyl = 470;
  const end = -Math.PI / 2 + 2 * Math.PI * 0.92 * L.arrow;
  const ex = cxl + r * Math.cos(end);
  const ey = cyl + (r * 0.72) * Math.sin(end);
  const big = L.arrow * 0.92 > 0.5 ? 1 : 0;
  return (
    <LFrame vertical={p.vertical}>
      <g opacity={L.chat}>
        <ChatWindow x={620} y={240} w={680} h={460} title="New chat" />
        <g opacity={1 - 0.75 * L.ignore} style={glow(C.warm, 0.5 * (1 - L.ignore))}>
          <Chip x={1040} y={275} text="your rules" size={26} color={C.warm} />
        </g>
        <rect x={660} y={360} width={380} height={56} rx={28} fill={C.accent} opacity={0.9} />
        <rect x={880} y={440} width={380} height={56} rx={28} fill={C.card} stroke={alpha(C.accentText, 0.6)} strokeWidth={3} />
        <rect x={660} y={520} width={300} height={56} rx={28} fill={C.accent} opacity={0.9} />
      </g>
      {L.arrow > 0.01 && (
        <g style={glow(C.ok, 0.5)}>
          <path
            d={`M ${cxl} ${cyl - r * 0.72} A ${r} ${r * 0.72} 0 ${big} 1 ${ex} ${ey}`}
            fill="none"
            stroke={C.ok}
            strokeWidth={10}
            strokeLinecap="round"
          />
          <circle cx={ex} cy={ey} r={14} fill={C.ok} />
        </g>
      )}
      <Chip x={960} y={800} text="go round again" size={34} anchor="middle" color={C.ok} opacity={L.again} />
    </LFrame>
  );
};
