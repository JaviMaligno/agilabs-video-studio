// Rows 50-53 as one scene: the vortex with its push pulses (VortexCore `push`), and row 51's
// Board overlay (`residual`) laid over the right half while row 51 is spoken.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { AnimProps } from './types.ts';
import type { VortexProps } from './VortexCore.state.ts';
import { VortexCore } from './VortexCore.tsx';
import { Board } from './Board.tsx';
import { overlayState, type VortexPushProps } from './VortexPush.state.ts';

export const VortexPush: React.FC<AnimProps & VortexProps & VortexPushProps> = (p) => {
  const o = overlayState(p, p.t, p.beats, p.dur);
  const { overlayBeats: _skip, ...vortex } = p;
  return (
    <>
      <VortexCore {...vortex} mode="push" />
      {o.opacity > 0 && (
        <AbsoluteFill style={{ opacity: o.opacity }}>
          <Board t={o.t} beats={o.beats} dur={o.dur} lang={p.lang} vertical={p.vertical} mode="residual" overlay />
        </AbsoluteFill>
      )}
    </>
  );
};
