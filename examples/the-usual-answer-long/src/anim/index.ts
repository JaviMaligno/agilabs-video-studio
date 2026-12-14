// Registry of animation components for `anim` scenes, looked up by the name given in timeline.ts.
// Keep ANIMS a plain object literal of names: `npm run lint` reads the names from this source.
import type React from 'react';
import type { AnimProps } from './types.ts';
import { BarCompare } from './BarCompare.tsx';
import { Counter } from './Counter.tsx';
import { FlowDiagram } from './FlowDiagram.tsx';
import { KeyQuote } from './KeyQuote.tsx';
import { StatGrid } from './StatGrid.tsx';
import { ChatSeven } from './ChatSeven.tsx';
import { ChatDiet } from './ChatDiet.tsx';
import { TwoRequests } from './TwoRequests.tsx';
import { ShelfReach } from './ShelfReach.tsx';
import { ThumbsUp } from './ThumbsUp.tsx';
import { SurveyBars } from './SurveyBars.tsx';
import { NextWord } from './NextWord.tsx';
import { RealAnswers } from './RealAnswers.tsx';
import { EvidenceKinds } from './EvidenceKinds.tsx';
import { SaveRules } from './SaveRules.tsx';
import { Recipe } from './Recipe.tsx';

export type { AnimProps };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ANIMS: Record<string, React.FC<AnimProps & any>> = {
  Counter,
  BarCompare,
  FlowDiagram,
  KeyQuote,
  StatGrid,
  ChatSeven,
  ChatDiet,
  NextWord,
  SurveyBars,
  ThumbsUp,
  ShelfReach,
  TwoRequests,
  RealAnswers,
  EvidenceKinds,
  SaveRules,
  Recipe,
};
