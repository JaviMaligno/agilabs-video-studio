// ListGrows: the LinkedIn post, then the box, the list and the complaint (post, story).
// State in ListGrows.state.ts.
import React from 'react';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type ListGrowsFrame, type ListGrowsProps } from './ListGrows.state.ts';
import { H, ListSheet, Note, POST, PostCard, TimeBox, W, type Row } from './napkin.tsx';

export const BASE_ROWS = ['2h 30m', '90 minutes', '1:30', '45s'];

/** Napkin coordinates shared with TapeVsRebuild, which starts where the story ends. */
export const BOX = { x: 100, y: 30, w: 760 };
export const LIST = { x: 110, y: 222, w: 400 };
/** The story's push on the box: scale 1 + STORY_ZOOM, the box's top edge kept in place. */
export const STORY_ZOOM = 0.22;
/** The complaint as it lands big at the end of the story (screen space). */
export const BIG_NOTE = { x: 590, y: 340, size: 340, rot: 7 };

/**
 * The post as the cold open: a narrow, sharp capture of the public post (header + both paragraphs,
 * DOM clean-up only, no retyping) filling the frame between the badge and the captions, with a slow
 * push. The marks are drawn over the line boxes measured at capture time.
 */
const POST_W = 880;
const PostOpen: React.FC<{ f: ListGrowsFrame }> = ({ f }) => {
  const h = (POST.h * POST_W) / POST.w;
  const x = (W - POST_W) / 2;
  const y = 69;
  const s = 1 + 0.03 * f.push;
  return (
    <g transform={`translate(${W / 2} ${y + h / 2}) scale(${s}) translate(${-W / 2} ${-(y + h / 2)})`}>
      <PostCard x={x} y={y} w={POST_W} p={f.post} hiStep={f.hiStep} hiPatch={f.hiPatch} />
    </g>
  );
};

const Napkin: React.FC<{ f: ListGrowsFrame; mode: ListGrowsProps['mode'] }> = ({ f, mode }) => {
  if (mode === 'post') return <PostOpen f={f} />;
  const rows: Row[] = BASE_ROWS.map((text) => ({ text, p: 1 }));
  const value = f.type2 > 0 ? '1.5h'.slice(0, Math.ceil(4 * f.type2)) : '2h 30m'.slice(0, Math.round(6 * f.type1));
  const caret = f.type1 < 1 || (f.type2 > 0 && f.type2 < 1);
  const s = 1 + STORY_ZOOM * f.zoom;
  // the zoom keeps the box's top edge in place
  const cam = `translate(${W / 2} ${BOX.y}) scale(${s}) translate(${-W / 2} ${-BOX.y})`;
  return (
    <g>
      <g transform={cam}>
        <ListSheet x={LIST.x} y={LIST.y} w={LIST.w} rows={rows} font={44} rowH={72} />
        <TimeBox x={BOX.x} y={BOX.y} w={BOX.w} value={value} ok={f.ok1} bad={f.bad2} caret={caret} />
      </g>
      <Note x={BIG_NOTE.x} y={BIG_NOTE.y} size={BIG_NOTE.size} color="yellow" lines={['1.5h', "doesn't work"]} p={f.bigNote} rot={BIG_NOTE.rot} from={{ dx: 380, dy: 300 }} />
    </g>
  );
};

export const ListGrows: React.FC<AnimProps & ListGrowsProps> = ({ t, beats, dur, vertical, mode, marksAt }) => {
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
        <Napkin f={f} mode={mode} />
      </svg>
    </Stage>
  );
};
