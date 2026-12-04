import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { tx } from '../types.ts';
import type { AnimProps } from './types.ts';
import { frameState, type RaceProps } from './Race.state.ts';
import { Stage, stageOf } from './Stage.tsx';

export { frameState };
export type { RaceProps };

const TEAL = '#2dd4bf';
const AMBER = '#f59e0b';

const Tag: React.FC<{ text: string; color: string; size: number }> = ({ text, color, size }) => (
  <div
    style={{
      position: 'absolute',
      left: -size * 0.12,
      top: -size * 0.14,
      transform: 'rotate(-8deg)',
      background: '#f5efe0',
      color: '#1a1a24',
      border: `4px solid ${color}`,
      borderRadius: 12,
      padding: '4px 14px',
      fontSize: size * 0.2,
      fontWeight: 800,
      whiteSpace: 'nowrap',
      boxShadow: '0 6px 14px rgba(0,0,0,0.4)',
    }}
  >
    {text}
  </div>
);

/** A receipt strip hanging from a printer slot; past `maxH` the rest lies along the floor. */
const Receipt: React.FC<{ x: number; top: number; w: number; len: number; maxH: number; floorRoom: number }> = ({ x, top, w, len, maxH, floorRoom }) => {
  const total = len * (maxH + floorRoom);
  const down = Math.min(total, maxH);
  const along = Math.max(0, total - maxH);
  const lines = Math.floor(down / 26);
  const paper = '#f5efe0';
  return (
    <>
      <div style={{ position: 'absolute', left: x, top, width: w, height: down, background: paper, borderRadius: '0 0 6px 6px', overflow: 'hidden' }}>
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 14, right: 14 + ((i * 37) % 40), top: 14 + i * 26, height: 5, borderRadius: 3, background: alpha('#64748b', 0.55) }} />
        ))}
      </div>
      {along > 0 && (
        <div style={{ position: 'absolute', left: x + w - 6, top: top + maxH - w * 0.35, width: along, height: w * 0.35, background: paper, borderRadius: '0 8px 8px 0' }} />
      )}
    </>
  );
};

export const Race: React.FC<AnimProps & RaceProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const box = stageOf(p.vertical);
  const W = box.w;
  const H = box.h;
  const startX = 150;
  const trackW = W - 300;
  const finishPx = startX + trackW * s.finish;
  const lanes = [
    { key: 'big', y: 60, size: 270, color: TEAL, img: 'cast/robot-teal.png', x: s.bigX, bob: s.bigBob, tag: p.names ? 'Opus' : '2×', receipt: s.bigReceipt },
    { key: 'small', y: 410, size: 190, color: AMBER, img: 'cast/robot-amber.png', x: s.smallX, bob: s.smallBob, tag: p.names ? 'Sonnet' : '1×', receipt: s.smallReceipt },
  ] as const;
  const printerTop = 700;
  const receiptTop = printerTop + 46;
  const maxH = H - receiptTop - 30;
  const cols = [W * 0.14, W * 0.5];
  const colW = 150;
  // Same scale for both receipts: 1 = straight down plus FLOOR px along the floor.
  const FLOOR = 300;
  return (
    <Stage vertical={p.vertical} fill>
      {/* track */}
      {lanes.map((l) => (
        <div key={`lane-${l.key}`} style={{ position: 'absolute', left: 20, width: W - 40, top: l.y + l.size + 4, height: 6, borderRadius: 3, background: alpha(C.muted, 0.35) }} />
      ))}
      <div style={{ position: 'absolute', left: startX - 4, top: 20, width: 6, height: 560, background: alpha(C.muted, 0.6) }} />
      <div
        style={{
          position: 'absolute',
          left: finishPx + 70,
          top: 20,
          width: 22,
          height: 560,
          backgroundImage: 'repeating-conic-gradient(#f8fafc 0% 25%, #1a1a24 0% 50%)',
          backgroundSize: '22px 22px',
          opacity: 0.9,
        }}
      />
      {/* robots */}
      {lanes.map((l) => (
        <div key={l.key} style={{ position: 'absolute', left: startX + trackW * l.x - l.size / 2, top: l.y - l.bob * (l.key === 'small' ? 54 : 36), width: l.size, height: l.size }}>
          <Img src={staticFile(l.img)} style={{ width: l.size, height: l.size }} />
          <Tag text={l.tag} color={l.color} size={l.size} />
        </div>
      ))}
      {/* headline on frame 0 */}
      {p.headline && (
        <div
          style={{
            position: 'absolute',
            left: 30,
            right: 30,
            top: printerTop + 60,
            fontSize: 74,
            fontWeight: 800,
            lineHeight: 1.12,
            textAlign: 'center',
            opacity: 1 - Math.min(1, (s.bigReceipt + s.smallReceipt) * 10),
          }}
        >
          {tx(p.headline, p.lang)}
        </div>
      )}
      {/* printers and receipts */}
      {lanes.map((l, i) => (
        <React.Fragment key={`print-${l.key}`}>
          <Receipt x={cols[i] + 20} top={receiptTop} w={colW - 40} len={l.receipt} maxH={maxH} floorRoom={FLOOR} />
          <div style={{ position: 'absolute', left: cols[i], top: printerTop, width: colW, height: 54, borderRadius: 12, background: '#2a2a36', border: `4px solid ${l.color}` }}>
            <div style={{ position: 'absolute', left: 16, right: 16, bottom: 8, height: 8, borderRadius: 4, background: '#0a0a0f' }} />
          </div>
          {p.labels && (
            <div
              style={{
                position: 'absolute',
                left: cols[i] - 60,
                width: colW + 120,
                top: printerTop - 92,
                textAlign: 'center',
                fontSize: 72,
                fontWeight: 800,
                opacity: s.labelsIn,
                color: i === 0 ? TEAL : AMBER,
              }}
            >
              {tx(i === 0 ? p.labels.big : p.labels.small, p.lang)}
            </div>
          )}
        </React.Fragment>
      ))}
      {p.ratio && (
        <div style={{ position: 'absolute', left: cols[0] + colW + 10, top: receiptTop + maxH * 0.45, fontSize: 110, fontWeight: 800, opacity: s.ratioIn, color: TEAL }}>
          {p.ratio}
        </div>
      )}
    </Stage>
  );
};
