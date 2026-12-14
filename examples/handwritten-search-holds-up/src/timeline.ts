// Reel: "An AI Wrote a Search Engine by Hand, and It Holds Up on Queries It Never Saw" (EN only).
// Script angle 2 v5 (script-angle2-v6.md), see script.md. Every number is traced in factcheck.md.
import type { Cuts } from './types.ts';
import { L, anim, intro, outro, say, videos } from './narrate.ts';

const LEFT = ['Too much of too little: xylitol…', 'Too Much Sitting…', 'Facing the facelessness of public health…'];
const RIGHT = ['Iodine toxicity from soy milk and seaweed…', 'Iodine-induced neonatal hypothyroidism…', 'Variability of iodine content in… edible seaweeds'];

const QUERY = 'Too Much Iodine Can Be as Bad as Too Little';
const WRONG = [
  { title: 'Too much of too little: xylitol, an unusual trigger of…', at: -1 },
  { title: 'Too Much Sitting: The Population-Health Science of Sedentary Behavior', at: -1 },
];

const build = (): Cuts => ({
  main: [
    intro(
      'hook',
      [say(0.1, 'I searched a library of medical studies for this: "too much iodine can be as bad as too little".', '')],
      3,
      { name: 'HookSearch', props: { query: QUERY, cards: [{ ...WRONG[0], at: 3.2 }, { ...WRONG[1], at: 3.45 }], typedAt0: 0.35 } },
    ),
    anim(
      'results',
      'HookSearch',
      { query: QUERY, cards: WRONG, typedAt0: 1, fly: false, emphasis: { index: 1, at: 2.95 } },
      [say(0.2, 'A classic search engine shows you an article on sitting too much.', '')],
      { min: 3 },
    ),
    anim(
      'words',
      'HookSearch',
      {
        query: QUERY,
        cards: WRONG,
        settled: true,
        fly: false,
        emphasis: { index: 1, at: -1 },
        label: L("word search: the method under Wikipedia's search box", 'búsqueda por palabras: el método bajo el buscador de Wikipedia'),
        labelAt: 0.3,
        highlightAt: 2.4,
      },
      [say(0.2, "It's the same kind of search under Wikipedia's: it matches words, not what you meant.", '')],
      { min: 3 },
    ),
    anim(
      'build',
      'Handoff',
      { chips: [L('no AI inside', 'sin IA dentro'), L('free on a normal laptop', 'gratis en un portátil normal')], chipsAt: [0.2, 2.0] },
      [
        say(0.2, 'So I asked an AI to write a better one.', ''),
        say(0, 'No AI inside it: just ordinary code, free to run on a normal laptop.', ''),
      ],
      { min: 4 },
    ),
    anim(
      'duel',
      'Duel',
      { query: QUERY, left: LEFT, right: RIGHT, ranks: [17, 9, 16], skip: 2 },
      [
        say(0.2, "Its code went straight for iodine: three studies on iodine in seaweed, at the top.", ''),
        say(0, 'The classic search had buried them: ninth, sixteenth, seventeenth.', ''),
      ],
      { min: 13 },
    ),
    anim(
      'forty',
      'Forty',
      {
        stampBeat: 1,
        runLen: 1.6,
        title: L('40 of 40', '40 de 40'),
        note: L('the AI built it 40 times: all 40 beat classic search', 'la IA lo construyó 40 veces: las 40 ganaron a la búsqueda clásica'),
      },
      [
        say(0.2, 'I had the AI do it forty times, on searches it had never seen.', ''),
        say(0, 'All forty won. Usually by a little, but every time.', ''),
      ],
      { min: 9.8 },
    ),
    anim('verdict', 'KeyQuote', { text: L("An AI doesn't have to be the search engine.", '') }, [say(0.2, "An AI doesn't have to be the search engine.", '')], { min: 3.6 }),
    anim('verdict2', 'KeyQuote', { text: L('It can write you one.', ''), emphasis: ['write you one'] }, [say(0.2, 'It can write you one.', '')], { min: 3.2 }),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
