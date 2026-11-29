// The real images of this video (author's rule of 2026-11-28): sources and licences in CREDITS.md,
// files in public/real/. Boxes are in image pixels (pages rendered at 300 dpi, 2550x3300), card
// positions in landscape frame pixels (1920x1080; stage x 160-1760, y 140-830).
import type { MarkSpec } from './marks.ts';
import type { Box, DimKey, RealCard, When } from './components/RealCards.state.ts';

const PAGE = { iw: 2550, ih: 3300 } as const;
const OUT = 0.6;
/** Cards leave before the hand-over: done 0.1 s before the 0.6 s transition into the next scene starts. */
const GONE_BEFORE_END = 0.7;
const out = (dur = OUT): { at: When; o: number; dur: number } => ({ at: { end: -(dur + GONE_BEFORE_END) }, o: 0, dur });
const plus = (mark: MarkSpec, s: number): When => ({ mark, plus: s });

// --- the real chat (own capture, duck.ai, Nov 2026) and the real position ---------------------
const CHAT = { src: 'real/chatbot-illegal-move.png', iw: 1400, ih: 864 } as const;
/** The whole capture; the ASCII board it drew plus its two last lines ("My move as Black: Kd7"). */
const CHAT_FULL: Box = { x: 0, y: 0, w: 1400, h: 864 };
const CHAT_THINK: Box = { x: 20, y: 410, w: 420, h: 435 };
const KD7: Box = { x: 258, y: 800, w: 62, h: 42 };
/** Its "p" on b7 in the ASCII board (the real position has its bishop there). */
const ASCII_B7: Box = { x: 150, y: 451, w: 36, h: 36 };
const TRUE_BOARD = { src: 'real/real-position.png', iw: 800, ih: 800 } as const;
/** Its own bishop on b7 in the real position (a8 square from 30,30; squares 92.5 px). */
const TRUE_B7: Box = { x: 112, y: 112, w: 114, h: 114 };

/** Where the chat card sits as a whole (rows 2-3) and where the two boards sit side by side (row 3). */
const CHAT_AT = { x: 460, y: 150, w: 1000 };
const THINK_AT = { x: 371, y: 200, w: 520 };
const TRUTH_AT = { x: 1011, y: 200, w: 538 };
/** The phone on the fruit bowl in the kitchen picture, where the chat comes out of. */
const PHONE = { x: 1350, y: 425 };
const CHAT_CREDIT = 'Real chat · Mistral Small 4 on duck.ai · Nov 2026';

/** Row 2 (`illegal`): after "allow", the real chat grows out of the phone; "Kd7" is highlighted. */
export const illegalReals = (): { reals: RealCard[]; realDim: DimKey[] } => ({
  realDim: [{ at: plus([0, 'allow'], 0.5), o: 1 }],
  reals: [
    {
      ...CHAT,
      bg: 'dark',
      credit: CHAT_CREDIT,
      from: PHONE,
      keys: [{ at: plus([0, 'allow'], 0.5), ...CHAT_AT, view: CHAT_FULL }],
      shapes: [{ kind: 'hl', box: KD7, at: plus([0, 'allow'], 1.2) }],
    },
  ],
});

/**
 * Row 3 (`drift`): the chat carries on from row 2; on "playing" it zooms onto the board it drew,
 * "what it thinks" on "imagines"; the real position beside it on "real", its bishop on b7 ringed, and
 * the pawn it drew on that square ringed too. Everything leaves before the scene ends, so row 4 opens
 * on the drawn bubble as before.
 */
export const driftReals = (): { reals: RealCard[]; realDim: DimKey[] } => ({
  realDim: [{ at: 0, o: 1 }, { at: { end: -(OUT + GONE_BEFORE_END) }, o: 0, dur: OUT }],
  reals: [
    {
      ...CHAT,
      bg: 'dark',
      credit: CHAT_CREDIT,
      label: { text: 'what it thinks', at: [1, 'imagines'], accent: true },
      keys: [{ at: 0, ...CHAT_AT, view: CHAT_FULL }, { at: [1, 'playing'], dur: 0.9, ...THINK_AT, view: CHAT_THINK }, out()],
      shapes: [
        { kind: 'hl', box: KD7, at: 0 },
        { kind: 'ring', box: ASCII_B7, at: plus([1, 'real'], 0.7) },
      ],
    },
    {
      ...TRUE_BOARD,
      bg: 'cream',
      credit: 'the real position, after 29. Rxe4+',
      label: { text: 'the real board', at: plus([1, 'real'], 0.15) },
      keys: [{ at: [1, 'real'], ...TRUTH_AT, view: { x: 0, y: 0, w: 800, h: 800 } }, out()],
      shapes: [{ kind: 'ring', box: TRUE_B7, at: plus([1, 'real'], 0.7) }],
    },
  ],
});

// --- papers ------------------------------------------------------------------------------------
/** Li et al. 2023 (arXiv:2210.13382): the start of the title, and Fig. 2's probed board. */
const LI_TITLE: Box = { x: 428, y: 316, w: 1248, h: 112 };
/** Row 12 (`movelists`): in the empty third tile, the title on "Othello", the probed board on "board". */
export const movelistsReals = (): RealCard[] => [
  {
    src: 'real/li2023-p1.png',
    ...PAGE,
    credit: 'Li et al., ICLR 2023 · arXiv:2210.13382',
    keys: [{ at: [0, 'Othello'], x: 1275, y: 204, w: 470, view: LI_TITLE }, out()],
  },
  {
    src: 'real/li2023-fig2-board.png',
    iw: 425,
    ih: 370,
    credit: 'Fig. 2 · the board read from inside the model',
    keys: [{ at: [0, 'board'], x: 1275, y: 304, w: 470 }, out()],
  },
];

/** Lehrach et al. 2025 (Google DeepMind, arXiv:2510.04542): title, authors, "Google DeepMind". */
const DM_TOP: Box = { x: 430, y: 300, w: 1570, h: 490 };
const DM = { src: 'real/cwm-p1-01.png', ...PAGE, credit: 'Lehrach et al., 2025 · Google DeepMind · arXiv:2510.04542' } as const;
/** Row 14 (`written`): DeepMind's first page over the two dimmed tiles, on "program". */
export const writtenReals = (): RealCard[] => [{ ...DM, keys: [{ at: [0, 'program'], x: 235, y: 300, w: 900, view: DM_TOP }, out()] }];
/** Row 25 (`shrink`): the same page, smaller, under "My tests", on "DeepMind". */
export const shrinkReals = (): RealCard[] => [{ ...DM, keys: [{ at: [0, 'DeepMind'], x: 1020, y: 590, w: 640, view: DM_TOP }, out()] }];

/** The author's preprints: title block (title, author, AGILabs). */
const TITLE_BLOCK: Box = { x: 350, y: 450, w: 1870, h: 386 };
const CWM = { src: 'real/aguilar2026-cwm-p1.png', ...PAGE, credit: 'Aguilar Martín, 2026 · arXiv:2607.14169' } as const;
/** Row 17 (`scoreboard`): his preprint's title on "reproduced", low left over the table, under the bar. */
export const scoreboardReals = (): RealCard[] => [{ ...CWM, keys: [{ at: [0, 'reproduced'], x: 170, y: 656, w: 640, view: TITLE_BLOCK }, out()] }];
/** Row 29 (`passed100`): the same title on "my" (my rulebook), under the TEST PASSED stamp. */
export const passed100Reals = (): RealCard[] => [{ ...CWM, keys: [{ at: [0, 'my'], x: 170, y: 630, w: 700, view: TITLE_BLOCK }, out()] }];

/** Table 6 of arXiv:2607.14169 (page 13): the two win rates. Rows in page pixels. */
const TABLE6: Box = { x: 560, y: 500, w: 1430, h: 224 };
const ROW_TRUTH: Box = { x: 585, y: 601, w: 1360, h: 50 };
const ROW_BLIND: Box = { x: 585, y: 651, w: 1360, h: 50 };
/** Row 31 (`winmeter`): the table on "Out" (of every hundred games); its rows lit on "fewer" and "correct". */
export const winmeterReals = (): RealCard[] => [
  {
    src: 'real/aguilar2026-cwm-p13.png',
    ...PAGE,
    credit: 'Aguilar Martín, 2026 · arXiv:2607.14169 · Table 6',
    keys: [{ at: [0, 'Out'], x: 190, y: 232, w: 700, view: TABLE6 }, out()],
    shapes: [
      { kind: 'hl', box: ROW_BLIND, at: [0, 'fewer'], color: 'rose' },
      { kind: 'hl', box: ROW_TRUTH, at: [0, 'correct'] },
    ],
  },
];

/** Row 43 (`cart`): the continuous-world preprint (arXiv:2608.17956), title on "physical". */
export const cartReals = (): RealCard[] => [
  {
    src: 'real/aguilar2026-infer-p1.png',
    ...PAGE,
    credit: 'Aguilar Martín, 2026 · arXiv:2608.17956',
    keys: [{ at: [0, 'physical'], x: 1000, y: 170, w: 700, view: TITLE_BLOCK }, out()],
  },
];
