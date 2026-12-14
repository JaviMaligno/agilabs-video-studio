// The two ways to ask: oracle and tool, the comparison, "look it up", and the request nobody
// retypes. See TwoRequests.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { Bubble, ChatWindow, wrap } from './chat.tsx';
import { Chip, LFrame, Mark, Pic, cl } from './draw.tsx';
import { HEARD, KEYS, LONG, SHORT, frameState, type TwoRequestsProps } from './TwoRequests.state.ts';

export { frameState };
export type { TwoRequestsProps };

/**
 * Text wrapped into lines with some phrases coloured: `keys[i]` lit by `lit[i]` (0..1, amber when
 * above 0.5). `typed` 0..1 shows a prefix of the text.
 */
export const RichText: React.FC<{ x: number; y: number; text: string; size: number; maxChars: number; keys: readonly string[]; lit: number[]; typed?: number; lineH?: number }> = ({
  x,
  y,
  text,
  size,
  maxChars,
  keys,
  lit,
  typed = 1,
  lineH = 1.36,
}) => {
  const lines = wrap(text, maxChars);
  // Character ranges of each key in the whole text.
  const ranges = keys.map((k, i) => {
    const a = text.indexOf(k);
    return { a, b: a + k.length, on: cl(lit[i] ?? 0) };
  });
  const shownChars = Math.ceil(text.length * cl(typed));
  let offset = 0;
  return (
    <g>
      {lines.map((ln, li) => {
        const start = offset;
        offset += ln.length + 1;
        const visible = Math.max(0, Math.min(ln.length, shownChars - start));
        if (visible <= 0) return null;
        // Split the visible part of the line at range edges.
        const cuts = new Set<number>([0, visible]);
        ranges.forEach((r) => {
          if (r.a < 0) return;
          [r.a - start, r.b - start].forEach((c) => c > 0 && c < visible && cuts.add(c));
        });
        const pts = [...cuts].sort((p, q) => p - q);
        return (
          <text key={li} x={x} y={y + size + li * size * lineH} fontSize={size} fontWeight={600} fill={C.text}>
            {pts.slice(0, -1).map((p0, k) => {
              const p1 = pts[k + 1];
              const mid = start + (p0 + p1) / 2;
              const r = ranges.find((rr) => rr.a >= 0 && mid >= rr.a && mid < rr.b);
              const on = r ? r.on : 0;
              return (
                <tspan key={k} fill={on > 0.5 ? C.warm : C.text} fontWeight={on > 0.5 ? 800 : 600} textDecoration={on > 0.5 ? 'underline' : undefined}>
                  {ln.slice(p0, p1)}
                </tspan>
              );
            })}
          </text>
        );
      })}
    </g>
  );
};

const LongBox: React.FC<{ x: number; y: number; w: number; size: number; typed: number; keys: number[]; opacity?: number }> = ({ x, y, w, size, typed, keys, opacity = 1 }) => {
  const maxChars = Math.floor((w - 56) / (size * 0.5));
  const n = wrap(LONG, maxChars).length;
  const h = n * size * 1.36 + 50;
  return (
    <g opacity={cl(opacity)}>
      <rect x={x} y={y} width={w} height={h} rx={24} fill={alpha(C.accent, 0.22)} stroke={alpha(C.accentText, 0.8)} strokeWidth={3} />
      <RichText x={x + 28} y={y + 18} text={LONG} size={size} maxChars={maxChars} keys={KEYS} lit={keys} typed={typed} />
    </g>
  );
};

export const TwoRequests: React.FC<AnimProps & TwoRequestsProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const mode = p.mode ?? 'ways';

  if (mode === 'heard') {
    const h = s.heard;
    const W = { x: 460, y: 160, w: 1000, h: 620 };
    const typed = HEARD.slice(0, Math.ceil(HEARD.length * h.bubble));
    return (
      <LFrame vertical={p.vertical}>
        <g opacity={h.chat}>
          <ChatWindow x={W.x} y={W.y} w={W.w} h={W.h} title="New chat" />
          {typed && <Bubble x={W.x + W.w - 40} y={W.y + 100} side="user" text={typed} size={36} maxW={W.w * 0.82} />}
          <g opacity={h.search}>
            <Bubble x={W.x + 40} y={W.y + 330} side="ai" text="Searching the web..." size={34} maxW={600} lit={h.found} />
          </g>
          <Mark x={W.x + 460} y={W.y + 362} r={30} kind="tick" pop={h.found} />
        </g>
      </LFrame>
    );
  }

  if (mode === 'scroll') {
    const sc = s.scroll;
    const X = 560;
    const Y = 180;
    const BW = 800;
    const BH = 600;
    const size = 30;
    const maxChars = Math.floor((BW - 56) / (size * 0.5));
    const block = wrap(LONG, maxChars).length * size * 1.36 + 90;
    const off = sc.y % block;
    return (
      <LFrame vertical={p.vertical}>
        <g opacity={sc.box}>
          <defs>
            <clipPath id="scroll-clip">
              <rect x={X} y={Y} width={BW} height={BH} rx={24} />
            </clipPath>
          </defs>
          <rect x={X} y={Y} width={BW} height={BH} rx={24} fill={C.bg1} stroke={alpha(C.accentText, 0.5)} strokeWidth={3} />
          <g clipPath="url(#scroll-clip)">
            {[0, 1, 2].map((k) => (
              <g key={k}>
                <text x={X + 28} y={Y + 40 + k * block - off} fontSize={24} fontWeight={700} fill={C.muted}>
                  {`chat ${Math.floor(sc.y / block) + k + 1}`}
                </text>
                <RichText x={X + 28} y={Y + 52 + k * block - off} text={LONG} size={size} maxChars={maxChars} keys={KEYS} lit={[0, 0, 0, 0]} />
              </g>
            ))}
          </g>
        </g>
      </LFrame>
    );
  }

  // ways / compare
  const shortB = { x: 900, y: 200 };
  return (
    <LFrame vertical={p.vertical}>
      <g opacity={s.left}>
        {mode === 'ways' && (
          <>
            <Pic src="draw/friend-typing.png" x={330} y={540} w={380} />
            <g opacity={s.oracle}>
              <Pic src="draw/crystal-ball.png" x={700} y={520} w={300} />
              <text x={700} y={720} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.accent2}>
                oracle
              </text>
            </g>
          </>
        )}
        <g opacity={s.short}>
          {mode === 'compare' && (
            <text x={200} y={300} fontSize={34} fontWeight={800} fill={C.muted}>
              short
            </text>
          )}
          <Bubble x={mode === 'ways' ? shortB.x : 830} y={mode === 'ways' ? shortB.y : 330} side="user" text={SHORT} size={34} maxW={mode === 'ways' ? 720 : 640} />
        </g>
      </g>
      <g opacity={s.right}>
        {mode === 'ways' && (
          <>
            <g opacity={s.tool}>
              <Pic src="draw/toolbox.png" x={1120} y={250} w={230} />
              <text x={1120} y={400} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.ok}>
                tool
              </text>
            </g>
            <Pic src="avatar/avatar-laptop.png" x={1580} y={260} w={260} opacity={s.tool} />
            <LongBox x={990} y={430} w={760} size={23} typed={s.typed} keys={s.keys} />
          </>
        )}
        {mode === 'compare' && (
          <>
            <text x={940} y={230} fontSize={34} fontWeight={800} fill={C.muted}>
              long
            </text>
            <LongBox x={940} y={250} w={820} size={26} typed={1} keys={s.keys} />
            <Chip x={1350} y={735} text="what you want + what counts as proof" size={32} anchor="middle" color={C.warm} opacity={s.under} lit={s.under} />
          </>
        )}
      </g>
    </LFrame>
  );
};
