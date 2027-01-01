import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import type { AnimProps } from './types.ts';
import { frameState, type SpyProps } from './Spy.state.ts';

export { frameState };
export type { SpyProps };

const PAPER = '#fbf7ec';
const INK = '#1e293b';
const HOT = '#f97316';
const YELLOW = '#fde68a';

/** Keys of the drawn laptop (art/laptop.png): x, y, width, height. */
const KEYS = [
  ...[200, 262, 323, 383, 443, 502, 561, 621, 680, 740, 802, 861].map((x) => [x, 1042, 52, 20]),
  ...[229, 290, 351, 411, 472, 533, 593, 654, 715, 777, 837].map((x) => [x, 1069, 53, 21]),
  ...[144, 206, 271, 710, 804].map((x) => [x, 1098, 57, 23]),
];

const at = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box' });
const pop = (k: number, from = 0.6): React.CSSProperties => ({ opacity: Math.min(1, k * 1.5), transform: `scale(${interpolate(k, [0, 1], [from, 1])})` });

const Folder: React.FC<{ x: number; y: number; k: number; lit: number }> = ({ x, y, k, lit }) => (
  <svg width={210} height={160} viewBox="0 0 210 160" style={{ ...at(x, y), ...pop(k) }}>
    <path d="M8 24 q0 -14 14 -14 h54 l20 22 h92 q14 0 14 14 v90 q0 14 -14 14 h-166 q-14 0 -14 -14 z" fill={lit > 0.5 ? '#fbbf24' : '#6673c4'} stroke="#10152b" strokeWidth={5} />
    <rect x={8} y={54} width={194} height={96} rx={12} fill={lit > 0.5 ? '#fcd34d' : '#8390e0'} stroke="#10152b" strokeWidth={5} />
  </svg>
);

const Lens: React.FC<{ x: number; y: number; s?: number; k: number }> = ({ x, y, s = 1, k }) => (
  <svg width={260 * s} height={260 * s} viewBox="0 0 260 260" style={{ ...at(x, y), opacity: k }}>
    <line x1={168} y1={168} x2={238} y2={238} stroke="#10152b" strokeWidth={38} strokeLinecap="round" />
    <line x1={168} y1={168} x2={238} y2={238} stroke={HOT} strokeWidth={24} strokeLinecap="round" />
    <circle cx={104} cy={104} r={84} fill={alpha('#ffffff', 0.16)} stroke="#10152b" strokeWidth={24} />
    <circle cx={104} cy={104} r={84} fill="none" stroke={PAPER} strokeWidth={12} />
  </svg>
);

const SmallSlip: React.FC<{ style: React.CSSProperties; n?: number }> = ({ style, n }) => (
  <div style={{ ...style, width: 180, height: 224, background: PAPER, borderRadius: 14, boxShadow: '0 14px 30px rgba(0,0,0,.5)', padding: 18, boxSizing: 'border-box' }}>
    <div style={{ color: HOT, fontSize: 54, fontWeight: 900, lineHeight: 1, height: 58 }}>{n}</div>
    {[1, 0.75, 0.9, 0.6].map((w, i) => <div key={i} style={{ height: 13, width: `${w * 100}%`, background: '#94a3b8', borderRadius: 7, marginTop: 16 }} />)}
  </div>
);

const Row: React.FC<{ name: string; value: React.ReactNode; k: number; hot?: number }> = ({ name, value, k, hot = 0 }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: k, transform: `translateX(${(1 - k) * -30}px)`, background: alpha('#fde68a', hot), borderRadius: 12, padding: '9px 14px', fontSize: 38, fontWeight: 800 }}>
    <span style={{ color: '#64748b' }}>{name}</span><span>{value}</span>
  </div>
);

/** A drawn fingerprint: nested arches that trace themselves. */
const Print: React.FC<{ k: number }> = ({ k }) => (
  <svg width={300} height={360} viewBox="0 0 300 360" style={{ position: 'absolute', left: 0, top: 0 }}>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const r = 24 + i * 22;
      return <path key={i} d={`M ${150 - r} ${250 + (i % 2) * 34} V 170 A ${r} ${r * 1.12} 0 0 1 ${150 + r} 170 V ${276 - (i % 3) * 26}`} pathLength={1} fill="none" stroke={HOT} strokeWidth={11} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, Math.max(0, k * 1.6 - i * 0.1))} opacity={k > i * 0.06 ? 1 : 0} />;
    })}
  </svg>
);

export const Spy: React.FC<AnimProps & SpyProps> = (p) => {
  const s = frameState(p, p.t, p.beats, p.dur);
  const { clock, starts, on, during } = s;
  const bob = Math.sin(clock * 3) * 5;
  const push = 1 + 0.015 * (1 + Math.sin(clock * 0.12));
  const sweep = Math.sin(clock * 2.1);

  const v0 = during(0, 0);
  const files = during(1, 1);
  const found = during(2, 2);
  const mine = during(3, 3);
  const detail = during(4, 4);
  const firm = during(5, 5);
  const verdict = during(10, 10);
  const blame = during(11, 11);
  const last = during(12, 12);
  const hidden = during(6, 6);
  const could = during(7, 7);
  const says = during(8, 8);
  const caught = during(9, 9);
  const flip = on('switch', 6, 4.4, 0.3);
  const keysAt = on('count', 7, 3, 0.2);
  const typed = Math.floor(s.typing * 7);
  const roam = Math.min(1, Math.max(0, (clock - starts[11]) / 4.2));

  const lensT = clock - starts[1];
  const lx = 420 + Math.sin(lensT * 1.7) * 230;
  const ly = 480 + Math.sin(lensT * 2.6) * 110;
  const health = on('health', 2, 5);
  const print = on('works', 4, 4.4, 0.8);
  const send = on('sift', 5, 0.8, 0.9);
  const admit = on('admit', 5, 4.6);
  const dates = on('years', 5, 7.4);
  const mistake = on('mistake', 5, 8.5, 0.22);
  const proven = on('proven', 10, 1.8, 0.22);
  const msgs = on('messages', 10, 4.5);
  const quote = on('quote', 10, 6.6, 0.7);
  const trust = on('enough', 11, 3);

  return (
    <div style={{ ...at(0, 0, 1080, 1920), overflow: 'hidden', fontFamily, background: '#0b1220', color: INK }}>
      <Img src={staticFile('art/laptop.png')} style={{ ...at(0, 0, 1080, 1920), objectFit: 'cover', transform: `scale(${push})`, transformOrigin: '540px 640px' }} />

      {/* 1 · the question: a door opens in the app icon and something looks around */}
      {v0 > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: v0 }}>
          <div style={{ ...at(120, 520, 350, 350), background: '#05050a', borderRadius: 74, border: `8px solid ${INK}` }} />
          <div style={{ ...at(150 + 130 * s.out, 512 + bob, 400, 400), transform: `scale(${0.7 + 0.3 * s.out}) rotate(${sweep * 5}deg)`, transformOrigin: '20% 70%' }}>
            <svg width={800} height={400} style={at(0, 0)}>
              <defs><linearGradient id="beam" x1="0" x2="1"><stop offset="0" stopColor={YELLOW} stopOpacity={0.9} /><stop offset="1" stopColor={YELLOW} stopOpacity={0} /></linearGradient></defs>
              <polygon points="350,214 720,70 720,400 350,256" fill="url(#beam)" />
            </svg>
            <Img src={staticFile('cast/robot-search.png')} style={at(0, 0, 400)} />
          </div>
          <Img src={staticFile('cast/claude-icon.png')} style={{ ...at(96, 496, 398), transform: `perspective(1100px) rotateY(${-64 * s.door}deg)`, transformOrigin: '6% 50%' }} />
          <div style={{ ...at(108, 892, 200), fontSize: 40, fontWeight: 900, color: C.text, textShadow: '0 4px 14px #000' }}>Claude</div>
          <div style={{ ...at(0, 326, 1080), textAlign: 'center', fontSize: 118, fontWeight: 900, color: C.text, letterSpacing: -3, textShadow: '0 8px 28px #000' }}>Spyware?</div>
        </div>
      )}

      {/* 2-3 · the files on his Mac, and the slip with the chat title */}
      {files + found > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: Math.min(1, files + found) }}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 160 + (i % 3) * 275;
            const y = 420 + Math.floor(i / 3) * 230;
            return <Folder key={i} x={x} y={y} k={Math.min(1, Math.max(0, (clock - s.who) * 4 - i * 0.6))} lit={i === 4 ? found : 0} />;
          })}
          <Lens x={lx} y={ly} k={files * (1 - found) * Math.min(1, Math.max(0, (clock - s.who) * 3))} />
          <div style={{ ...at(130, 360, 820, 540), background: PAPER, borderRadius: 26, boxShadow: '0 30px 70px rgba(0,0,0,.65)', padding: '34px 40px', opacity: found, transform: `translateY(${(1 - on('report', 2, 0.5, 0.6)) * -40}px) scale(${0.16 + 0.84 * on('report', 2, 0.5, 0.6)})`, transformOrigin: '50% 80%' }}>
            <div style={{ fontSize: 56, fontWeight: 900 }}>Report</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: HOT, opacity: on('another', 2, 1.6), marginTop: 4 }}>sent to another company →</div>
            <div style={{ height: 4, background: '#cbd5e1', margin: '24px 0' }} />
            <div style={{ fontSize: 38, fontWeight: 800, color: '#64748b', opacity: on('title', 2, 3) }}>Title of his private chat</div>
            <div style={{ marginTop: 12, padding: '14px 18px', borderRadius: 16, background: alpha(YELLOW, on('title', 2, 3) * (0.35 + 0.65 * health)), fontSize: 62, fontWeight: 900, lineHeight: 1.12, opacity: on('title', 2, 3) }}>“B12 and pins and needles relief”</div>
            <div style={{ ...at(40, 474), fontSize: 28, fontWeight: 700, color: '#64748b' }}>Published by David Bellamy</div>
          </div>
        </div>
      )}

      {/* 4 · four of them on my own Mac */}
      {mine > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: mine }}>
          <div style={{ ...at(0, 330, 1080), textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.text }}>My Mac</div>
          {[0, 1, 2].map((i) => <Folder key={i} x={160 + i * 275} y={530} k={mine * (1 - s.slips[0])} lit={0} />)}
          <Lens x={400 + Math.sin((clock - starts[3]) * 2.4) * 240} y={500 + bob} k={mine * (1 - s.slips[0])} />
          {s.slips.map((k, i) => <SmallSlip key={i} n={i + 1} style={{ ...at(130 + i * 213, 470), opacity: k, transform: `translateY(${(1 - k) * 260}px) rotate(${[-4, 3, -2, 4][i]}deg)` }} />)}
          <div style={{ ...at(350, 830, 380, 380), borderRadius: 190, overflow: 'hidden', border: `10px solid ${C.accentText}`, background: '#16233f' }}><Img src={staticFile(s.slips[0] > 0 ? 'avatar/avatar-amazed.png' : 'avatar/avatar-laptop.png')} style={at(0, 14 + bob, 360)} /></div>
        </div>
      )}

      {/* 5 · what one of mine carries */}
      {detail > 0 && (
        <div style={{ ...at(130, 340, 820, 600), background: PAPER, borderRadius: 26, boxShadow: '0 30px 70px rgba(0,0,0,.65)', padding: '26px 28px', opacity: detail, transform: `scale(${0.8 + 0.2 * detail})` }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: HOT, padding: '0 14px 6px' }}>One of my four reports</div>
          <div style={{ width: print > 0 ? 764 - 300 * Math.min(1, print * 3) : 764 }}>
            <Row name="Title" value="New session" k={on('titles', 4, 0.4)} />
            <Row name="Account ID" value={<span style={{ letterSpacing: 3 }}>••••••</span>} k={on('account', 4, 2.4)} hot={on('account', 4, 2.4)} />
            {['Screen', 'Processor', 'Graphics', 'Audio settings'].map((n, i) => <Row key={n} name={n} value="✓" k={Math.min(1, Math.max(0, on('list', 4, 3.4, 1.4) * 4 - i))} />)}
          </div>
          <div style={{ ...at(500, 120, 300, 360), opacity: print > 0 ? 1 : 0 }}><Print k={print} /></div>
          <div style={{ ...at(28, 510, 764), textAlign: 'center', fontSize: 46, fontWeight: 900, color: HOT, opacity: Math.min(1, print * 2) }}>= my computer, recognised</div>
        </div>
      )}

      {/* 6 · who gets them, and the line nobody filled in */}
      {firm > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: firm }}>
          <Img src={staticFile('cast/office.png')} style={at(560, 330, 430)} />
          <div style={{ ...at(685, 768, 180), textAlign: 'center', background: INK, color: C.text, borderRadius: 14, fontSize: 50, fontWeight: 900, padding: '4px 0', ...pop(send) }}>Sift</div>
          <div style={{ ...at(130, 470, 420), fontSize: 82, fontWeight: 900, lineHeight: 1.08, color: C.text, ...pop(on('fraud', 5, 2.2)) }}>It looks<br />for <span style={{ color: YELLOW }}>fraud</span></div>
          {[0, 1, 2, 3].map((i) => {
            const k = Math.min(1, Math.max(0, send * 1.6 - i * 0.2));
            return <SmallSlip key={i} style={{ ...at(130 + 555 * k, 440 + i * 26 + (85 - i * 26) * k - Math.sin(k * Math.PI) * 120), opacity: k >= 1 ? 0 : 1, transform: `scale(${0.9 - 0.68 * k}) rotate(${k * 30}deg)`, transformOrigin: '50% 50%' }} />;
          })}
          <div style={{ ...at(90, 880, 900, 200), background: PAPER, borderRadius: 24, padding: '20px 34px', border: `7px solid ${HOT}`, ...pop(admit, 0.8) }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: '#64748b' }}>Anthropic admits it sent</div>
            <div style={{ fontSize: 60, fontWeight: 900, color: HOT, lineHeight: 1.1 }}>Chat titles</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: INK, opacity: dates }}>June 2024 – December 2026</div>
            <div style={{ ...at(560, 34, 290), textAlign: 'center', border: '7px solid #b91c1c', color: '#b91c1c', borderRadius: 16, fontSize: 40, fontWeight: 900, lineHeight: 1.05, padding: '8px 0', background: PAPER, opacity: mistake, transform: `rotate(-7deg) scale(${interpolate(mistake, [0, 1], [1.8, 1])})` }}>by mistake,<br />they say</div>
          </div>
        </div>
      )}

      {/* 7 · the hidden code, switched on from far away */}
      {hidden > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: hidden }}>
          <svg width={1080} height={1920} style={at(0, 0)}>
            <path d="M 700 1085 C 900 1010, 900 760, 660 690" fill="none" stroke={flip > 0 ? YELLOW : '#64748b'} strokeWidth={9} strokeDasharray="4 24" strokeLinecap="round" strokeDashoffset={-clock * 60} opacity={on('company', 6, 3)} />
          </svg>
          <Img src={staticFile('cast/claude-icon.png')} style={{ ...at(305, 370, 470), opacity: 0.95 }} />
          <Lens x={400 + Math.sin((clock - starts[6]) * 1.8) * 170} y={470 + Math.sin((clock - starts[6]) * 2.7) * 70} k={hidden * (1 - on('hidden', 6, 2))} />
          <div style={{ ...at(378, 545, 324, 250), borderRadius: 30, background: flip > 0.5 ? '#3a1d05' : '#0a0a14', border: `10px solid ${flip > 0.5 ? YELLOW : INK}`, boxShadow: `0 0 ${90 * flip}px ${alpha(YELLOW, flip)}`, overflow: 'hidden', ...pop(on('hidden', 6, 2)) }}>
            <Img src={staticFile('cast/robot-search.png')} style={{ ...at(46, 8 + 230 * (1 - flip) + bob * 0.5, 212) }} />
            <svg width={260} height={230} viewBox="0 0 260 230" style={{ ...at(22, 0), opacity: 1 - flip }}>
              <path d="M95 105 V78 a35 35 0 0 1 70 0 V105" fill="none" stroke="#94a3b8" strokeWidth={16} /><rect x={74} y={102} width={112} height={88} rx={14} fill="#94a3b8" /><circle cx={130} cy={146} r={12} fill="#0a0a14" />
            </svg>
          </div>
          <div style={{ ...at(290, 1000, 500, 190), background: PAPER, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', ...pop(on('company', 6, 3), 0.8) }}>
            <span style={{ fontSize: 48, fontWeight: 900 }}>Anthropic</span>
            <div style={{ position: 'relative', width: 150, height: 84, borderRadius: 42, background: flip > 0.5 ? HOT : '#94a3b8' }}><div style={{ ...at(8 + 66 * flip, 8, 68, 68), borderRadius: 34, background: '#fff' }} /></div>
          </div>
        </div>
      )}

      {/* 8 · what it could look at; the keys of the laptop are counted */}
      {could > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: could }}>
          {[['Programs installed', on('could', 7, 0)], ['Network settings', on('network', 7, 2)]].map(([name, k], i) => (
            <div key={i} style={{ ...at(130, 350 + i * 130, 820, 110), background: PAPER, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px', fontSize: 54, fontWeight: 900, ...pop(k as number, 0.8) }}><span>{name}</span><span style={{ color: HOT }}>✓</span></div>
          ))}
          <div style={{ ...at(130, 620, 820, 290), background: '#0a0a14', border: `6px solid ${YELLOW}`, borderRadius: 28, textAlign: 'center', color: C.text, ...pop(keysAt, 0.8) }}>
            <div style={{ fontSize: 44, fontWeight: 800, marginTop: 18 }}>Keys pressed in 5 seconds</div>
            <div style={{ fontSize: 140, fontWeight: 900, lineHeight: 1, color: YELLOW, fontVariantNumeric: 'tabular-nums' }}>{typed}</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#cbd5e1', opacity: on('ones', 7, 4) }}>not which ones</div>
          </div>
          <div style={{ ...at(0, 0, 1080, 1920), transform: `scale(${push})`, transformOrigin: '540px 640px' }}>
            {keysAt > 0 && s.typing < 5 && [0, 1, 2].map((i) => {
              const [x, y, w, h] = KEYS[((typed - i + KEYS.length) * 11) % KEYS.length];
              return <div key={i} style={{ ...at(x, y, w, h), borderRadius: 6, background: YELLOW, opacity: 1 - i * 0.35, boxShadow: `0 0 20px ${YELLOW}` }} />;
            })}
          </div>
        </div>
      )}

      {/* 9 · what Anthropic says */}
      {says > 0 && (
        <div style={{ ...at(130, 350, 820, 580), background: PAPER, borderRadius: 26, boxShadow: '0 30px 70px rgba(0,0,0,.65)', padding: '34px 42px', opacity: says, transform: `scale(${0.8 + 0.2 * says})` }}>
          <div style={{ fontSize: 60, fontWeight: 900 }}>Anthropic says:</div>
          <div style={{ height: 4, background: '#cbd5e1', margin: '20px 0 14px' }} />
          {[['A short test to catch fraud', on('test', 8, 1.2)], ['It didn’t read chats', on('never', 8, 3)], ['Updating the app removes it', on('updating', 8, 4.6)]].map(([txt, k], i) => (
            <div key={i} style={{ fontSize: 48, fontWeight: 900, marginTop: 22, whiteSpace: 'nowrap', opacity: k as number, transform: `translateX(${(1 - (k as number)) * -40}px)` }}><span style={{ color: C.accent }}>•</span> {txt}</div>
          ))}
          <div style={{ ...at(42, 505, 760), whiteSpace: 'nowrap', fontSize: 28, fontWeight: 800, color: '#64748b', opacity: on('test', 8, 1.2) }}>15–27 December · under 10% of personal accounts</div>
        </div>
      )}

      {/* 10 · only after it was found */}
      {caught > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: caught }}>
          <div style={{ ...at(215, 330, 650, 650), borderRadius: 325, background: `radial-gradient(circle, ${alpha(YELLOW, 0.75)} 0%, ${alpha(YELLOW, 0.25)} 60%, ${alpha(YELLOW, 0)} 72%)`, transform: `scale(${0.4 + 0.6 * on('told', 9, 0.4)})` }} />
          <Img src={staticFile('cast/robot-caught.png')} style={{ ...at(290, 400, 500), transform: `rotate(${Math.sin(clock * 9) * 1.5}deg)`, transformOrigin: '50% 100%' }} />
          <div style={{ ...at(140, 985, 800), textAlign: 'center', background: PAPER, borderRadius: 28, fontSize: 60, fontWeight: 900, padding: '20px 0', ...pop(on('after', 9, 1)) }}>Told us <span style={{ color: HOT }}>after</span> it was found</div>
        </div>
      )}

      {/* 11 · the answer */}
      {verdict > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: verdict }}>
          <div style={{ ...at(0, 370, 1080), textAlign: 'center', fontSize: 170, fontWeight: 900, color: C.text, letterSpacing: -4 }}>Spyware?</div>
          <div style={{ ...at(190, 580, 700), textAlign: 'center', border: `12px solid ${YELLOW}`, color: YELLOW, borderRadius: 24, fontSize: 98, fontWeight: 900, padding: '8px 0', background: alpha('#0b1220', 0.88), opacity: proven, transform: `rotate(-6deg) scale(${interpolate(proven, [0, 1], [1.9, 1])})` }}>NOT PROVEN</div>
          <div style={{ ...at(150, 895, 780, 330), background: '#1b2340', borderRadius: 30, border: `4px solid ${C.accentText}`, padding: 30, ...pop(msgs, 0.8) }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: C.text }}>Your conversation</div>
            {[[0, 430], [240, 480], [0, 350]].map(([x, w], i) => <div key={i} style={{ height: 46, width: w, marginLeft: x, marginTop: 18, borderRadius: 23, background: i === 1 ? C.accent : '#475569' }} />)}
          </div>
          {/* the title takes a piece of what you typed with it */}
          <div style={{ ...at(150, 792, 780, 90), background: PAPER, borderRadius: 20, border: `6px solid ${HOT}`, padding: '14px 28px', fontSize: 42, fontWeight: 900, ...pop(quote, 0.8) }}>Title:</div>
          <div style={{ ...at(420, interpolate(quote, [0, 1], [1062, 820]), 480, 46), borderRadius: 23, background: C.accent, opacity: quote > 0 ? 1 : 0 }} />
          <div style={{ ...at(0, 0, 1080, 0), ...pop(msgs, 0.8) }}><div style={{ ...at(584, 925, 320), textAlign: 'right', fontSize: 32, fontWeight: 800, color: YELLOW, lineHeight: 1.15 }}>not shared,<br />says Anthropic</div></div>
        </div>
      )}

      {/* 12 · my answer */}
      {blame > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: blame }}>
          {[0, 1, 2].map((i) => {
            const lit = roam > [0.12, 0.45, 0.78][i];
            return (
              <svg key={i} width={230} height={175} viewBox="0 0 250 190" style={at(730, 345 + i * 178)}>
                <rect x={35} y={8} width={180} height={125} rx={12} fill={lit ? YELLOW : '#1b2340'} stroke="#94a3b8" strokeWidth={9} />
                <path d="M20 140 H230 L246 172 H4 Z" fill="#94a3b8" />
                {lit && <g><circle cx={120} cy={62} r={26} fill="none" stroke={INK} strokeWidth={9} /><path d="M139 82 L160 104" stroke={INK} strokeWidth={11} strokeLinecap="round" /></g>}
              </svg>
            );
          })}
          <div style={{ ...at(110, 480 + bob * 0.5, 400, 400), transform: `rotate(${interpolate(roam, [0, 0.12, 0.33, 0.45, 0.66, 0.78, 1], [-27, -27, -27, -12, -12, 2, 2])}deg)`, transformOrigin: '45% 60%' }}>
            <svg width={800} height={400} style={at(0, 0)}><polygon points="350,214 700,140 700,330 350,256" fill="url(#ray)" /><defs><linearGradient id="ray" x1="0" x2="1"><stop offset="0" stopColor={YELLOW} stopOpacity={0.9} /><stop offset="1" stopColor={YELLOW} stopOpacity={0} /></linearGradient></defs></svg>
            <Img src={staticFile('cast/robot-search.png')} style={at(0, 0, 400)} />
          </div>
          <div style={{ ...at(660, 885, 360, 360), borderRadius: 190, overflow: 'hidden', border: `10px solid ${C.accentText}`, background: '#16233f', opacity: trust, transform: `translateX(${(1 - trust) * 300}px)` }}><Img src={staticFile('avatar/avatar-sceptical.png')} style={at(-15, 8 + bob, 375)} /></div>
          <div style={{ ...at(80, 940, 560), background: PAPER, borderRadius: 28, padding: '24px 26px', textAlign: 'center', fontSize: 66, fontWeight: 900, lineHeight: 1.08, ...pop(on('stop', 11, 5.6)) }}>I stopped<br />trusting it</div>
        </div>
      )}

      {/* 13 · your turn */}
      {last > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: last }}>
          <div style={{ ...at(0, 350, 1080), textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.text }}>Look for the reports</div>
          {[0, 1, 2].map((i) => <Folder key={i} x={160 + i * 275} y={600} k={last} lit={i === 1 && clock > starts[12] + 1.2 ? 1 : 0} />)}
          <Lens x={180 + 260 * Math.min(1, Math.max(0, (clock - starts[12]) / 1.2))} y={560 + bob} s={1.15} k={last} />
          <div style={{ ...at(130, 1010, 820), textAlign: 'center', background: HOT, color: '#fff', borderRadius: 50, fontSize: 58, fontWeight: 900, padding: '18px 0', ...pop(on('caption', 12, 1.8)) }}>How-to in the caption ↓</div>
        </div>
      )}
    </div>
  );
};
