import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { CARD_PAD, CREDIT_H, DIM_MAX, cardState, dimState, type CardState, type DimKey, type RealCard, type ShapeState } from './RealCards.state.ts';

const PAPER = { white: '#ffffff', cream: '#fbf3df', dark: '#131313' } as const;
const CREDIT_INK = { white: '#555555', cream: '#5a4a3a', dark: '#a3a3a3' } as const;
const SHAPE_INK = { yellow: 'rgba(255, 212, 0, 0.5)', rose: alpha(C.rose, 0.32), gold: C.gold } as const;

/** Shapes drawn in image pixels over the viewport (the SVG's viewBox is the current view). */
const Shapes: React.FC<{ s: CardState; inner: number; dark: boolean }> = ({ s, inner, dark }) => {
  const sc = inner / s.view.w;
  const px = (n: number) => n / sc;
  return (
    <svg
      width={inner}
      height={s.vh}
      viewBox={`${s.view.x} ${s.view.y} ${s.view.w} ${s.view.h}`}
      preserveAspectRatio="none"
      style={{ position: 'absolute', left: 0, top: 0 }}
    >
      {s.shapes.map((sh: ShapeState, i) => {
        if (sh.draw <= 0) return null;
        const b = sh.box;
        if (sh.kind === 'hl') {
          return <rect key={i} x={b.x} y={b.y} width={b.w * sh.draw} height={b.h} rx={px(4)} fill={dark ? alpha(sh.color === 'rose' ? C.rose : C.gold, 0.38) : SHAPE_INK[sh.color]} style={{ mixBlendMode: dark ? 'normal' : 'multiply' }} />;
        }
        const cx = b.x + b.w / 2;
        const cy = b.y + b.h / 2;
        const r = Math.max(b.w, b.h) / 2;
        if (sh.kind === 'ring') {
          const circ = 2 * Math.PI * r;
          return (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={SHAPE_INK[sh.color]} strokeWidth={px(6)} strokeDasharray={`${(circ * sh.draw).toFixed(2)} ${circ.toFixed(2)}`} />
          );
        }
        const k = 0.6 + 0.4 * sh.draw;
        return (
          <g key={i} opacity={sh.draw} stroke={C.rose} strokeWidth={px(7)} strokeLinecap="round">
            <line x1={cx - r * k} y1={cy - r * k} x2={cx + r * k} y2={cy + r * k} />
            <line x1={cx + r * k} y1={cy - r * k} x2={cx - r * k} y2={cy + r * k} />
          </g>
        );
      })}
    </svg>
  );
};

const Card: React.FC<{ c: RealCard; t: number; dur: number }> = ({ c, t, dur }) => {
  const s = cardState(c, t, dur);
  if (s.opacity <= 0) return null;
  const bg = c.bg ?? 'white';
  const inner = s.w - 2 * CARD_PAD;
  const sc = inner / s.view.w;
  const cardH = s.vh + CARD_PAD + (c.credit ? CREDIT_H : CARD_PAD);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: s.x,
          top: s.y,
          width: s.w,
          height: cardH,
          opacity: s.opacity,
          transform: `translate(${s.dx}px, ${s.dy}px) scale(${s.scale})`,
          background: PAPER[bg],
          border: bg === 'dark' ? `3px solid ${alpha(C.accentText, 0.6)}` : undefined,
          borderRadius: 14,
          padding: CARD_PAD,
          paddingBottom: 0,
          boxSizing: 'border-box',
          boxShadow: '0 16px 34px rgba(0,0,0,0.55)',
          fontFamily,
        }}
      >
        <div style={{ position: 'relative', width: inner, height: s.vh, overflow: 'hidden', borderRadius: 6 }}>
          <Img
            src={staticFile(c.src)}
            style={{ position: 'absolute', left: -s.view.x * sc, top: -s.view.y * sc, width: c.iw * sc, height: c.ih * sc, maxWidth: 'none' }}
          />
          <Shapes s={s} inner={inner} dark={bg === 'dark'} />
        </div>
        {c.credit && (
          <div style={{ height: CREDIT_H, lineHeight: `${CREDIT_H}px`, fontSize: 17, fontWeight: 600, color: CREDIT_INK[bg], textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden' }}>
            {c.credit}
          </div>
        )}
      </div>
      {c.label && s.label > 0 && (
        <div
          style={{
            position: 'absolute',
            left: s.x + s.dx,
            top: s.y + s.dy + cardH + 14 + 12 * (1 - s.label),
            width: s.w,
            textAlign: 'center',
            opacity: s.label * s.opacity,
            fontFamily,
            fontSize: 34,
            fontWeight: 800,
            color: c.label.accent ? C.accentText : C.text,
            textShadow: '0 2px 10px rgba(0,0,0,0.7)',
          }}
        >
          {c.label.text}
        </div>
      )}
    </>
  );
};

/**
 * The real images of an anim scene (landscape only: this video ships landscape), over the scene's
 * own picture and under the badge, cameos and chapter card.
 */
export const RealCards: React.FC<{ cards?: RealCard[]; dim?: DimKey[]; t: number; dur: number }> = ({ cards, dim, t, dur }) => {
  if (!cards?.length && !dim?.length) return null;
  const d = dimState(dim, t, dur);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {d > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(6, 6, 12, ${(DIM_MAX * d).toFixed(3)})` }} />}
      {(cards ?? []).map((c, i) => (
        <Card key={i} c={c} t={t} dur={dur} />
      ))}
    </div>
  );
};
