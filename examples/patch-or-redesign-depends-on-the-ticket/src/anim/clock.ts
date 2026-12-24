// The video's absolute clock (seconds), shared by every scene, so things that move continuously
// across a cross-fade (a machine's gears) show the same state on both sides of it.
import React from 'react';

export const VideoClock = React.createContext<number | null>(null);

/** Gear turns per second (all machines). */
export const GEAR_RPS = 0.35;
