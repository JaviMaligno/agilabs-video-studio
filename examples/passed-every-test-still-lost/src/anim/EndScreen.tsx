// YouTube end-screen tail (row 65), copied from the long videos' EndTail (how-ai-learns-long
// ShopRecipe, navier-stokes-blows-up-long VortexCore) with the kitchen board as its picture.
// Frame pixels, landscape only (1920x1080). Free for YouTube: the next-video box (x 1000-1720,
// y 120-525) and the subscribe circle under it (centre 1360, 690, r 85). The avatar stands on the
// left pointing at them; the site and the credits sit in a low band. See EndScreen.state.ts.
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { BRAND, C } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import { KitchenBoard } from './kitchenBoard.tsx';
import { DEFAULT_CREDITS, END_TAIL, frameState, type EndScreenProps } from './EndScreen.state.ts';

export { frameState, END_TAIL };
export type { EndScreenProps };

/** The pointing cut-out (gitignored; copy from the avatar folder's recortes/). */
export const END_AVATAR = 'cast/avatar-pointing.png';
const END_BAND_Y = 845;
const AV = 520;
/** The board: the close's picture (centre, large) and its end-screen spot (middle left, small). */
const FROM = { cx: 960, cy: 485, size: 560 };
const TO = { cx: 800, cy: 470, size: 340 };

const EndTail: React.FC<{ avatar: number; band: number; credits: string[] }> = ({ avatar, band, credits }) => (
  <g>
    {avatar > 0 && <image href={staticFile(END_AVATAR)} x={70} y={END_BAND_Y - AV + 22 + (1 - avatar) * 30} width={AV} height={AV} opacity={avatar} />}
    {band > 0 && (
      <g opacity={band}>
        <rect x={0} y={END_BAND_Y} width={1920} height={1080 - END_BAND_Y} fill={C.bg0} opacity={0.96} />
        <text x={120} y={END_BAND_Y + 78} fontSize={56} fontWeight={800} fill={C.accentText}>
          {BRAND.site}
        </text>
        {credits.slice(0, 2).map((r, i) => (
          <text key={i} x={120} y={END_BAND_Y + 132 + i * 40} fontSize={28} fontWeight={500} fill={C.muted}>
            {r}
          </text>
        ))}
      </g>
    )}
  </g>
);

export const EndScreen: React.FC<AnimProps & EndScreenProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const k = s.slide;
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const board = (
    <KitchenBoard
      cx={lerp(FROM.cx, TO.cx)}
      cy={lerp(FROM.cy, TO.cy)}
      size={lerp(FROM.size, TO.size)}
      opacity={1 - 0.55 * s.dim}
      glow={s.glow}
      tableOpacity={1 - k}
    />
  );
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Canvas vertical={p.vertical}>
        {p.vertical ? <g transform={fitInto(stageBox(false), stageBox(true)).transform}>{board}</g> : board}
        {!p.vertical && <EndTail avatar={s.avatar} band={s.band} credits={p.credits ?? DEFAULT_CREDITS} />}
      </Canvas>
    </AbsoluteFill>
  );
};
