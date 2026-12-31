// The chat with the AI. See Chat.state.ts.
import React from 'react';
import type { AnimProps } from './types.ts';
import { C } from '../brand.ts';
import { Bubble, K, Pic, VFrame, cl, wrap } from './kit.tsx';
import { frameState, type ChatProps } from './Chat.state.ts';

export { frameState };

const Q = 'Can someone get my data without logging in?';
export const Chat: React.FC<AnimProps & ChatProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const blink = 0.55 + 0.45 * Math.sin(p.t * 5);
  const typing = s.typed > 0;
  const text = Q.slice(0, Math.ceil(Q.length * cl(s.typed)));
  return (
    <VFrame vertical={p.vertical}>
      <rect x={90} y={296} width={900} height={960} rx={44} fill={C.card} stroke={C.muted} strokeWidth={4} />
      <Bubble x={950} y={340} side="user" text="Build me an app with a login" size={42} maxW={760} fill="#334155" color="#fff" pop={s.bubbles[0]} />
      <Bubble x={220} y={466} side="other" text="Done!" size={42} maxW={600} fill={K.paper} pop={s.bubbles[1]} />
      <circle cx={160} cy={500} r={48} fill={C.accentText} opacity={cl(s.bubbles[1]!)} />
      <Pic src="draw/robot-face.png" x={160} y={500} w={74} ar={1.01} opacity={s.bubbles[1]} />
      <Bubble x={950} y={600} side="user" text="Now add my customers" size={42} maxW={760} fill="#334155" color="#fff" pop={s.bubbles[2]} />
      <Bubble x={220} y={726} side="other" text="Done!" size={42} maxW={600} fill={K.paper} pop={s.bubbles[3]} />
      <circle cx={160} cy={760} r={48} fill={C.accentText} opacity={cl(s.bubbles[3]!)} />
      <Pic src="draw/robot-face.png" x={160} y={760} w={74} ar={1.01} opacity={s.bubbles[3]} />
      {s.empty > 0.001 && (
        <g opacity={cl(s.empty)}>
          <rect x={150} y={880} width={800} height={320} rx={36} fill={typing ? C.accent : 'none'} stroke={typing ? C.accentText : K.warm} strokeWidth={7} strokeDasharray={typing ? undefined : '22 16'} opacity={typing ? 1 : blink} />
          {!typing && <text x={550} y={1088} textAnchor="middle" fontSize={140} fontWeight={900} fill={K.warm} opacity={blink}>?</text>}
          {wrap(text, 22).map((ln, i) => (
            <text key={i} x={196} y={972 + i * 80} fontSize={60} fontWeight={800} fill="#fff">{ln}</text>
          ))}
        </g>
      )}
    </VFrame>
  );
};
