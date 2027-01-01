// Three robots, three desks, one man who gets every page. See Trio.state.ts.
import React from 'react';
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';
import type { AnimProps } from './types.ts';
import { C, alpha } from '../brand.ts';
import { K, Bubble, Pic, Stamp, Tick, VFrame, cl } from './kit.tsx';
import { mix } from './kit.ts';
import { HEAP, PAGE, PAGE_X, ROWS, frameState, type PageState, type TrioProps } from './Trio.state.ts';

export { frameState };

const JOBS = [
  { title: 'Quote', color: '#6d3df0', robot: 'draw/robot-write.png', date: 'March' },
  { title: 'Contract', color: '#0f766e', robot: 'draw/robot-write-teal.png', date: 'May' },
  { title: 'Email', color: '#c2410c', robot: 'draw/robot-write-orange.png', date: 'March' },
];
const PRICE = '$4,800';
const PRICE_WRONG = '$480';
/** The table top of studio.jpg. */
const FLOOR = 1378;

// SVG images do not hold the render while they load: fetch and decode them all before the first frame.
if (typeof window !== 'undefined') {
  const hold = delayRender('trio images', { timeoutInMilliseconds: 60000 });
  const poses = ['thinking', 'neutral', 'amazed', 'sceptical', 'swamped', 'pen', 'thumbs-sin-auriculares'];
  const files = ['draw/studio.jpg', 'draw/robot-done.png', 'draw/robot-hand.png', ...JOBS.map((j) => j.robot), ...poses.map((n) => `avatar/avatar-${n}.png`)];
  const keep = files.map((f) => Object.assign(new Image(), { src: staticFile(f) }));
  (window as unknown as { trioImages: HTMLImageElement[] }).trioImages = keep;
  // A picture that cannot be decoded stops the render with its name instead of a bare timeout.
  Promise.all(keep.map((i, k) => i.decode().catch(() => Promise.reject(new Error(`cannot decode ${files[k]}`)))))
    .then(() => continueRender(hold))
    .catch(cancelRender);
}

const rowY = (i: number) => PAGE.head + PAGE.row * (i + 0.5);
const typed = (text: string, p: number) => text.slice(0, Math.ceil(text.length * cl(p) - 0.001));

const Line: React.FC<{ i: number; label: string; value: string; p: number; color?: string; glow?: string; glowP?: number }> = ({ i, label, value, p, color = K.ink, glow, glowP = 0 }) =>
  p <= 0.001 ? null : (
    <g>
      {glow && glowP > 0.001 && <rect x={10} y={rowY(i) - 45} width={PAGE.w - 20} height={90} rx={14} fill={glow} opacity={0.38 * cl(glowP)} />}
      <text x={26} y={rowY(i) + 13} fontSize={36} fontWeight={600} fill="#64748b" opacity={cl(p * 4)}>{label}</text>
      <text x={PAGE.w - 26} y={rowY(i) + 18} textAnchor="end" fontSize={52} fontWeight={800} fill={color}>{typed(value, p)}</text>
    </g>
  );

const SCRIBBLE = [320, 250, 340, 190];

/** A page of work (or, turned over, the chat it came from). */
const Page: React.FC<{ job: number; g: PageState; flip?: number; date?: string; red?: number; green?: number; wrong?: number; chat?: React.ReactNode; ring?: number }> = ({
  job, g, flip = 0, date, red = 0, green = 0, wrong = 0, chat, ring = 0,
}) => {
  const j = JOBS[job];
  const sx = Math.max(0.02, Math.abs(Math.cos(cl(flip) * Math.PI)));
  const isChat = flip > 0.5;
  const { w, h, head } = PAGE;
  return (
    <g transform={`translate(${g.x} ${g.y}) scale(${g.s}) rotate(${g.rot} ${w / 2} ${h / 2}) translate(${w / 2} 0) scale(${sx} 1) translate(${-w / 2} 0)`}>
      <rect x={7} y={10} width={w} height={h} rx={20} fill="#000" opacity={0.35} />
      <rect width={w} height={h} rx={20} fill={isChat ? '#1b2436' : '#fbfaf5'} stroke={isChat ? j.color : K.ink} strokeWidth={5} />
      {(isChat || g.title > 0.001) && (
        <g opacity={isChat ? 1 : cl(g.title)}>
          <path d={`M 2.5 ${head} V 20 A 17.5 17.5 0 0 1 20 2.5 H ${w - 20} A 17.5 17.5 0 0 1 ${w - 2.5} 20 V ${head} Z`} fill={j.color} />
          <text x={isChat ? 24 : w / 2} y={49} textAnchor={isChat ? 'start' : 'middle'} fontSize={42} fontWeight={800} fill="#fff">{isChat ? `Chat: ${j.title}` : j.title}</text>
        </g>
      )}
      {isChat ? chat : (
        <>
          {SCRIBBLE.map((len, i) => {
            const k = cl(g.lines * 4 - i);
            return k <= 0.001 ? null : <line key={i} x1={36} x2={36 + len * k} y1={58 + i * 56} y2={58 + i * 56} stroke={i === 0 ? j.color : '#94a3b8'} strokeWidth={i === 0 ? 20 : 14} strokeLinecap="round" />;
          })}
          <Line i={0} label="Price" value={wrong > 0.5 ? PRICE_WRONG : PRICE} p={g.price} color={wrong > 0.5 ? '#dc2626' : K.ink} />
          <Line i={1} label="Done by" value={date ?? j.date} p={g.date} color={red > 0.5 ? '#dc2626' : K.ink} glow={red > green ? K.no : K.ok} glowP={Math.max(red, green)} />
          {ring > 0.001 && <ellipse cx={w - 108} cy={rowY(0)} rx={122} ry={46} pathLength={1} strokeDasharray={`${cl(ring)} 1`} fill="none" stroke="#dc2626" strokeWidth={8} strokeLinecap="round" transform={`rotate(-4 ${w - 108} ${rowY(0)})`} />}
          <Tick x={w - 14} y={14} r={38} pop={g.tick} />
        </>
      )}
    </g>
  );
};

/** Where the pencil tip of robot-write*.png is, as a share of its box. */
const TIP = { x: 0.892, y: 0.795 };
const WRITE_AR = 786 / 620;
const RW = 208;
const Robot: React.FC<{ i: number; t: number; busy: number; nod: number }> = ({ i, t, busy, nod }) => {
  const h = RW * WRITE_AR;
  const x = PAGE_X + 12 + (busy ? 5 * Math.sin(t * 22 + i) : 0);
  const y = ROWS[i] + PAGE.h - 54 + (busy ? 4 * Math.cos(t * 17 + i) : 0) - 16 * nod * Math.abs(Math.sin(t * 7));
  return <Pic src={JOBS[i].robot} x={x + (0.5 - TIP.x) * RW} y={y + (0.5 - TIP.y) * h} w={RW} ar={WRITE_AR} />;
};

const AR: Record<string, number> = { swamped: 806 / 900, pen: 800 / 1000 };
const Me: React.FC<{ pose: string; x: number; w: number }> = ({ pose, x, w }) => {
  const ar = AR[pose] ?? 1;
  const sink = ['neutral', 'amazed', 'sceptical', 'thinking'].includes(pose) ? 40 : 6;
  return <Pic src={`avatar/avatar-${pose}.png`} x={x} y={FLOOR + sink - (w * ar) / 2} w={w} ar={ar} />;
};

const Desk: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={72} y={y} width={616} height={20} rx={8} fill="#b98a63" stroke={K.ink} strokeWidth={4} />
  </g>
);

export const Trio: React.FC<AnimProps & TrioProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const { mode } = p;
  const pair = mode === 'clash' || mode === 'apart';
  const desks = !pair && mode !== 'done';
  const pose = s.mood === 1 ? 'swamped' : s.mood === 2 ? 'thumbs-sin-auriculares' : s.mood === 3 ? 'amazed' : s.mood === 4 ? 'sceptical' : s.mood === 5 ? 'pen' : s.mood === 6 ? 'thinking' : 'neutral';
  const dates = mode === 'share' || mode === 'zero' || mode === 'check' ? ['March', 'March', 'March'] : [undefined, undefined, undefined];
  const chats = [
    <React.Fragment key="q">
      <Bubble x={PAGE.w - 18} y={92} side="user" text={typed('What were we doing?', s.askMsg) || ' '} size={42} maxW={340} fill="#dbeafe" pop={s.askMsg > 0 ? 1 : 0} />
    </React.Fragment>,
    <React.Fragment key="c">
      <Bubble x={PAGE.w - 18} y={80} side="user" text="Make the email shorter" size={34} maxW={320} fill="#dbeafe" pop={s.wrongMsg} />
      <Bubble x={18} y={204} side="other" text="Which email?" size={32} maxW={330} fill="#99f6e4" pop={s.huh} />
    </React.Fragment>,
    null,
  ];
  // The pasted quote stays in the chat it landed in.
  const pasted = (c: number) => c < 0.999 ? null : <Page job={0} g={{ ...s.pages[0], x: 170, y: 90, s: 0.52, rot: 0 }} />;
  const penW = 540;
  const near = s.pages[0].s > 1.001 && mode === 'check';
  const pageEl = (i: number) => (
    <g key={i} opacity={i === 2 ? 1 - s.near : 1}><Page job={i} g={s.pages[i]} flip={s.flips[i]} chat={mode === 'share' && i > 0 ? pasted(s.copies[i - 1]) : chats[i]} date={dates[i]} red={i < 2 ? s.red[i] : 0} green={s.green} wrong={s.wrong[i]} ring={i === 0 ? s.ring : 0} /></g>
  );
  return (
    <VFrame vertical={p.vertical}>
      <defs>
        <linearGradient id="trio-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#555" />
          <stop offset="0.1" stopColor="#fff" />
          <stop offset="0.76" stopColor="#fff" />
          <stop offset="0.9" stopColor="#555" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="trio-room" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <rect width={1080} height={1920} fill="url(#trio-fade)" />
        </mask>
        <clipPath id="trio-floor"><rect x={0} y={0} width={1080} height={FLOOR} /></clipPath>
      </defs>
      <image href={staticFile('draw/studio.jpg')} width={1080} height={1920} mask="url(#trio-room)" opacity={0.95} />
      <g clipPath="url(#trio-floor)">
        {desks && (
          <>
            {JOBS.map((j, i) => (
              <g key={i} opacity={i === 2 ? 1 - s.near : 1}>
                {s.zones > 0.001 && <rect x={62} y={ROWS[i] - 14} width={636} height={PAGE.h + 28} rx={24} fill={alpha(j.color, 0.28 * s.zones)} stroke={j.color} strokeWidth={6} opacity={s.zones} />}
                <Desk y={ROWS[i] + PAGE.h - 4} />
                <Robot i={i} t={p.t} busy={s.busy[i]} nod={s.nod} />
                <Stamp x={168} y={ROWS[i] + 226} text="Done!" pop={s.said[i]} size={38} rot={-5} color={K.ok} />
              </g>
            ))}
            {s.wires > 0.001 && [0, 1].map((i) => (
              <path key={i} opacity={1 - s.near} d={`M ${PAGE_X + PAGE.w} ${ROWS[i] + 170} C ${PAGE_X + PAGE.w + 80} ${ROWS[i] + 170} ${PAGE_X + PAGE.w + 80} ${ROWS[i + 1] + 110} ${PAGE_X + PAGE.w} ${ROWS[i + 1] + 110}`} pathLength={1} strokeDasharray={`${cl(s.wires * 2 - i)} 1`} fill="none" stroke={s.wrong[i + 1] > 0.001 ? K.no : K.ok} strokeWidth={cl(s.wires * 2 - i) > 0 ? 9 : 0} strokeLinecap="round" />
            ))}
          </>
        )}

        {/* The man they all report to */}
        {pair || mode === 'done' || pose === 'pen' ? null : <Me pose={pose} x={850} w={pose === 'swamped' ? 430 : 340} />}

        {pair && <Me pose={pose} x={mix(540, 800, cl(s.reply))} w={430} />}
        {(desks || pair) && (near ? [1, 2, 0] : [2, 1, 0]).filter((i) => !pair || i < 2).map(pageEl)}
        {/* The pile on him */}
        {s.heap.map((k, i) => k > 0.001 && (
          <Page key={`heap${i}`} job={i} g={{ x: mix(PAGE_X, HEAP[i].x, k), y: mix(ROWS[i], HEAP[i].y, k) + 1300 * s.heapOut * s.heapOut, s: 1, rot: HEAP[i].rot * k, lines: 1, title: 0, price: 0, date: 0, tick: 0 }} />
        ))}
        {/* With the red pen, his hand is over the page he marks */}
        {desks && pose === 'pen' && <Me pose="pen" x={850 - 0.18 * penW} w={penW} />}

        {s.focusOn > 0.001 && (
          <rect x={PAGE_X - 14} y={mix(ROWS[Math.floor(s.focus)], ROWS[Math.min(2, Math.ceil(s.focus))], s.focus % 1) - 14} width={PAGE.w + 28} height={PAGE.h + 28} rx={30} fill="none" stroke={K.warm} strokeWidth={10} opacity={cl(s.focusOn)} />
        )}

        {pair && s.reply > 0.001 && (
          <g opacity={cl(s.reply)} transform={`translate(0 ${(1 - cl(s.reply)) * 20})`}>
            <text x={92} y={850} fontSize={40} fontWeight={700} fill={C.text}>The client:</text>
            <Bubble x={80} y={874} side="other" text="March or May?" size={64} maxW={600} fill="#fff" />
          </g>
        )}

        {/* Copies of the quote on their way to the other two chats */}
        {mode === 'share' && s.copies.map((c, i) => c > 0.001 && c < 0.999 && (
          <Page key={i} job={0} g={{ ...s.pages[0], x: mix(PAGE_X + 110, PAGE_X + 170, c) + 170 * Math.sin(c * Math.PI), y: mix(ROWS[0] + 60, ROWS[i + 1] + 90, c), s: 0.52, rot: 6 * Math.sin(c * Math.PI) }} />
        ))}

        {/* The zero that falls out of the price */}
        {mode === 'zero' && s.drop > 0.001 && s.drop < 0.999 && (
          <text x={PAGE_X + PAGE.w - 42 + 60 * s.drop} y={ROWS[0] + rowY(0) + 18 + 620 * s.drop * s.drop} textAnchor="middle" fontSize={52 + 60 * cl(s.drop * 3)} fontWeight={900} fill={K.no} stroke={C.bg0} strokeWidth={6} paintOrder="stroke" transform={`rotate(${160 * s.drop} ${PAGE_X + PAGE.w - 42 + 60 * s.drop} ${ROWS[0] + rowY(0) + 620 * s.drop * s.drop})`}>0</text>
        )}
        {s.should > 0.001 && (
          <g opacity={cl(s.should)}>
            <rect x={716} y={372} width={292} height={150} rx={24} fill={C.bg0} stroke={K.no} strokeWidth={5} />
            <text x={862} y={424} textAnchor="middle" fontSize={38} fontWeight={700} fill={C.text}>should be</text>
            <text x={862} y={494} textAnchor="middle" fontSize={66} fontWeight={900} fill={K.no}>$4,800</text>
          </g>
        )}
        {(mode === 'zero' || mode === 'check') && [0, 1, 2].map((i) => <Tick key={i} x={100} y={ROWS[i] + 34} r={30} pop={s.agree} />)}

        {/* A fourth robot wants to start */}
        {s.fourth > 0.001 && (
          <g opacity={cl(s.fourth * 2)}>
            <Pic src="draw/robot-hand.png" x={862 + (1 - s.fourth) * 260} y={620} w={270} ar={981 / 620} />
            <Stamp x={862} y={908} text="Wait" pop={s.wait} size={62} rot={-6} color={K.warm} />
          </g>
        )}

        {/* Any more: pages rush past him, all of them ticked */}
        {s.rush > 0.001 && Array.from({ length: 12 }, (_, k) => {
          const q = s.rush * 2.1 - k * 0.1;
          if (q <= 0 || q >= 1) return null;
          const g: PageState = { x: mix(-420, 1120, q), y: 320 + ((k * 283) % 640), s: 0.95, rot: ((k * 37) % 17) - 8, lines: 1, title: 0, price: 0, date: 0, tick: cl((q - 0.35) * 8) };
          return <Page key={k} job={k % 3} g={g} />;
        })}

        {mode === 'done' && (() => {
          const w = 560;
          const ar = 1076 / 760;
          const top = FLOOR - 14 - w * ar;
          const x = 348;
          const bob = 6 * Math.sin(p.t * 5);
          return (
            <>
              <Me pose={pose === 'pen' ? 'neutral' : pose} x={850} w={380} />
              <Pic src="draw/robot-done.png" x={x} y={top + (w * ar) / 2 + bob} w={w} ar={ar} />
              <text x={x} y={top + 120 + bob} textAnchor="middle" fontSize={124 * (0.6 + 0.4 * s.sign)} fontWeight={900} fill="#0f9f6e" opacity={cl(s.sign)}>Done</text>
              <Page job={0} g={{ ...s.pages[0], x: mix(160, 640, s.give), y: mix(top - PAGE.h * 0.9 - 2 + bob, 690, s.give) - 90 * Math.sin(s.give * Math.PI), s: 0.9, rot: 4 * s.give }} />
              <Stamp x={826} y={596} text="Your turn" pop={s.turn} size={50} rot={-5} color={K.warm} />
            </>
          );
        })()}
      </g>
    </VFrame>
  );
};
