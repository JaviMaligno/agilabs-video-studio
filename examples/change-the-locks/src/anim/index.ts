// Registry of animation components for `anim` scenes, looked up by the name given in timeline.ts.
// Keep ANIMS a plain object literal of names: `npm run lint` reads the names from this source.
import type React from 'react';
import type { AnimProps } from './types.ts';
import { BarCompare } from './BarCompare.tsx';
import { Counter } from './Counter.tsx';
import { FlowDiagram } from './FlowDiagram.tsx';
import { KeyQuote } from './KeyQuote.tsx';
import { StatGrid } from './StatGrid.tsx';
import { NewsOpen } from './NewsOpen.tsx';
import { IntactLock } from './IntactLock.tsx';
import { LockPuzzle } from './LockPuzzle.tsx';
import { DecadesFail } from './DecadesFail.tsx';
import { QuantumGhost } from './QuantumGhost.tsx';
import { NightRobot } from './NightRobot.tsx';
import { LockStreet } from './LockStreet.tsx';
import { PhoneAndCoin } from './PhoneAndCoin.tsx';
import { SatoshiChest } from './SatoshiChest.tsx';
import { NextLock } from './NextLock.tsx';

export type { AnimProps };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ANIMS: Record<string, React.FC<AnimProps & any>> = {
  Counter,
  BarCompare,
  FlowDiagram,
  KeyQuote,
  StatGrid,
  NewsOpen,
  IntactLock,
  LockPuzzle,
  DecadesFail,
  QuantumGhost,
  NightRobot,
  LockStreet,
  PhoneAndCoin,
  SatoshiChest,
  NextLock,
};
