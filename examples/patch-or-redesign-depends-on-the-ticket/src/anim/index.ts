// Registry of animation components for `anim` scenes, looked up by the name given in timeline.ts.
// Keep ANIMS a plain object literal of names: `npm run lint` reads the names from this source.
import type React from 'react';
import type { AnimProps } from './types.ts';
import { BarCompare } from './BarCompare.tsx';
import { Counter } from './Counter.tsx';
import { FlowDiagram } from './FlowDiagram.tsx';
import { KeyQuote } from './KeyQuote.tsx';
import { StatGrid } from './StatGrid.tsx';
import { ListGrows } from './ListGrows.tsx';
import { TapeVsRebuild } from './TapeVsRebuild.tsx';
import { Lab } from './Lab.tsx';
import { CaseVsRule } from './CaseVsRule.tsx';
import { World } from './World.tsx';

export type { AnimProps };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ANIMS: Record<string, React.FC<AnimProps & any>> = {
  Counter,
  BarCompare,
  FlowDiagram,
  KeyQuote,
  StatGrid,
  // Same name in consecutive scenes = one picture carried on (cross-fade); `blend: true` in a
  // scene's props cross-fades into it from another component that continues the same napkin.
  ListGrows,
  TapeVsRebuild,
  Lab,
  CaseVsRule,
  World,
};
