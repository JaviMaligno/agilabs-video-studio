// Registry of animation components for `anim` scenes, looked up by the name given in timeline.ts.
// Keep ANIMS a plain object literal of names: `npm run lint` reads the names from this source.
import type React from 'react';
import type { AnimProps } from './types.ts';
import { BarCompare } from './BarCompare.tsx';
import { Counter } from './Counter.tsx';
import { FlowDiagram } from './FlowDiagram.tsx';
import { KeyQuote } from './KeyQuote.tsx';
import { StatGrid } from './StatGrid.tsx';
import { KitchenChess } from './KitchenChess.tsx';
import { FiveByFive } from './FiveByFive.tsx';
import { WinMeter } from './WinMeter.tsx';
import { RobotFence } from './RobotFence.tsx';
import { CartWall } from './CartWall.tsx';
import { WorldModelKinds } from './WorldModelKinds.tsx';
import { DrawsByLevel } from './DrawsByLevel.tsx';
import { TerminalForget } from './TerminalForget.tsx';
import { RecipeCard } from './RecipeCard.tsx';
import { TitleCard } from './TitleCard.tsx';
import { EndScreen } from './EndScreen.tsx';

export type { AnimProps };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ANIMS: Record<string, React.FC<AnimProps & any>> = {
  Counter,
  BarCompare,
  FlowDiagram,
  KeyQuote,
  StatGrid,
  KitchenChess,
  FiveByFive,
  WinMeter,
  RobotFence,
  CartWall,
  WorldModelKinds,
  DrawsByLevel,
  TerminalForget,
  RecipeCard,
  TitleCard,
  EndScreen,
};
