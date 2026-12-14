// ListGrows: the LinkedIn post, then the box, the list and the complaints (post, hook, story).
// State in ListGrows.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { frameState, type ListGrowsFrame, type ListGrowsProps } from './ListGrows.state.ts';
import { H, ListSheet, Note, POST, PostCard, TimeBox, W, YELLOW, textW, type Row } from './napkin.tsx';

export const BASE_ROWS = ['2h 30m', '90 minutes', '1:30', '45s'];

/** Napkin coordinates shared with TapeVsRebuild, which starts where the story ends. */
export const BOX = { x: 100, y: 30, w: 760 };
export const LIST = { x: 110, y: 222, w: 400 };
/** The story's push on the box: scale 1 + STORY_ZOOM, the box's top edge kept in place. */
export const STORY_ZOOM = 0.22;
/** The complaint as it lands big at the end of the story (screen space). */
export const BIG_NOTE = { x: 590, y: 340, size: 340, rot: 7 };

const Chip: React.FC<{ cx: number; y: number; text: string; lit: number; color: string; pop?: number }> = ({ cx, y, text, lit, color, pop = 0 }) => {
  const font = 46;
  const w = textW(text, font) + 64;
  const h = font * 1.8;
  const s = 1 + 0.08 * Math.sin(Math.min(1, lit) * Math.PI) + 0.12 * pop;
  return (
    <g transform={`translate(${cx} ${y}) scale(${s})`} opacity={0.55 + 0.45 * lit}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={alpha(color, 0.12 + 0.35 * lit)} stroke={color} strokeWidth={5} />
      <text x={0} y={font * 0.36} textAnchor="middle" fontSize={font} fontWeight={800} fill={C.text}>
        {text}
      </text>
    </g>
  );
};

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
  const rows: Row[] = [
    ...BASE_ROWS.map((text) => ({ text, p: 1 })),
    { text: '1.5h', p: f.row1, tape: true },
    { text: '10 mins', p: f.row2, tape: true },
  ];
  let value = '2h 30m';
  let caret = false;
  if (mode === 'story') {
    if (f.type2 > 0) value = '1.5h'.slice(0, Math.ceil(4 * f.type2));
    else if (f.held < 1) value = '2h 30m'.slice(0, Math.round(6 * f.type1));
    caret = f.held < 1 && (f.type1 < 1 || (f.type2 > 0 && f.type2 < 1));
  }
  const ok = mode === 'story' ? Math.max(f.ok1, f.held) : 1;
  const bad = mode === 'story' ? f.bad2 : 0;
  const s = 1 + STORY_ZOOM * f.zoom;
  // the zoom keeps the box's top edge in place
  const cam = `translate(${W / 2} ${BOX.y}) scale(${s}) translate(${-W / 2} ${-BOX.y})`;
  return (
    <g>
      <g transform={cam}>
        <ListSheet x={LIST.x} y={LIST.y} w={LIST.w} rows={rows} font={44} rowH={72} />
        <TimeBox x={BOX.x} y={BOX.y} w={BOX.w} value={value} ok={ok} bad={bad} caret={caret} />
        <Note x={600} y={250} size={280} color="yellow" lines={['1.5h', "doesn't work"]} p={f.note1} rot={6} />
        <Note x={610} y={500} size={270} color="yellow" lines={['10 mins', "doesn't work"]} p={f.note2} rot={-5} from={{ dx: 420, dy: -40 }} />
      </g>
      {f.chips > 0.01 && (
        <g opacity={f.chips}>
          <Chip cx={232} y={880} text="fix the cause" lit={f.causeHi} pop={f.causePulse} color="#4ade80" />
          <Chip cx={760} y={880} text="patch" lit={f.patchHi} pop={f.patchPulse} color={YELLOW} />
          <text
            x={500}
            y={880 + 40}
            textAnchor="middle"
            fontSize={120}
            fontWeight={900}
            fill={C.accentText}
            transform={`translate(500 880) scale(${f.qPulse}) translate(-500 -880)`}
          >
            ?
          </text>
        </g>
      )}
      {mode === 'story' && <Note x={BIG_NOTE.x} y={BIG_NOTE.y} size={BIG_NOTE.size} color="yellow" lines={['1.5h', "doesn't work"]} p={f.bigNote} rot={BIG_NOTE.rot} from={{ dx: 380, dy: 300 }} />}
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
