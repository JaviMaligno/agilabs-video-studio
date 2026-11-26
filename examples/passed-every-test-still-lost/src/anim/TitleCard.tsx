// The title card (row 6): the title set large over the dimmed kitchen board with the rose patch,
// on screen from the scene's first frame. See TitleCard.state.ts. Landscape layout (1920x1080);
// the vertical cut (not rendered for the long video) fits the same drawing into its stage.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { Canvas } from './Canvas.tsx';
import { fitInto, stageBox } from './canvas.ts';
import { INK, KitchenBoard } from './kitchenBoard.tsx';
import { TITLE_LINES, frameState, type TitleCardProps } from './TitleCard.state.ts';

export { frameState };
export type { TitleCardProps };

const TITLE_SIZE = 118;

export const TitleCard: React.FC<AnimProps & TitleCardProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const [l1, l2] = p.lines ?? TITLE_LINES;
  const zoom = 1 + 0.05 * s.push;
  const drawing = (
    <g>
      <g transform={`translate(960 485) scale(${zoom}) translate(-960 -485)`}>
        <KitchenBoard cx={960} cy={485} size={620} opacity={0.34} glow={s.glow} patch={s.patch} pulse={s.pulse} />
      </g>
      {/* a soft dark band behind the title so it reads over the board */}
      <rect x={160} y={340} width={1600} height={290} rx={36} fill={alpha(C.bg0, 0.72)} />
      <text x={960} y={465} textAnchor="middle" fontSize={TITLE_SIZE} fontWeight={800} fill={C.text} letterSpacing={-2}>
        {l1}
      </text>
      <text x={960} y={595} textAnchor="middle" fontSize={TITLE_SIZE} fontWeight={800} fill={C.text} letterSpacing={-2}>
        {l2}
      </text>
      {s.rose > 0 && (
        <text x={960} y={595} textAnchor="middle" fontSize={TITLE_SIZE} fontWeight={800} fill={INK.roseText} letterSpacing={-2} opacity={s.rose}>
          {l2}
        </text>
      )}
    </g>
  );
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Canvas vertical={p.vertical}>{p.vertical ? <g transform={fitInto(stageBox(false), stageBox(true)).transform}>{drawing}</g> : drawing}</Canvas>
    </AbsoluteFill>
  );
};
