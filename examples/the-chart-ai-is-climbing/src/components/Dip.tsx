import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';

type DipProps = Record<string, never>;

// The outgoing scene fades out over the first half, the incoming one fades in over the second,
// so the background shows through for a moment between them.
const DipView: React.FC<TransitionPresentationComponentProps<DipProps>> = ({ children, presentationDirection, presentationProgress }) => {
  const p = presentationProgress;
  const opacity =
    presentationDirection === 'exiting'
      ? interpolate(p, [0, 0.5], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : interpolate(p, [0.5, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const dip = (): TransitionPresentation<DipProps> => ({ component: DipView, props: {} });

// Between two scenes of the same animation the picture is the same world, so dipping to the
// background reads as a glitch: the outgoing scene stays put and the incoming one fades in on top.
const FadeView: React.FC<TransitionPresentationComponentProps<DipProps>> = ({ children, presentationDirection, presentationProgress }) => {
  const opacity = presentationDirection === 'exiting' ? 1 : interpolate(presentationProgress, [0, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

// A scene that picks up an object of the one before (`blendIn` in its anim props): the two
// pictures cross over without the background showing through.
const BlendView: React.FC<TransitionPresentationComponentProps<DipProps>> = ({ children, presentationDirection, presentationProgress }) => {
  const p = presentationProgress;
  const opacity =
    presentationDirection === 'exiting'
      ? interpolate(p, [0.4, 1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : interpolate(p, [0, 0.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const blend = (): TransitionPresentation<DipProps> => ({ component: BlendView, props: {} });

// The incoming scene is uncovered from the bottom up over the outgoing one (`wipeIn` in its anim
// props): the same subject redrawn, with no double image while the two cross.
const WipeView: React.FC<TransitionPresentationComponentProps<DipProps>> = ({ children, presentationDirection, presentationProgress }) => {
  if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  const hidden = interpolate(presentationProgress, [0, 1], [100, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ clipPath: `inset(${hidden}% 0 0 0)` }}>{children}</AbsoluteFill>;
};

export const wipe = (): TransitionPresentation<DipProps> => ({ component: WipeView, props: {} });

export const fade = (): TransitionPresentation<DipProps> => ({ component: FadeView, props: {} });
