// The closing question card (line 13). See AskQuote.state.ts.
import React from 'react';
import { C } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { K, Phone, Reveal, VFrame, cl, wrap } from './kit.tsx';
import { frameState, type AskQuoteProps } from './AskQuote.state.ts';

export { frameState };
export type { AskQuoteProps };

const SIZE = 86;
const PH = { x: 370, y: 740, w: 340, h: 510 };

export const AskQuote: React.FC<AnimProps & AskQuoteProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur, p.lang);
  const lines = wrap(s.words.map((w) => w.text).join(' '), 15);
  let k = 0;
  const caret = Math.floor(p.t * 2.2) % 2 === 0;
  const sx = PH.x + 12;
  const sy = PH.y + 12;
  const sw = PH.w - 24;
  const sh = PH.h - 24;
  return (
    <VFrame vertical={p.vertical}>
      {lines.map((ln, li) => {
        const ws = ln.split(' ');
        return (
          <text key={li} x={540} y={400 + li * SIZE * 1.18} textAnchor="middle" fontSize={SIZE} fontWeight={900} letterSpacing="-0.01em">
            {ws.map((w, wi) => {
              const st = s.words[k++];
              return (
                <tspan key={wi} fill={st?.emphasis ? C.accentText : C.text} fillOpacity={cl(st?.opacity ?? 0)} textDecoration={st?.emphasis ? 'underline' : undefined}>
                  {(wi > 0 ? ' ' : '') + w}
                </tspan>
              );
            })}
          </text>
        );
      })}
      <Reveal id="q-phone" x={PH.x} y={PH.y} w={PH.w} h={PH.h} draw={s.phone}>
        <Phone id="q" {...PH}>
          <rect x={sx} y={sy} width={sw} height={70} fill={K.chatGreen} />
          <rect x={sx} y={sy + sh - 70} width={sw} height={70} fill="#ffffff" />
          <rect x={sx + 12} y={sy + sh - 58} width={sw - 80} height={46} rx={23} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={2} />
          {caret && <rect x={sx + 30} y={sy + sh - 50} width={4} height={30} fill={K.ink} />}
          <circle cx={sx + sw - 36} cy={sy + sh - 35} r={22} fill={K.chatGreen} />
          <path d={`M ${sx + sw - 45} ${sy + sh - 44} L ${sx + sw - 25} ${sy + sh - 35} L ${sx + sw - 45} ${sy + sh - 26} Z`} fill="#ffffff" />
        </Phone>
      </Reveal>
    </VFrame>
  );
};
