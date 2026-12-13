// Reel: "An AI Wrote a Search Engine by Hand, and It Holds Up on Queries It Never Saw" (EN only).
// Script angle 2 v5 (script-angle2-v4.md + option A), see script.md. Every number is traced in factcheck.md.
import type { Cuts } from './types.ts';
import { L, anim, intro, outro, say, videos } from './narrate.ts';

const LEFT = [
  'Too much of too little: xylitol, an unusual trigger of…',
  'Too Much Sitting: The Population-Health Science of Sedentary Behavior',
  "Facing the facelessness of public health: what's the public got to do with it?",
];
const RIGHT = [
  'Iodine toxicity from soy milk and seaweed ingestion…',
  'Iodine-induced neonatal hypothyroidism secondary to maternal seaweed consumption…',
  'Variability of iodine content in common commercially available edible seaweeds',
];

const build = (): Cuts => ({
  main: [
    intro(
      'hook',
      [say(0.1, 'I set an AI a test: write a search engine with no AI inside it, just ordinary code.', '')],
      3,
      { name: 'HookDesk', props: { noStamp: true, noSort: true, questionAt: 0 } },
    ),
    anim(
      'duel',
      'Duel',
      { query: 'Too Much Iodine Can Be as Bad as Too Little', left: LEFT, right: RIGHT, ranks: [17, 9, 16] },
      [
        say(0.2, 'To grade it, I typed in a real search: too much iodine can be as bad as too little.', ''),
        say(0, 'Keyword search grabbed "too much", and found an article on sitting too much.', ''),
        say(0, "The AI's code went for iodine: three studies on iodine in seaweed, at the top.", ''),
        say(0, 'The keyword search had buried them: ninth, sixteenth, seventeenth.', ''),
      ],
      { min: 24 },
    ),
    anim(
      'forty',
      'Forty',
      {
        title: L('40 of 40', '40 de 40'),
        note: L('the AI built it 40 times: every one won on new searches', 'la IA lo construyó 40 veces: todas ganaron en búsquedas nuevas'),
      },
      [say(0.2, 'And it held up on searches it had never seen. Not by much, but every time.', '')],
      { min: 9 },
    ),
    anim(
      'laptop',
      'Laptop',
      {
        chips: [L('runs on an ordinary computer', 'funciona en un ordenador normal'), L('you can see what it does', 'puedes ver lo que hace')],
        chipsAt: [0.4, 1.9],
      },
      [say(0.2, 'It runs on an ordinary computer, and you can see what it does.', '')],
      { min: 6 },
    ),
    anim(
      'verdict',
      'KeyQuote',
      { text: L("An AI doesn't have to be the search engine. It can write one you can open and read.", ''), emphasis: ['write one'] },
      [say(0.2, "An AI doesn't have to be the search engine. It can write one you can open and read.", '')],
      { min: 11 },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')], 7),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
