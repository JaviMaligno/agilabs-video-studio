// TestBars: the test of the obvious fix and the few-shot collapse. State in TestBars.state.ts.
import React from "react";
import { C, alpha } from "../brand.ts";
import { fontFamily } from "../theme.ts";
import { Stage, stageOf } from "./Stage.tsx";
import type { AnimProps } from "./types.ts";
import {
  DOCS,
  EXAMPLES,
  FEWSHOT,
  HOTPOT,
  frameState,
  type TestBarsProps,
  type TestFrame,
} from "./TestBars.state.ts";
import {
  AMBER,
  Chip,
  Cross,
  GREEN,
  H,
  INK,
  Ink,
  Page,
  RED,
  RubberStamp,
  W,
} from "./draw.tsx";

const BAR_X = 270;
const BAR_W = 600;
const barW = (v: number, max = 1) => (Math.max(0, v) / max) * BAR_W;
/** HotpotQA scores sit around 0.3-0.5: their axis tops at 0.6 so the bars read at reel size. */
const HOT_MAX = 0.6;
const fmt = (v: number) => v.toFixed(2);

const Bar: React.FC<{
  y: number;
  label: string;
  v: number;
  color: string;
  value?: string;
  ghost?: number;
  max?: number;
}> = ({ y, label, v, color, value, ghost, max = 1 }) => (
  <g>
    <text
      x={BAR_X - 20}
      y={y + 60}
      textAnchor="end"
      fontSize={44}
      fontWeight={800}
      fill={C.text}
    >
      {label}
    </text>
    {ghost !== undefined && (
      <rect
        x={BAR_X}
        y={y}
        width={barW(ghost, max)}
        height={90}
        rx={14}
        fill="none"
        stroke={alpha(C.muted, 0.7)}
        strokeWidth={4}
        strokeDasharray="12 10"
      />
    )}
    <rect
      x={BAR_X}
      y={y}
      width={barW(v, max)}
      height={90}
      rx={14}
      fill={color}
    />
    {value && (
      <text
        x={BAR_X + barW(v, max) + 16}
        y={y + 62}
        fontSize={52}
        fontWeight={900}
        fill={C.text}
      >
        {value}
      </text>
    )}
  </g>
);

const Test: React.FC<{ f: TestFrame }> = ({ f }) => {
  // three pages: apart while each is cached on its own, then pasted together into one prompt
  const apart = [170, 480, 790];
  const together = [350, 480, 610];
  // centred on the stage until the chart arrives, then up to make room for it
  const lift = 230 * (1 - f.chart);
  return (
    <g>
      <Chip
        x={480}
        y={40}
        text="a small open model"
        color={C.accentText}
        p={f.title}
        font={38}
      />
      <g transform={`translate(0 ${lift})`}>
        {f.pasted > 0.01 && (
          <rect
            x={150}
            y={120}
            width={660}
            height={390}
            rx={26}
            fill={alpha(C.card, 0.7)}
            stroke={C.accentText}
            strokeWidth={5}
            strokeDasharray="14 12"
            opacity={f.pasted}
          />
        )}
        {f.pasted > 0.5 && (
          <text
            x={480}
            y={552}
            textAnchor="middle"
            fontSize={36}
            fontWeight={800}
            fill={C.accentText}
            opacity={(f.pasted - 0.5) * 2}
          >
            pasted into one prompt
          </text>
        )}
        {Array.from({ length: DOCS }, (_, i) => {
          const p = f.docs[i];
          if (p <= 0.01) return null;
          const cx = apart[i] + (together[i] - apart[i]) * f.pasted;
          return (
            <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * 40})`}>
              <Page x={cx - 110} y={150} w={220} h={315} />
              {[0, 1, 2, 3].map((k) => (
                <rect
                  key={k}
                  x={cx - 72}
                  y={225 + k * 46}
                  width={k === 3 ? 80 : 135}
                  height={14}
                  rx={7}
                  fill={alpha("#64748b", 0.55)}
                />
              ))}
              <Ink
                x={cx}
                y={430}
                text="cached"
                p={f.cachedEach[i] * (1 - f.pasted)}
                color={GREEN}
                font={34}
                rot={-8}
              />
            </g>
          );
        })}
      </g>
      {f.chart > 0.01 && (
        <g opacity={f.chart}>
          <text x={40} y={628} fontSize={42} fontWeight={900} fill={C.text}>
            HotpotQA
            <tspan fill={C.muted} fontWeight={700}>
              {" "}
              · F1
            </tspan>
          </text>
          <Bar
            y={655}
            max={HOT_MAX}
            label="full"
            v={f.barA}
            color={C.accent}
            value={f.barA >= HOTPOT.full - 1e-6 ? fmt(HOTPOT.full) : undefined}
          />
          <Bar
            y={775}
            max={HOT_MAX}
            label="pasted"
            v={f.barB}
            color={RED}
            value={f.valueB > 0.5 ? fmt(HOTPOT.pasted) : undefined}
          />
          <Ink
            x={BAR_X + barW(HOTPOT.pasted, HOT_MAX) / 2}
            y={820}
            text="position fixed"
            p={f.fixInk}
            color="#f8fafc"
            font={26}
            rot={-4}
          />
          <Chip
            x={480}
            y={925}
            text="no change"
            color={AMBER}
            p={f.noChange}
            font={34}
            rot={4}
          />
        </g>
      )}
      {f.headline > 0.01 && (
        <text
          x={480}
          y={1060}
          textAnchor="middle"
          fontSize={78}
          fontWeight={900}
          fill={C.text}
          opacity={f.headline}
        >
          {fmt(HOTPOT.full)} <tspan fill={RED}>→ {fmt(HOTPOT.pasted)}</tspan>
        </text>
      )}
      {f.stampLift < 0.999 && (
        <RubberStamp
          cx={BAR_X + barW(HOTPOT.pasted, HOT_MAX) / 2}
          bottom={800 - 500 * f.stampLift}
          h={240}
          opacity={Math.min(1, (1 - f.stampLift) * 2.5)}
        />
      )}
    </g>
  );
};

// deterministic scatter offsets for the 32 cards
const jitter = (i: number) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.678;
  return {
    dx: (a - Math.floor(a) - 0.5) * 2,
    dy: (b - Math.floor(b) - 0.5) * 2,
  };
};

const FewShot: React.FC<{ f: TestFrame }> = ({ f }) => {
  const cols = 8;
  const cw = 98;
  const ch = 78;
  const gx = 12;
  const gy = 12;
  const x0 = (960 - (cols * cw + (cols - 1) * gx)) / 2;
  const y0 = 100;
  return (
    <g>
      <Chip
        x={480}
        y={40}
        text="few-shot: worked examples"
        color={C.accentText}
        p={f.title}
        font={36}
      />
      {Array.from({ length: EXAMPLES }, (_, i) => {
        const p = f.cards[i];
        if (p <= 0.01) return null;
        const j = jitter(i);
        const x = x0 + (i % cols) * (cw + gx) + j.dx * 40 * f.scatter;
        // the bottom row only scatters upwards, so no card reaches the "each cached on its own" line
        const row = Math.floor(i / cols);
        const y = y0 + row * (ch + gy) + (row === 3 ? -Math.abs(j.dy) : j.dy) * 30 * f.scatter;
        return (
          <g
            key={i}
            opacity={p}
            transform={`translate(${x + cw / 2} ${y + ch / 2}) rotate(${j.dx * 14 * f.scatter}) scale(${0.6 + 0.4 * p}) translate(${-cw / 2} ${-ch / 2})`}
          >
            <rect
              x={0}
              y={0}
              width={cw}
              height={ch}
              rx={10}
              fill="#eef2f8"
              stroke={INK}
              strokeWidth={3.5}
            />
            <text x={10} y={30} fontSize={22} fontWeight={900} fill="#475569">
              Q
            </text>
            <rect
              x={34}
              y={17}
              width={52}
              height={10}
              rx={5}
              fill={alpha("#64748b", 0.6)}
            />
            <rect
              x={8}
              y={44}
              width={30}
              height={24}
              rx={6}
              fill={f.format > 0.5 ? GREEN : alpha("#64748b", 0.35)}
              stroke={INK}
              strokeWidth={2.5}
            />
            <text
              x={23}
              y={63}
              textAnchor="middle"
              fontSize={18}
              fontWeight={900}
              fill={INK}
            >
              A
            </text>
            <rect
              x={46}
              y={51}
              width={40}
              height={10}
              rx={5}
              fill={
                f.format > 0.5 ? alpha("#16a34a", 0.7) : alpha("#64748b", 0.5)
              }
            />
            {f.stamps[i] > 0.01 && (
              <circle
                cx={cw - 14}
                cy={14}
                r={11 * f.stamps[i]}
                fill={GREEN}
                stroke={INK}
                strokeWidth={2.5}
              />
            )}
          </g>
        );
      })}
      {f.format > 0.01 && (
        <text
          x={480}
          y={506}
          textAnchor="middle"
          fontSize={32}
          fontWeight={800}
          fill={GREEN}
          opacity={f.format * (1 - f.scatter)}
        >
          same format every time
        </text>
      )}
      {f.scatter > 0.3 && (
        <text
          x={480}
          y={506}
          textAnchor="middle"
          fontSize={34}
          fontWeight={800}
          fill={AMBER}
          opacity={Math.min(1, (f.scatter - 0.3) * 2)}
        >
          each cached on its own
        </text>
      )}
      {f.newQ > 0.01 && (
        <g opacity={f.newQ} transform={`translate(0 ${(1 - f.newQ) * 30})`}>
          <rect
            x={250}
            y={535}
            width={460}
            height={88}
            rx={16}
            fill="#eef2f8"
            stroke={f.newQBad > 0.5 ? RED : C.accentText}
            strokeWidth={5}
          />
          <text x={275} y={590} fontSize={32} fontWeight={900} fill={INK}>
            new Q
          </text>
          <rect
            x={400}
            y={556}
            width={46}
            height={44}
            rx={8}
            fill={f.newQBad > 0.5 ? alpha(RED, 0.4) : GREEN}
            stroke={INK}
            strokeWidth={3}
          />
          <text
            x={423}
            y={590}
            textAnchor="middle"
            fontSize={28}
            fontWeight={900}
            fill={INK}
          >
            A
          </text>
          <rect
            x={460}
            y={570}
            width={130}
            height={14}
            rx={7}
            fill={f.newQBad > 0.5 ? alpha(RED, 0.6) : alpha("#16a34a", 0.7)}
          />
          <Cross x={660} y={605} p={f.newQBad} size={80} />
        </g>
      )}
      {f.chart > 0.01 && (
        <g opacity={f.chart}>
          <text x={40} y={710} fontSize={42} fontWeight={900} fill={C.text}>
            right answers
            <tspan fill={C.muted} fontWeight={700}>
              {" "}
              · 32 examples
            </tspan>
          </text>
          <Bar
            y={750}
            label=""
            v={f.barA}
            color={f.valueB > 0.5 ? RED : C.accent}
            ghost={FEWSHOT.before}
            value={
              f.valueB > 0.5
                ? fmt(FEWSHOT.after)
                : f.barA >= FEWSHOT.before - 1e-6
                  ? fmt(FEWSHOT.before)
                  : undefined
            }
          />
        </g>
      )}
      {f.headline > 0.01 && (
        <text
          x={480}
          y={960}
          textAnchor="middle"
          fontSize={78}
          fontWeight={900}
          fill={C.text}
          opacity={f.headline}
        >
          {fmt(FEWSHOT.before)} <tspan fill={RED}>→ {fmt(FEWSHOT.after)}</tspan>
        </text>
      )}
    </g>
  );
};

export const TestBars: React.FC<AnimProps & TestBarsProps> = ({
  t,
  beats,
  dur,
  vertical,
  mode,
  marksAt,
}) => {
  const f = frameState({ mode, marksAt }, t, beats, dur);
  const st = stageOf(vertical);
  const scale = Math.min(st.w / W, st.h / H);
  return (
    <Stage vertical={vertical} fill>
      <svg
        width={W * scale}
        height={H * scale}
        viewBox={`0 0 ${W} ${H}`}
        style={{
          position: "absolute",
          left: (st.w - W * scale) / 2,
          top: (st.h - H * scale) / 2,
          overflow: "visible",
          fontFamily,
        }}
      >
        {mode === "test" ? <Test f={f} /> : <FewShot f={f} />}
      </svg>
    </Stage>
  );
};
