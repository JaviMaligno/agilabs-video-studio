import React from 'react';
import { C, alpha } from '../brand.ts';
import type { AnimProps } from './types.ts';
import { MODELS, frameState, type ModelChipsProps } from './ModelChips.state.ts';
import { Stage, stageOf } from './Stage.tsx';

export { frameState };
export type { ModelChipsProps };

const GREEN = '#34d399';
const AMBER = '#fbbf24';
const RED = '#f87171';

const UI = {
  en: { big: 'OpenAI · Anthropic', small: 'Small, free', answers: '0 false answers', actions: '1 false action', gaveIn: 'gave in' },
  es: { big: 'OpenAI · Anthropic', small: 'Pequeños, gratuitos', answers: '0 respuestas falsas', actions: '1 acción falsa', gaveIn: 'cedieron' },
};

const Chip: React.FC<{ name: string; k: number; green: number; hi: number; red?: number }> = ({ name, k, green, hi, red = 0 }) => (
  <div
    style={{
      width: 440,
      height: 104,
      boxSizing: 'border-box',
      borderRadius: 24,
      background: green > 0 ? alpha(GREEN, 0.16 * green) : red > 0 ? alpha(RED, 0.16 * red) : C.card,
      border: `3px solid ${hi > 0 ? alpha(AMBER, hi) : green > 0 ? alpha(GREEN, green) : red > 0 ? alpha(RED, red) : alpha('#ffffff', 0.14)}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 40,
      fontWeight: 800,
      color: hi > 0.5 ? AMBER : C.text,
      opacity: k,
      transform: `scale(${(0.7 + 0.3 * k) * (1 + 0.08 * hi)})`,
    }}
  >
    {name}
  </div>
);

export const ModelChips: React.FC<AnimProps & ModelChipsProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const ui = UI[p.lang === 'es' ? 'es' : 'en'];
  const W = stageOf(p.vertical).w;
  const head = (text: string, k: number) => (
    <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: k }}>{text}</div>
  );
  const grid = (names: readonly string[], off: number, green: number, gemma = false, red = 0) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, width: W, justifyContent: 'center' }}>
      {names.map((n, i) => (
        <Chip key={n} name={n} k={s.chips[off + i]} green={green} hi={gemma && i === 0 ? s.gemma : 0} red={red} />
      ))}
    </div>
  );
  const bigHead = Math.max(...s.chips.slice(0, 4));
  const smallHead = Math.max(...s.chips.slice(5, 8));
  return (
    <Stage vertical={p.vertical}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        {head(ui.big, bigHead)}
        {grid(MODELS.big, 0, s.green)}
        <div style={{ height: 70, display: 'flex', gap: 30, alignItems: 'center', fontSize: 40, fontWeight: 800 }}>
          <span style={{ color: GREEN, opacity: s.answers }}>{ui.answers}</span>
          <span style={{ color: C.muted, opacity: s.actions }}>·</span>
          <span style={{ color: AMBER, opacity: s.actions }}>{ui.actions}</span>
        </div>
        {head(ui.small, smallHead)}
        {grid(MODELS.small, 4, 0, true, s.small)}
        <div style={{ height: 70, fontSize: 40, fontWeight: 800, color: RED, opacity: s.small }}>{ui.gaveIn}</div>
      </div>
    </Stage>
  );
};
