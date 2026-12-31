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
  const verdict = during(6, 6);
  const blame = during(7, 7);
  const last = during(8, 8);

  const lensT = clock - starts[1];
  const lx = 420 + Math.sin(lensT * 1.7) * 230;
  const ly = 480 + Math.sin(lensT * 2.6) * 110;
  const health = on('health', 2, 5);
  const print = on('works', 4, 4.4, 0.8);
  const send = on('sift', 5, 0.8, 0.9);
  const list = on('makers', 5, 3);
  const blank = on('find', 5, 5.5);
  const proven = on('proven', 6, 1.8, 0.22);
  const msgs = on('messages', 6, 4.5);
  const trust = on('enough', 7, 5);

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
        <div style={{ ...at(0, 0, 1080, 1920), opacity: Math.max(files, found) }}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 160 + (i % 3) * 275;
            const y = 420 + Math.floor(i / 3) * 230;
            return <Folder key={i} x={x} y={y} k={Math.min(1, Math.max(0, (clock - s.who) * 4 - i * 0.6))} lit={i === 4 ? found : 0} />;
          })}
          <Lens x={lx} y={ly} k={files * (1 - found) * Math.min(1, Math.max(0, (clock - s.who) * 3))} />
          <div style={{ ...at(170, 390, 740, 480), background: '#1b2340', borderRadius: 30, border: `4px solid ${C.accentText}`, padding: 34, opacity: files * (1 - Math.min(1, Math.max(0, (clock - s.who) * 3 + 0.6))), transform: `scale(${0.85 + 0.15 * files})` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><Img src={staticFile('cast/claude-icon.png')} style={{ width: 120 }} /><span style={{ fontSize: 76, fontWeight: 900, color: C.text }}>Claude</span></div>
            {[[250, 420, 0.4], [0, 560, 1.1], [0, 380, 1.5]].map(([x, w, d], i) => <div key={i} style={{ height: 58, width: w * Math.min(1, Math.max(0, (clock - starts[1] - d) * 2.4)), marginLeft: x, marginTop: 26, borderRadius: 29, background: i === 0 ? C.accent : '#475569' }} />)}
          </div>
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
          <div style={{ ...at(90, 850, 900, 170), background: PAPER, borderRadius: 24, padding: '22px 34px', ...pop(list, 0.8) }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: '#64748b' }}>Anthropic’s supplier list</div>
            <div style={{ fontSize: 50, fontWeight: 900, marginTop: 8 }}>Sift · fraud detection <span style={{ color: '#16a34a' }}>✓</span></div>
          </div>
          <div style={{ ...at(90, 1045, 900, 170), background: PAPER, borderRadius: 24, padding: '22px 34px', border: `7px solid ${HOT}`, ...pop(blank, 0.8) }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: '#64748b' }}>What the app sends them</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: HOT, marginTop: 6 }}>{Math.floor(clock * 2) % 2 ? '|' : ' '}</div>
          </div>
        </div>
      )}

      {/* 7 · the answer */}
      {verdict > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: verdict }}>
          <div style={{ ...at(0, 370, 1080), textAlign: 'center', fontSize: 170, fontWeight: 900, color: C.text, letterSpacing: -4 }}>Spyware?</div>
          <div style={{ ...at(190, 580, 700), textAlign: 'center', border: `12px solid ${YELLOW}`, color: YELLOW, borderRadius: 24, fontSize: 98, fontWeight: 900, padding: '8px 0', background: alpha('#0b1220', 0.88), opacity: proven, transform: `rotate(-6deg) scale(${interpolate(proven, [0, 1], [1.9, 1])})` }}>NOT PROVEN</div>
          <div style={{ ...at(150, 850, 780, 330), background: '#1b2340', borderRadius: 30, border: `4px solid ${C.accentText}`, padding: 30, ...pop(msgs, 0.8) }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: C.text }}>Your messages</div>
            {[[0, 430], [240, 480], [0, 350]].map(([x, w], i) => <div key={i} style={{ height: 46, width: w, marginLeft: x, marginTop: 18, borderRadius: 23, background: i === 1 ? C.accent : '#475569' }} />)}
            <div style={{ ...at(445, 26, 305), textAlign: 'right', fontSize: 30, fontWeight: 800, color: YELLOW }}>no evidence<br />they were sent</div>
          </div>
        </div>
      )}

      {/* 8 · but it reports on your computer */}
      {blame > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: blame }}>
          <div style={{ ...at(215, 330, 650, 650), borderRadius: 325, background: `radial-gradient(circle, ${alpha(YELLOW, 0.75)} 0%, ${alpha(YELLOW, 0.25)} 60%, ${alpha(YELLOW, 0)} 72%)`, transform: `scale(${0.4 + 0.6 * on('reports', 7, 0.5)})` }} />
          <Img src={staticFile('cast/robot-caught.png')} style={{ ...at(290, 400, 500), transform: `rotate(${Math.sin(clock * 9) * 1.5}deg)`, transformOrigin: '50% 100%' }} />
          <div style={{ ...at(660, 850, 360, 360), borderRadius: 190, overflow: 'hidden', border: `10px solid ${C.accentText}`, background: '#16233f', opacity: trust, transform: `translateX(${(1 - trust) * 300}px)` }}><Img src={staticFile('avatar/avatar-sceptical.png')} style={at(-15, 8 + bob, 375)} /></div>
          <div style={{ ...at(80, 940, 560), background: PAPER, borderRadius: 28, padding: '24px 26px', textAlign: 'center', fontSize: 66, fontWeight: 900, lineHeight: 1.08, ...pop(trust) }}>I stopped<br />trusting it</div>
        </div>
      )}

      {/* 9 · your turn */}
      {last > 0 && (
        <div style={{ ...at(0, 0, 1080, 1920), opacity: last }}>
          <div style={{ ...at(0, 350, 1080), textAlign: 'center', fontSize: 104, fontWeight: 900, color: C.text }}>Check your Mac</div>
          {[0, 1, 2].map((i) => <Folder key={i} x={160 + i * 275} y={600} k={last} lit={i === 1 && clock > starts[8] + 1.2 ? 1 : 0} />)}
          <Lens x={180 + 260 * Math.min(1, Math.max(0, (clock - starts[8]) / 1.2))} y={560 + bob} s={1.15} k={last} />
          <div style={{ ...at(130, 1010, 820), textAlign: 'center', background: HOT, color: '#fff', borderRadius: 50, fontSize: 58, fontWeight: 900, padding: '18px 0', ...pop(on('caption', 8, 1.8)) }}>How-to in the caption ↓</div>
        </div>
      )}
    </div>
  );
};
