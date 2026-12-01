// Registry of animation components for `anim` scenes, looked up by the name given in timeline.ts.
// Keep ANIMS a plain object literal of names: `npm run lint` reads the names from this source.
import type React from 'react';
import type { AnimProps } from './types.ts';
import { BarCompare } from './BarCompare.tsx';
import { Counter } from './Counter.tsx';
import { FlowDiagram } from './FlowDiagram.tsx';
import { KeyQuote } from './KeyQuote.tsx';
import { StatGrid } from './StatGrid.tsx';
import { DinnerParty } from './DinnerParty.tsx';
import { TwoPapers } from './TwoPapers.tsx';
import { ExpanderCut } from './ExpanderCut.tsx';
import { Subtraction } from './Subtraction.tsx';
import { CrossingRewrite } from './CrossingRewrite.tsx';
import { Interpolate } from './Interpolate.tsx';
import { Translate } from './Translate.tsx';
import { ProofLayers } from './ProofLayers.tsx';
import { Octonions } from './Octonions.tsx';
import { Growth } from './Growth.tsx';
import { Stack } from './Stack.tsx';
import { Circuit } from './Circuit.tsx';
import { Ruler } from './Ruler.tsx';
import { Rhyme } from './Rhyme.tsx';
import { Doubling } from './Doubling.tsx';
import { SearchTree } from './SearchTree.tsx';
import { BaseDial } from './BaseDial.tsx';
import { Recap } from './Recap.tsx';

export type { AnimProps };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ANIMS: Record<string, React.FC<AnimProps & any>> = {
  Counter,
  BarCompare,
  FlowDiagram,
  KeyQuote,
  StatGrid,
  DinnerParty,
  TwoPapers,
  ExpanderCut,
  Subtraction,
  CrossingRewrite,
  Interpolate,
  Translate,
  ProofLayers,
  Octonions,
  Growth,
  Stack,
  Circuit,
  Ruler,
  Rhyme,
  Doubling,
  SearchTree,
  BaseDial,
  Recap,
};
