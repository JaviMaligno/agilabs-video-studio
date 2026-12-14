// Registry of animation components for `anim` scenes, looked up by the name given in timeline.ts.
// Keep ANIMS a plain object literal of names: `npm run lint` reads the names from this source.
import type React from 'react';
import type { AnimProps } from './types.ts';
import { BarCompare } from './BarCompare.tsx';
import { Counter } from './Counter.tsx';
import { FlowDiagram } from './FlowDiagram.tsx';
import { KeyQuote } from './KeyQuote.tsx';
import { StatGrid } from './StatGrid.tsx';
import { Stack } from './Stack.tsx';
import { Search } from './Search.tsx';
import { HookDesk } from './HookDesk.tsx';
import { Duel } from './Duel.tsx';
import { HookSearch } from './HookSearch.tsx';
import { Handoff } from './Handoff.tsx';
import { QuotePair } from './QuotePair.tsx';
import { Forty } from './Forty.tsx';
import { Laptop } from './Laptop.tsx';

export type { AnimProps };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ANIMS: Record<string, React.FC<AnimProps & any>> = {
  Counter,
  BarCompare,
  FlowDiagram,
  KeyQuote,
  StatGrid,
  Stack,
  Search,
  HookDesk,
  Duel,
  HookSearch,
  Handoff,
  QuotePair,
  Forty,
  Laptop,
  // Aliases: a new scene that dips to black instead of cross-fading with the previous one (Video.tsx sameWorld).
  StackRerun: Stack,
  Quote2: KeyQuote,
};
