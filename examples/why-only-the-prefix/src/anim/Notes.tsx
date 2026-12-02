// Notes: the document zoomed in, its words, the key/value sticky notes, page numbers, the prompt
// strip and the rubber stamp. State in Notes.state.ts.
import React from 'react';
import { C, alpha } from '../brand.ts';
import { fontFamily } from '../theme.ts';
import { Stage, stageOf } from './Stage.tsx';
import type { AnimProps } from './types.ts';
import { FIRST_PAGE, MOVED_PAGE, N, WORDS, frameState, type NotesProps } from './Notes.state.ts';
import { Block, Chip, Cross, DocCard, Eye, GREEN, H, INK, Page, RED, RubberStamp, STICKY_K, STICKY_V, Sticky, W, mix } from './draw.tsx';

const PAGE = { x: 40, y: 190, w: 520, h: 880 };
const ROWS = [450, 680, 910];
const WX = [85, 310];
const FONT = 54;
// approximate drawn widths of the words at FONT (Inter 800), for centring notes and stamps on them
const WIDTH = [100, 215, 66, 190, 48, 160];
const wordX = (i: number) => WX[i % 2];
const wordY = (i: number) => ROWS[Math.floor(i / 2)];
const wordC = (i: number) => wordX(i) + WIDTH[i] / 2;
const noteY = (i: number) => wordY(i) - 98;
/** Centre of a word's K/V note and page stamp: the left column sits 20 px right of its word centre
 * (and never left of x 135) so no note or stamp reaches the left edge of the sheet. */
const noteX = (i: number) => (i % 2 === 0 ? Math.max(wordC(i) + 20, 135) : wordC(i));

const BOX = { x: 610, y: 420, w: 320, h: 520 };
const copyAt = (i: number) => ({ x: BOX.x + 95 + (i % 2) * 130, y: BOX.y + 110 + Math.floor(i / 2) * 150 });

const SLOT = (i: number) => ({ x: 30 + i * 186, y: 20, w: 170, h: 110 });
const READ_COLOR = '#a5b4fc';
/** The rubber stamp comes down right of the "document" label (x 85..250), never over it. */
const STAMP_X = 440;
const STAMP_BOTTOM = 640;
const STAMP_RISE = 160;
const STAMP_H = 240;
/** Where the read lines are hidden so they never cross a label: the legend pills (belt and braces:
 * the routed lines below stay left of x 300 anyway). */
const LINE_HOLES = [{ x: 590, y: 185, w: 345, h: 145 }];
/** The read lines are routed like a cable so they never cross a word, a note or a page stamp: from
 * each block down to the top edge of the page right of the "document" label, along the empty gutter
 * between the two word columns (left words end ≤ x 185 + label ≤ 260, right words start at x 310),
 * then sideways into the side of each word's K/V note. Four strands, one per block. */
const TRUNK_X = (b: number) => 276 + b * 6;
const TRUNK_TOP = 215;
const NOTE_HALF_W = 52;
const readPath = (b: number, i: number) => {
  const s = SLOT(b);
  const x1 = s.x + s.w / 2;
  const y1 = s.y + s.h;
  const tx = TRUNK_X(b);
  const ny = noteY(i);
  const left = i % 2 === 0;
  const edge = left ? noteX(i) + NOTE_HALF_W + 4 : noteX(i) - NOTE_HALF_W - 4;
  const r = 18;
  const dir = left ? -1 : 1;
  return `M ${x1} ${y1} C ${x1} ${y1 + 50} ${tx} ${TRUNK_TOP - 50} ${tx} ${TRUNK_TOP} L ${tx} ${ny - r} Q ${tx} ${ny} ${tx + dir * r} ${ny} L ${edge} ${ny}`;
};

export const Notes: React.FC<AnimProps & NotesProps> = ({ t, beats, dur, vertical, mode, marksAt }) => {
  const f = frameState({ mode, marksAt }, t, beats, dur);
  const st = stageOf(vertical);
  const scale = Math.min(st.w / W, st.h / H);
  const vColor = mix(mix(STICKY_V, '#f8fafc', f.emptied), READ_COLOR, f.readFill);
  const eyeIdx = Math.min(N - 1, Math.floor(f.eyeI));
  const eyeFrac = f.eyeI - Math.floor(f.eyeI);
  const nextIdx = Math.min(N - 1, eyeIdx + 1);
  const ex = wordC(eyeIdx) + (wordC(nextIdx) - wordC(eyeIdx)) * (f.eyeI >= N ? 0 : eyeFrac);
  const ey = wordY(eyeIdx) + (wordY(nextIdx) - wordY(eyeIdx)) * (f.eyeI >= N ? 0 : eyeFrac) - 20;
  const pageT = `translate(${PAGE.x + PAGE.w / 2} ${PAGE.y + PAGE.h / 2}) scale(${0.6 + 0.4 * f.pageOn}) translate(${-(PAGE.x + PAGE.w / 2)} ${-(PAGE.y + PAGE.h / 2)})`;
  const flyP = f.textFly;
  // What fades out at the start of a scene only fades, in place and at full size: the blend with
  // the scene before shows both copies, and a copy that also moves or shrinks reads as a double.
  const legendP = mode === 'position' ? 1 : f.kvLegend;
  const fadeOnly = mode === 'read';
  // "your text" sits outside the document, right of it and above the cache box (clear of the page
  // edge and of the "cache" label): it drops towards the box, is refused (✗) and bounces back up
  const flyX = flyP < 0.6 ? 790 : 790 + 60 * ((flyP - 0.6) / 0.4);
  const flyY = flyP < 0.6 ? 230 + 60 * (flyP / 0.6) : 290 - 90 * ((flyP - 0.6) / 0.4);
  return (
    <Stage vertical={vertical} fill>
      <svg
        width={W * scale}
        height={H * scale}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', left: (st.w - W * scale) / 2, top: (st.h - H * scale) / 2, overflow: 'visible', fontFamily }}
      >
        {/* the prompt strip: four blocks of other text, the document fifth */}
        {f.strip > 0.01 && (
          <g opacity={f.strip}>
            {[0, 1, 2, 3].map((i) => {
              const s = SLOT(i);
              return (
                <g key={i} transform={`translate(${-260 * f.blocksOut} 0)`} opacity={1 - f.blocksOut}>
                  <Block x={s.x} y={s.y} w={s.w} h={s.h} seed={i * 2 + 1} />
                </g>
              );
            })}
            {(() => {
              const s = SLOT(4);
              return (
                <g>
                  <g opacity={mode === 'restamp' && f.docSlot < 1 ? 0.25 : 1}>
                    <DocCard x={s.x} y={s.y} w={s.w} h={s.h} label="" glow={C.accentText} glowOn={f.docSlot} />
                  </g>
                  {/* "Move the document": a copy flies from the page into slot five */}
                  {mode === 'restamp' && f.docSlot > 0.001 && f.docSlot < 0.999 && (() => {
                    const k = f.docSlot;
                    const x0 = PAGE.x + PAGE.w / 2 - s.w / 2, y0 = PAGE.y + 140;
                    const x = x0 + (s.x - x0) * k, y = y0 + (s.y - y0) * k;
                    const sc = 1.6 - 0.6 * k;
                    return (
                      <g transform={`translate(${x + s.w / 2} ${y + s.h / 2}) scale(${sc}) translate(${-(x + s.w / 2)} ${-(y + s.h / 2)})`}>
                        <DocCard x={x} y={y} w={s.w} h={s.h} label="" glow={C.accentText} glowOn={1} />
                      </g>
                    );
                  })()}
                  {f.fifth > 0.01 && (
                    <text x={s.x + s.w / 2} y={s.y + s.h + 46} textAnchor="middle" fontSize={34} fontWeight={900} fill={C.accentText} opacity={f.fifth}>
                      5th
                    </text>
                  )}
                </g>
              );
            })()}
          </g>
        )}

        {/* the document page and its words */}
        <g opacity={f.pageOn} transform={pageT}>
          <Page x={PAGE.x} y={PAGE.y} w={PAGE.w} h={PAGE.h} />
        </g>

        {/* lines from the four blocks into the notes: what each word read. Drawn under the words, the
            notes and the stamps, and routed through the gutter (readPath) so they never cross one */}
        <defs>
          <mask id="notes-line-holes" maskUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
            <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="white" />
            {LINE_HOLES.map((r, i) => (
              <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={14} fill="black" />
            ))}
          </mask>
        </defs>
        <g mask="url(#notes-line-holes)">
          {f.lines > 0.01 &&
            [0, 1, 2, 3].flatMap((b) =>
            Array.from({ length: N }, (_, i) => {
              return (
                <path
                  key={`${b}-${i}`}
                  d={readPath(b, i)}
                  pathLength={1}
                  fill="none"
                  stroke={READ_COLOR}
                  strokeWidth={3.5}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - f.lines}
                  opacity={0.5}
                />
              );
            }),
          )}
        </g>

        <g opacity={f.pageOn} transform={pageT}>
          <text x={PAGE.x + 45} y={PAGE.y + 95} fontSize={36} fontWeight={800} fill={alpha('#64748b', 0.9)}>
            document
          </text>
          {WORDS.map((w, i) => (
            <text key={w} x={wordX(i)} y={wordY(i)} fontSize={FONT} fontWeight={800} fill={INK}>
              {w}
            </text>
          ))}
        </g>

        {/* alone: lines that look for text in front and find none */}
        {f.tryLines > 0.01 &&
          Array.from({ length: N }, (_, i) => {
            const x2 = noteX(i) + 20;
            const y2 = noteY(i) - 30;
            const len = 70 * f.tryLines;
            return (
              <g key={i} opacity={1 - f.tryBreak}>
                <line x1={x2} y1={y2} x2={x2 - len * 0.5} y2={y2 - len} stroke={RED} strokeWidth={4} strokeDasharray="8 7" />
              </g>
            );
          })}

        {/* the sticky notes, their page numbers */}
        {WORDS.map((_, i) => (
          <g key={i}>
            <Sticky x={noteX(i)} y={noteY(i)} p={f.notes[i]} pale={f.pale} vColor={vColor} />
            {f.pageNo[i] > 0.01 && (
              <g opacity={f.pageNo[i]} transform={`translate(${noteX(i)} ${wordY(i) + 44}) scale(${1 + 0.6 * (1 - f.pageNo[i])}) rotate(-5)`}>
                <rect x={-58} y={-22} width={116} height={40} rx={6} fill={alpha('#fee2e2', 0.9)} stroke={RED} strokeWidth={3.5} />
                <text x={0} y={10} textAnchor="middle" fontSize={27} fontWeight={800} fill={RED}>
                  p. {f.renum > 0.5 ? MOVED_PAGE + i : FIRST_PAGE + i}
                </text>
              </g>
            )}
          </g>
        ))}
        <Eye x={ex - 60} y={ey} on={f.eyeOn} s={0.85} />

        {/* key / value legend */}
        {f.kvLegend > 0.01 && (
          <g opacity={mode === 'position' ? f.kvLegend : 1}>
            <Chip x={250} y={80} text="K = key" color="#ca8a04" p={legendP} font={40} fill={STICKY_K} textColor={INK} />
            <Chip x={560} y={80} text="V = value" color="#db2777" p={legendP} font={40} fill={STICKY_V} textColor={INK} />
          </g>
        )}

        {/* the cache box: notes, not text */}
        {f.boxOn > 0.01 && (
          <g opacity={f.boxOn}>
            <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={28} fill={alpha(C.card, 0.9)} stroke={f.boxKV > 0.5 ? C.accentText : alpha(C.muted, 0.7)} strokeWidth={6} />
            <text x={BOX.x + BOX.w / 2} y={BOX.y - 22} textAnchor="middle" fontSize={44 + 12 * f.boxKV} fontWeight={900} fill={f.boxKV > 0.5 ? C.accentText : C.text}>
              {f.boxKV > 0.5 ? 'KV cache' : 'cache'}
            </text>
            {WORDS.map((_, i) => {
              const c = copyAt(i);
              const p = f.copies[i];
              if (p <= 0.01) return null;
              const x = noteX(i) + (c.x - noteX(i)) * p;
              const y = noteY(i) + (c.y - noteY(i)) * p;
              return <Sticky key={i} x={x} y={y} p={1} pale={f.pale} vColor={vColor} />;
            })}
          </g>
        )}
        {f.textFly > 0.01 && f.textFly < 1 && (
          <g transform={`translate(${flyX} ${flyY}) rotate(${-20 * Math.max(0, flyP - 0.6)})`} opacity={flyP < 0.6 ? 1 : 1 - (flyP - 0.6) / 0.4}>
            <rect x={-95} y={-34} width={190} height={68} rx={10} fill="#f8fafc" stroke={INK} strokeWidth={4} />
            <text x={0} y={12} textAnchor="middle" fontSize={34} fontWeight={800} fill={INK}>
              your text
            </text>
          </g>
        )}
        {/* the refusal: at the top of the box, where "your text" hits it and bounces off */}
        <Cross x={BOX.x + BOX.w / 2 - 20} y={BOX.y + 125} p={f.textX} size={120} />

        {/* the two things the notes hold */}
        {(f.legend1 > 0.01 || f.legend2 > 0.01) && (
          <g>
            {[
              { p: f.legend1, hi: f.hi1, lab: f.label1, n: '1', label: 'position', y: 225 },
              { p: f.legend2, hi: f.hi2, lab: f.label2, n: '2', label: 'what it read', y: 290 },
            ].map((it) => {
              if (it.p <= 0.01) return null;
              // dimmed through its text, not the group, so the chip stays opaque over the lines
              const dim = f.hi1 + f.hi2 > 0.3 && it.hi < 0.5 ? 0.45 : 1;
              return (
                <g key={it.n} opacity={it.p} transform={`translate(${600 + (1 - it.p) * 40} ${it.y})`}>
                  <rect x={0} y={-28} width={320} height={56} rx={14} fill={C.card} />
                  <rect x={0} y={-28} width={320} height={56} rx={14} fill={it.hi > 0.5 ? alpha(C.accent, 0.35) : 'none'} stroke={it.hi > 0.5 ? C.accentText : alpha(C.muted, 0.6)} strokeWidth={4} />
                  <text x={20} y={12} fontSize={34} fontWeight={900} fill={C.accentText} opacity={dim}>
                    {it.n}
                  </text>
                  {it.lab > 0.01 && (
                    <text x={56 + (1 - it.lab) * 16} y={12} fontSize={32} fontWeight={800} fill={C.text} opacity={dim * it.lab}>
                      {it.label}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* position close-up: one word, its note, a big page stamp landing on it */}
        {f.zoomPos > 0.01 && (
          <g opacity={f.zoomPos} transform={`translate(0 ${mode === 'position' ? (1 - f.zoomPos) * 30 : 0})`}>
            <rect x={610} y={380} width={320} height={420} rx={26} fill={alpha(C.card, 0.9)} stroke={alpha(C.muted, 0.6)} strokeWidth={4} />
            <Sticky x={770} y={480} p={1} w={170} h={100} rot={-3} />
            <text x={770} y={610} textAnchor="middle" fontSize={66} fontWeight={900} fill={C.text}>
              France
            </text>
            {f.zoomStamp > 0.01 && (
              <g opacity={mode === 'position' ? Math.min(1, f.zoomStamp * 2) : 1} transform={`translate(770 712) scale(${mode === 'position' ? 1 + 0.7 * (1 - f.zoomStamp) : 1}) rotate(-6)`}>
                <rect x={-95} y={-40} width={190} height={74} rx={10} fill={alpha('#fee2e2', 0.95)} stroke={RED} strokeWidth={5} />
                <text x={0} y={18} textAnchor="middle" fontSize={50} fontWeight={900} fill={RED}>
                  p. {FIRST_PAGE + 3}
                </text>
              </g>
            )}
          </g>
        )}

        {/* read close-up: "Paris." and lines from the words it read into its note */}
        {f.zoomRead > 0.01 && (
          <g opacity={f.zoomRead} transform={`translate(0 ${mode === 'read' ? (1 - f.zoomRead) * 30 : 0})`}>
            <rect x={610} y={380} width={320} height={500} rx={26} fill={alpha(C.card, 0.9)} stroke={alpha(C.muted, 0.6)} strokeWidth={4} />
            {/* each line starts at the bottom edge of its word; the two from the first row drop
                straight down through the gaps between "of" | "France" and "France" | "is", so no
                line crosses another word */}
            {(
              [
                ['The', 640, 440, 'M 680 452 L 680 540 Q 680 625 758 655'],
                ['capital', 720, 440, 'M 805 452 L 805 545 Q 805 615 798 655'],
                ['of', 640, 495, 'M 655 507 Q 660 610 748 658'],
                ['France', 690, 495, 'M 740 507 Q 745 600 776 655'],
                ['is', 820, 495, 'M 828 507 Q 830 600 818 655'],
              ] as const
            ).map(([w, x, y, d]) => {
              return (
                <g key={w}>
                  <path
                    d={d}
                    pathLength={1}
                    fill="none"
                    stroke={READ_COLOR}
                    strokeWidth={4}
                    strokeDasharray="1 1"
                    strokeDashoffset={1 - f.zoomLines}
                    opacity={0.8}
                  />
                  {/* a halo in the panel colour so the lines from the first row pass behind the second */}
                  <text x={x} y={y} fontSize={30} fontWeight={800} fill={C.muted} stroke={C.card} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
                    {w}
                  </text>
                </g>
              );
            })}
            <Sticky x={770} y={680} p={1} w={170} h={100} rot={-3} vColor={mix(STICKY_V, READ_COLOR, f.zoomLines)} />
            <text x={770} y={820} textAnchor="middle" fontSize={66} fontWeight={900} fill={C.text}>
              Paris.
            </text>
          </g>
        )}

        {/* restamp readout */}
        {f.readout > 0.01 && (
          <g opacity={f.readout}>
            <text x={770} y={450} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.muted}>
              page numbers
            </text>
            <text x={770} y={530} textAnchor="middle" fontSize={60} fontWeight={900} fill={f.renum > 0.5 ? C.muted : RED} textDecoration={f.renum > 0.5 ? 'line-through' : undefined}>
              p. {FIRST_PAGE}
            </text>
            {f.renum > 0.5 && (
              <>
                <text x={770} y={590} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.muted}>
                  ↓
                </text>
                <text x={770} y={660} textAnchor="middle" fontSize={64} fontWeight={900} fill={RED}>
                  p. {MOVED_PAGE}
                </text>
              </>
            )}
          </g>
        )}
        {/* in read they only fade (same place and size as at the end of restamp), so the blend
            between the two scenes never shows them twice */}
        {f.exact > 0.01 && (
          <g opacity={fadeOnly ? f.exact : 1}>
            <Chip x={770} y={750} text="✓ exact" color={GREEN} p={fadeOnly ? 1 : f.exact} font={42} fill={alpha('#14532d', 0.95)} />
          </g>
        )}
        {f.free > 0.01 && (
          <g opacity={fadeOnly ? f.free : 1}>
            <Chip x={770} y={840} text="nearly free" color={GREEN} p={fadeOnly ? 1 : f.free} font={36} fill={alpha('#14532d', 0.95)} />
          </g>
        )}

        {/* alone: the stamp can't help, only recomputing */}
        <Cross x={770} y={520} p={f.cross} size={150} />
        {f.recompute > 0.01 && (
          <g opacity={f.recompute} transform={`translate(770 ${690 + (1 - f.recompute) * 30})`}>
            <rect x={-170} y={-70} width={340} height={140} rx={22} fill={alpha('#7f1d1d', 0.95)} stroke={RED} strokeWidth={5} />
            <text x={0} y={-12} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.text}>
              only recomputing
            </text>
            <text x={0} y={36} textAnchor="middle" fontSize={36} fontWeight={800} fill={C.text}>
              fixes it
            </text>
          </g>
        )}

        {/* the rubber stamp comes down on the notes */}
        {/* short travel (STAMP_RISE) and 80 % size so the handle never reaches the badge or the top
            ~220 px the app covers: highest visible point ≈ y 240 here; full opacity on the sheet, it only fades at the very top of its travel */}
        {f.stampLift < 0.999 && (
          <RubberStamp cx={STAMP_X} bottom={STAMP_BOTTOM - STAMP_RISE * f.stampLift} h={STAMP_H} rot={f.stampTilt} opacity={Math.min(1, (1 - f.stampLift) * 30)} />
        )}
      </svg>
    </Stage>
  );
};
